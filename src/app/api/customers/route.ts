import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { customers } from "@/db/schema";
import { sanitizeObject } from "@/lib/security";
import { desc, ilike, or } from "drizzle-orm";
import { z } from "zod";

const customerSchema = z.object({
  name: z.string().min(2, "Nama pelanggan minimal 2 karakter"),
  phone: z.string().optional().default(""),
  address: z.string().optional().default(""),
  customerType: z.string().optional().default("Umum"),
});

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q") || "";

    let query = db.select().from(customers).$dynamic();
    if (q) {
      const pattern = `%${q}%`;
      query = query.where(or(ilike(customers.name, pattern), ilike(customers.phone, pattern)));
    }

    const list = await query.orderBy(desc(customers.id)).limit(100);
    return NextResponse.json({ success: true, count: list.length, data: list });
  } catch (error) {
    return NextResponse.json({ error: "Gagal mengambil data pelanggan" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const sanitized = sanitizeObject(body);
    const parsed = customerSchema.safeParse(sanitized);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data pelanggan tidak valid" },
        { status: 400 }
      );
    }

    const [newCustomer] = await db.insert(customers).values(parsed.data).returning();
    return NextResponse.json({ success: true, data: newCustomer });
  } catch (error) {
    return NextResponse.json({ error: "Gagal menyimpan data pelanggan" }, { status: 500 });
  }
}
