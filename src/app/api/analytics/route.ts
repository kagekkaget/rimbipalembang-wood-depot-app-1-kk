import { NextResponse } from "next/server";
import { db } from "@/db";
import { timbers, transactions, transactionItems } from "@/db/schema";
import { sql } from "drizzle-orm";

export async function GET() {
  try {
    // 1. All timbers
    const allTimbers = await db.select().from(timbers);
    let totalPieces = 0;
    let totalCbm = 0;
    let totalStockAssetValue = 0;
    const lowStockItems = [];

    for (const t of allTimbers) {
      const pcs = t.stockPieces;
      const cbm = parseFloat(t.stockCbm) || 0;
      const cost = parseFloat(t.costPricePerPiece) || 0;
      totalPieces += pcs;
      totalCbm += cbm;
      totalStockAssetValue += pcs * cost;

      if (pcs <= t.minStockWarning) {
        lowStockItems.push(t);
      }
    }

    // 2. Transactions aggregate
    const allTransactions = await db.select().from(transactions);
    let totalRevenue = 0;
    let totalCollected = 0;
    let totalReceivables = 0;
    let todaySales = 0;
    let todayCount = 0;
    let monthSales = 0;

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const startOfMonth = new Date(startOfToday.getFullYear(), startOfToday.getMonth(), 1);

    const paymentDistribution: Record<string, number> = {
      cash: 0,
      transfer: 0,
      qris: 0,
      tempo: 0,
    };

    // Prepare 7-day chart buckets
    const dailyMap: Record<string, { date: string; label: string; total: number; count: number }> = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateKey = d.toISOString().slice(0, 10);
      const dayName = d.toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short" });
      dailyMap[dateKey] = { date: dateKey, label: dayName, total: 0, count: 0 };
    }

    for (const tx of allTransactions) {
      const amount = parseFloat(tx.totalAmount) || 0;
      const paid = parseFloat(tx.amountPaid) || 0;
      const remaining = parseFloat(tx.remainingBalance) || 0;
      const txDate = new Date(tx.createdAt);

      totalRevenue += amount;
      totalCollected += paid;
      totalReceivables += remaining;

      if (txDate >= startOfToday) {
        todaySales += amount;
        todayCount += 1;
      }

      if (txDate >= startOfMonth) {
        monthSales += amount;
      }

      const method = tx.paymentMethod || "cash";
      paymentDistribution[method] = (paymentDistribution[method] || 0) + 1;

      const dateKey = txDate.toISOString().slice(0, 10);
      if (dailyMap[dateKey]) {
        dailyMap[dateKey].total += amount;
        dailyMap[dateKey].count += 1;
      }
    }

    // 3. Top selling timbers
    const items = await db.select().from(transactionItems);
    const salesByWood: Record<string, { woodType: string; pieces: number; subtotal: number }> = {};

    for (const it of items) {
      const key = it.woodType;
      if (!salesByWood[key]) {
        salesByWood[key] = { woodType: key, pieces: 0, subtotal: 0 };
      }
      salesByWood[key].pieces += it.quantityPieces;
      salesByWood[key].subtotal += parseFloat(it.subtotal) || 0;
    }

    const topSelling = Object.values(salesByWood).sort((a, b) => b.subtotal - a.subtotal);

    return NextResponse.json({
      success: true,
      summary: {
        totalRevenue,
        totalCollected,
        totalReceivables,
        todaySales,
        todayCount,
        monthSales,
        totalPieces,
        totalCbm: Number(totalCbm.toFixed(4)),
        totalStockAssetValue,
        totalTimberKinds: allTimbers.length,
        lowStockCount: lowStockItems.length,
      },
      lowStockItems,
      dailyTrend: Object.values(dailyMap),
      topSelling,
      paymentDistribution,
    });
  } catch (error) {
    console.error("Error generating analytics:", error);
    return NextResponse.json({ error: "Gagal menghitung statistik depot" }, { status: 500 });
  }
}
