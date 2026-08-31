import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { timbers } from "@/db/schema";
import { timberInputSchema } from "@/lib/validation";
import { sanitizeObject } from "@/lib/security";
import { calculateCbmPerPiece, calculateTotalCbm } from "@/lib/timber-calc";
import { desc, ilike, eq, or, sql } from "drizzle-orm";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q") || "";
    const category = searchParams.get("category") || "";
    const woodType = searchParams.get("woodType") || "";
    const lowStock = searchParams.get("lowStock") === "true";

    let query = db.select().from(timbers).$dynamic();

    const conditions = [];

    if (q) {
      const searchPattern = `%${q}%`;
      conditions.push(
        or(
          ilike(timbers.name, searchPattern),
          ilike(timbers.sku, searchPattern),
          ilike(timbers.woodType, searchPattern),
          ilike(timbers.category, searchPattern)
        )
      );
    }

    if (category) {
      conditions.push(eq(timbers.category, category));
    }

    if (woodType) {
      conditions.push(eq(timbers.woodType, woodType));
    }

    if (lowStock) {
      // stockPieces <= minStockWarning
      conditions.push(sql`${timbers.stockPieces} <= ${timbers.minStockWarning}`);
    }

    if (conditions.length > 0) {
      query = query.where(sql.join(conditions, sql` AND `));
    }

    const items = await query.orderBy(desc(timbers.id));
    return NextResponse.json({ success: true, count: items.length, data: items });
  } catch (error) {
    console.error("Error fetching timbers:", error);
    return NextResponse.json({ error: "Gagal mengambil data stok kayu" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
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

    // Check SKU duplicate
    const existing = await db
      .select({ id: timbers.id })
      .from(timbers)
      .where(eq(timbers.sku, data.sku))
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json(
        { error: `SKU "${data.sku}" sudah digunakan pada jenis kayu lain.` },
        { status: 400 }
      );
    }

    // Hitung kubikasi per batang & total kubikasi
    const cbmPerPiece = calculateCbmPerPiece(data.thicknessCm, data.widthCm, data.lengthM);
    const stockCbm = calculateTotalCbm(cbmPerPiece, data.stockPieces);

    const [inserted] = await db
      .insert(timbers)
      .values({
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
      .returning();

    return NextResponse.json({
      success: true,
      message: "Data kayu berhasil ditambahkan ke inventaris depot",
      data: inserted,
    });
  } catch (error) {
    console.error("Error creating timber:", error);
    return NextResponse.json(
      { error: "Terjadi kegagalan saat menyimpan data kayu" },
      { status: 500 }
    );
  }
}
