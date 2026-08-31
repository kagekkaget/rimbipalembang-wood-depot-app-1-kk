import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { trakteerDonations } from "@/db/schema";
import { trakteerDonationSchema } from "@/lib/validation";
import { sanitizeObject } from "@/lib/security";
import { desc } from "drizzle-orm";

export async function GET() {
  try {
    const list = await db
      .select()
      .from(trakteerDonations)
      .orderBy(desc(trakteerDonations.createdAt))
      .limit(20);

    return NextResponse.json({ success: true, data: list });
  } catch (error) {
    return NextResponse.json({ error: "Gagal memuat riwayat dukungan trakteer" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const sanitized = sanitizeObject(body);
    const parsed = trakteerDonationSchema.safeParse(sanitized);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data traktiran kopi tidak valid" },
        { status: 400 }
      );
    }

    const { donorName, units, amount, message, paymentMethod } = parsed.data;

    const [donation] = await db
      .insert(trakteerDonations)
      .values({
        donorName: donorName || "Teman Depot Rimbi",
        units,
        amount: amount.toString(),
        message: message || "Terima kasih telah membangun sistem informasi ini!",
        paymentMethod: paymentMethod || "qris",
        status: "sukses",
      })
      .returning();

    return NextResponse.json({
      success: true,
      message: `Terima kasih banyak ${donorName}! Kopi Rp ${amount.toLocaleString("id-ID")} berhasil dicatat. Server depot tetap hidup!`,
      data: donation,
    });
  } catch (error) {
    console.error("Error logging trakteer:", error);
    return NextResponse.json({ error: "Gagal menyimpan donasi" }, { status: 500 });
  }
}
