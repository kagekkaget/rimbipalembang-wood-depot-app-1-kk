import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { transactions, transactionItems, timbers, debtPayments, customers } from "@/db/schema";
import { posTransactionSchema } from "@/lib/validation";
import { sanitizeObject } from "@/lib/security";
import { desc, eq, ilike, or, sql } from "drizzle-orm";
import { calculateTotalCbm } from "@/lib/timber-calc";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q") || "";
    const status = searchParams.get("status") || ""; // 'lunas', 'tempo', 'belum_lunas'
    const limit = parseInt(searchParams.get("limit") || "50", 10);

    let query = db.select().from(transactions).$dynamic();
    const conditions = [];

    if (q) {
      const searchPattern = `%${q}%`;
      conditions.push(
        or(
          ilike(transactions.invoiceNo, searchPattern),
          ilike(transactions.customerName, searchPattern),
          ilike(transactions.customerPhone, searchPattern)
        )
      );
    }

    if (status) {
      conditions.push(eq(transactions.paymentStatus, status));
    }

    if (conditions.length > 0) {
      query = query.where(sql.join(conditions, sql` AND `));
    }

    const txList = await query.orderBy(desc(transactions.createdAt)).limit(limit);

    // Fetch items for each transaction
    const txIds = txList.map((t) => t.id);
    let allItems: Array<typeof transactionItems.$inferSelect> = [];
    if (txIds.length > 0) {
      allItems = await db
        .select()
        .from(transactionItems)
        .where(sql`${transactionItems.transactionId} IN (${sql.join(txIds, sql`, `)})`);
    }

    const result = txList.map((tx) => ({
      ...tx,
      items: allItems.filter((i) => i.transactionId === tx.id),
    }));

    return NextResponse.json({ success: true, count: result.length, data: result });
  } catch (error) {
    console.error("Error fetching transactions:", error);
    return NextResponse.json({ error: "Gagal mengambil riwayat transaksi" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const sanitized = sanitizeObject(body);
    const parsed = posTransactionSchema.safeParse(sanitized);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data transaksi kasir tidak valid" },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Check customer or create if new
    let customerId: number | null = null;
    if (data.customerName) {
      const existingCustomer = await db
        .select({ id: customers.id })
        .from(customers)
        .where(ilike(customers.name, data.customerName))
        .limit(1);

      if (existingCustomer.length > 0) {
        customerId = existingCustomer[0].id;
      } else {
        const [newCust] = await db
          .insert(customers)
          .values({
            name: data.customerName,
            phone: data.customerPhone || null,
            address: data.customerAddress || null,
            customerType: data.customerType || "Umum",
          })
          .returning();
        customerId = newCust.id;
      }
    }

    // Generate Invoice Number: INV-RMB-YYYYMM-XXXX
    const datePrefix = new Date().toISOString().slice(0, 7).replace("-", ""); // 202604
    const countRes = await db
      .select({ count: sql<number>`count(*)` })
      .from(transactions);
    const nextSeq = (Number(countRes[0]?.count || 0) + 1).toString().padStart(4, "0");
    const invoiceNo = `INV-RMB-${datePrefix}-${nextSeq}`;

    // Tentukan payment status dan remaining balance
    let paymentStatus = data.paymentStatus;
    let remaining = Number(data.remainingBalance);

    if (data.paymentMethod === "tempo") {
      paymentStatus = remaining > 0 ? "tempo" : "lunas";
    } else {
      if (data.amountPaid < data.totalAmount) {
        paymentStatus = "belum_lunas";
        remaining = Number((data.totalAmount - data.amountPaid).toFixed(2));
      } else {
        paymentStatus = "lunas";
        remaining = 0;
      }
    }

    const parsedDueDate = data.dueDate ? new Date(data.dueDate) : null;

    // Insert Transaction
    const [newTransaction] = await db
      .insert(transactions)
      .values({
        invoiceNo,
        customerId,
        customerName: data.customerName,
        customerPhone: data.customerPhone || null,
        customerAddress: data.customerAddress || null,
        subtotal: data.subtotal.toString(),
        discount: data.discount.toString(),
        shippingCost: data.shippingCost.toString(),
        tax: data.tax.toString(),
        totalAmount: data.totalAmount.toString(),
        paymentMethod: data.paymentMethod,
        paymentStatus,
        amountPaid: data.amountPaid.toString(),
        remainingBalance: remaining.toString(),
        dueDate: parsedDueDate,
        cashierName: data.cashierName || "Kasir Rimbi",
        notes: data.notes || null,
      })
      .returning();

    // Insert Items and deduct timber stock
    const insertedItems = [];
    for (const item of data.items) {
      const [insertedItem] = await db
        .insert(transactionItems)
        .values({
          transactionId: newTransaction.id,
          timberId: item.timberId,
          timberName: item.timberName,
          woodType: item.woodType,
          dimensions: item.dimensions,
          unitType: item.unitType,
          quantityPieces: item.quantityPieces,
          quantityCbm: item.quantityCbm.toString(),
          unitPrice: item.unitPrice.toString(),
          subtotal: item.subtotal.toString(),
        })
        .returning();
      insertedItems.push(insertedItem);

      // Decrement stock in timbers table
      const timberRows = await db
        .select()
        .from(timbers)
        .where(eq(timbers.id, item.timberId))
        .limit(1);

      if (timberRows.length > 0) {
        const timber = timberRows[0];
        const newStockPieces = Math.max(0, timber.stockPieces - item.quantityPieces);
        const cbmPerPiece = parseFloat(timber.cbmPerPiece);
        const newStockCbm = calculateTotalCbm(cbmPerPiece, newStockPieces).toString();

        await db
          .update(timbers)
          .set({
            stockPieces: newStockPieces,
            stockCbm: newStockCbm,
            updatedAt: new Date(),
          })
          .where(eq(timbers.id, item.timberId));
      }
    }

    // If there was an upfront payment (amountPaid > 0) on a tempo/partial deal, record it
    if (data.amountPaid > 0) {
      await db.insert(debtPayments).values({
        transactionId: newTransaction.id,
        amount: data.amountPaid.toString(),
        paymentMethod: data.paymentMethod === "tempo" ? "transfer" : data.paymentMethod,
        notes: "Pembayaran awal / Uang muka transaksi",
        receivedBy: data.cashierName || "Kasir Rimbi",
      });
    }

    return NextResponse.json({
      success: true,
      message: `Transaksi berhasil disimpan. No Faktur: ${invoiceNo}`,
      data: {
        ...newTransaction,
        items: insertedItems,
      },
    });
  } catch (error) {
    console.error("Error creating POS transaction:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memproses transaksi POS" },
      { status: 500 }
    );
  }
}
