import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { transactions, debtPayments } from "@/db/schema";
import { debtPaymentSchema } from "@/lib/validation";
import { sanitizeObject } from "@/lib/security";
import { eq } from "drizzle-orm";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const sanitized = sanitizeObject(body);
    const parsed = debtPaymentSchema.safeParse(sanitized);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data pembayaran piutang tidak valid" },
        { status: 400 }
      );
    }

    const { transactionId, amount, paymentMethod, notes, receivedBy } = parsed.data;

    // Find transaction
    const txRows = await db
      .select()
      .from(transactions)
      .where(eq(transactions.id, transactionId))
      .limit(1);

    if (txRows.length === 0) {
      return NextResponse.json({ error: "Faktur transaksi tidak ditemukan" }, { status: 404 });
    }

    const tx = txRows[0];
    const currentRemaining = parseFloat(tx.remainingBalance);

    if (currentRemaining <= 0) {
      return NextResponse.json(
        { error: "Transaksi ini sudah lunas sepenuhnya." },
        { status: 400 }
      );
    }

    if (amount > currentRemaining) {
      return NextResponse.json(
        {
          error: `Nominal pembayaran (Rp ${amount.toLocaleString()}) melebihi sisa piutang (Rp ${currentRemaining.toLocaleString()}).`,
        },
        { status: 400 }
      );
    }

    const newAmountPaid = parseFloat(tx.amountPaid) + amount;
    const newRemaining = Math.max(0, currentRemaining - amount);
    const newStatus = newRemaining === 0 ? "lunas" : tx.paymentStatus;

    // Record debt payment
    const [insertedPayment] = await db
      .insert(debtPayments)
      .values({
        transactionId,
        amount: amount.toString(),
        paymentMethod,
        notes: notes || "Cicilan piutang depot",
        receivedBy: receivedBy || "Kasir Rimbi",
        paymentDate: new Date(),
      })
      .returning();

    // Update transaction
    const [updatedTx] = await db
      .update(transactions)
      .set({
        amountPaid: newAmountPaid.toString(),
        remainingBalance: newRemaining.toString(),
        paymentStatus: newStatus,
      })
      .where(eq(transactions.id, transactionId))
      .returning();

    return NextResponse.json({
      success: true,
      message:
        newRemaining === 0
          ? `Pembayaran berhasil! Faktur ${tx.invoiceNo} kini telah LUNAS.`
          : `Pembayaran cicilan berhasil dicatat. Sisa piutang: Rp ${newRemaining.toLocaleString("id-ID")}`,
      payment: insertedPayment,
      transaction: updatedTx,
    });
  } catch (error) {
    console.error("Error recording debt payment:", error);
    return NextResponse.json({ error: "Gagal memproses pembayaran piutang" }, { status: 500 });
  }
}
