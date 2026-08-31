import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { timbers } from "@/db/schema";
import { timberInputSchema } from "@/lib/validation";
import { sanitizeObject } from "@/lib/security";
import { calculateCbmPerPiece, calculateTotalCbm } from "@/lib/timber-calc";
import { eq } from "drizzle-orm";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const timberId = parseInt(id, 10);
    if (isNaN(timberId)) {
      return NextResponse.json({ error: "ID kayu tidak valid" }, { status: 400 });
    }

    const items = await db.select().from(timbers).where(eq(timbers.id, timberId)).limit(1);
    if (items.length === 0) {
      return NextResponse.json({ error: "Kayu tidak ditemukan" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: items[0] });
  } catch (error) {
    return NextResponse.json({ error: "Gagal mengambil data kayu" }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const timberId = parseInt(id, 10);
    if (isNaN(timberId)) {
      return NextResponse.json({ error: "ID kayu tidak valid" }, { status: 400 });
    }

    const body = await req.json();
    const sanitized = sanitizeObject(body);
    const parsed = timberInputSchema.safeParse(sanitized);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Input kayu tidak valid" },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Check SKU duplicate on other records
    const existing = await db
      .select({ id: timbers.id })
      .from(timbers)
      .where(eq(timbers.sku, data.sku))
      .limit(1);

    if (existing.length > 0 && existing[0].id !== timberId) {
      return NextResponse.json(
        { error: `SKU "${data.sku}" sudah digunakan pada jenis kayu lain.` },
        { status: 400 }
      );
    }

    const cbmPerPiece = calculateCbmPerPiece(data.thicknessCm, data.widthCm, data.lengthM);
    const stockCbm = calculateTotalCbm(cbmPerPiece, data.stockPieces);

    const [updated] = await db
      .update(timbers)
      .set({
        sku: data.sku,
        name: data.name,
        woodType: data.woodType,
        category: data.category,
        thicknessCm: data.thicknessCm.toString(),
        widthCm: data.widthCm.toString(),
        lengthM: data.lengthM.toString(),
        cbmPerPiece: cbmPerPiece.toString(),
        stockPieces: data.stockPieces,
        stockCbm: stockCbm.toString(),
        minStockWarning: data.minStockWarning,
        costPricePerPiece: data.costPricePerPiece.toString(),
        sellingPricePerPiece: data.sellingPricePerPiece.toString(),
        sellingPricePerCbm: data.sellingPricePerCbm.toString(),
        storageLocation: data.storageLocation || "Gudang Utama",
        grade: data.grade || "Grade A",
        notes: data.notes || "",
        updatedAt: new Date(),
      })
      .where(eq(timbers.id, timberId))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Kayu tidak ditemukan" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: "Data kayu berhasil diperbarui",
      data: updated,
    });
  } catch (error) {
    console.error("Error updating timber:", error);
    return NextResponse.json({ error: "Gagal memperbarui data kayu" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const timberId = parseInt(id, 10);
    if (isNaN(timberId)) {
      return NextResponse.json({ error: "ID kayu tidak valid" }, { status: 400 });
    }

    const deleted = await db.delete(timbers).where(eq(timbers.id, timberId)).returning();
    if (deleted.length === 0) {
      return NextResponse.json({ error: "Kayu tidak ditemukan" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: `Kayu "${deleted[0].name}" berhasil dihapus dari inventaris`,
    });
  } catch (error) {
    console.error("Error deleting timber:", error);
    return NextResponse.json(
      { error: "Gagal menghapus kayu (mungkin masih tertaut pada transaksi kasir)." },
      { status: 500 }
    );
  }
}
