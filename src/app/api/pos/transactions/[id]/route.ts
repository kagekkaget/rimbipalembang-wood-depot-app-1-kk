import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { transactions, transactionItems, debtPayments } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const txId = parseInt(id, 10);
    if (isNaN(txId)) {
      return NextResponse.json({ error: "ID transaksi tidak valid" }, { status: 400 });
    }

    const txRows = await db.select().from(transactions).where(eq(transactions.id, txId)).limit(1);
    if (txRows.length === 0) {
      return NextResponse.json({ error: "Transaksi tidak ditemukan" }, { status: 404 });
    }

    const tx = txRows[0];
    const items = await db
      .select()
      .from(transactionItems)
      .where(eq(transactionItems.transactionId, txId));

    const payments = await db
      .select()
      .from(debtPayments)
      .where(eq(debtPayments.transactionId, txId));

    return NextResponse.json({
      success: true,
      data: {
        ...tx,
        items,
        payments,
      },
    });
  } catch (error) {
    console.error("Error fetching transaction details:", error);
    return NextResponse.json({ error: "Gagal mengambil rincian faktur" }, { status: 500 });
  }
}
