"use client";

import React from "react";
import { formatRupiah, formatNumber } from "@/lib/timber-calc";
import {
  TrendingUp,
  AlertTriangle,
  TreePine,
  DollarSign,
  ShoppingCart,
  ReceiptText,
  Clock,
  Layers,
  ArrowUpRight,
  PlusCircle,
  Calculator,
  ShieldCheck,
  Building,
} from "lucide-react";
import { NavTab } from "./Header";

interface AnalyticsSummary {
  totalRevenue: number;
  totalCollected: number;
  totalReceivables: number;
  todaySales: number;
  todayCount: number;
  monthSales: number;
  totalPieces: number;
  totalCbm: number;
  totalStockAssetValue: number;
  totalTimberKinds: number;
  lowStockCount: number;
}

interface TimberItem {
  id: number;
  sku: string;
  name: string;
  woodType: string;
  category: string;
  thicknessCm: string;
  widthCm: string;
  lengthM: string;
  stockPieces: number;
  stockCbm: string;
  minStockWarning: number;
  sellingPricePerPiece: string;
  sellingPricePerCbm: string;
  storageLocation?: string | null;
}

interface DailyTrendItem {
  date: string;
  label: string;
  total: number;
  count: number;
}

interface TopSellingItem {
  woodType: string;
  pieces: number;
  subtotal: number;
}

interface DashboardTabProps {
  summary: AnalyticsSummary | null;
  lowStockItems: TimberItem[];
  dailyTrend: DailyTrendItem[];
  topSelling: TopSellingItem[];
  setActiveTab: (tab: NavTab) => void;
  openCalculatorModal: () => void;
}

export const DashboardTab: React.FC<DashboardTabProps> = ({
  summary,
  lowStockItems,
  dailyTrend,
  topSelling,
  setActiveTab,
  openCalculatorModal,
}) => {
  const maxTrendTotal = Math.max(1, ...(dailyTrend || []).map((d) => d.total));

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Banner Selamat Datang & Quick Actions */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-amber-950 via-stone-900 to-stone-950 border border-amber-800/40 p-6 shadow-2xl">
        <div className="absolute -right-10 -bottom-10 opacity-10 pointer-events-none">
          <TreePine className="w-80 h-80 text-amber-500" />
        </div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-bold border border-emerald-500/30 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                Sistem Aktif & Terlindungi
              </span>
              <span className="text-stone-400 text-xs">•</span>
              <span className="text-amber-300 text-xs font-semibold">
                Depot Kayu Hutan Palembang
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Dashboard Utama RimbiPalembang
            </h1>
            <p className="text-stone-300 text-xs sm:text-sm mt-1 max-w-2xl">
              Pantau arus penjualan kayu, pergerakan stok kubikasi ($m^3$), status piutang tempo proyek, dan peringatan dini stok menipis secara instan.
            </p>
          </div>

          {/* Quick Buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setActiveTab("pos")}
              className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white rounded-xl text-xs font-bold shadow-lg shadow-amber-900/40 transition transform active:scale-95"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Buka Kasir POS</span>
            </button>

            <button
              onClick={() => setActiveTab("timbers")}
              className="flex items-center gap-2 px-3.5 py-2.5 bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 rounded-xl text-xs font-semibold transition"
            >
              <TreePine className="w-4 h-4 text-amber-400" />
              <span>Kelola Stok</span>
            </button>

            <button
              onClick={openCalculatorModal}
              className="flex items-center gap-2 px-3.5 py-2.5 bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 rounded-xl text-xs font-semibold transition"
            >
              <Calculator className="w-4 h-4 text-emerald-400" />
              <span>Kalkulator</span>
            </button>
          </div>
        </div>
      </div>

      {/* Peringatan Stok Menipis (High Priority Alert) */}
      {lowStockItems && lowStockItems.length > 0 && (
        <div className="bg-gradient-to-r from-red-950/90 via-stone-900 to-red-950/60 border-2 border-red-600/80 rounded-2xl p-4 sm:p-5 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3 border-b border-red-900/60 pb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center shadow-lg shadow-red-600/40 animate-pulse">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-black text-red-200 flex items-center gap-2">
                  <span>Peringatan! {lowStockItems.length} Jenis Kayu Hampir Habis</span>
                  <span className="px-2 py-0.5 rounded bg-red-600 text-white text-[10px] uppercase font-bold">
                    Perlu Reorder
                  </span>
                </h3>
                <p className="text-xs text-red-300/80">
                  Stok fisik telah berada di bawah batas peringatan minimum depot. Segera koordinasi dengan sawmill / suplier kayu.
                </p>
              </div>
            </div>
            <button
              onClick={() => setActiveTab("timbers")}
              className="px-3.5 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-bold shadow transition self-start sm:self-auto"
            >
              Lihat & Tambah Stok
            </button>
          </div>

          {/* Low Stock Timber Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {lowStockItems.map((item) => (
              <div
                key={item.id}
                className="bg-stone-900/90 border border-red-900/60 rounded-xl p-3 flex items-center justify-between gap-2"
              >
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-white truncate max-w-[170px]">
                      {item.name}
                    </span>
                  </div>
                  <span className="text-[10px] text-stone-400 block font-mono">
                    SKU: {item.sku} | {item.storageLocation || "Gudang"}
                  </span>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-red-400 font-mono font-black text-sm">
                    {item.stockPieces} btg
                  </div>
                  <span className="text-[9px] text-stone-400 block">
                    Batas min: {item.minStockWarning} btg
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Ringkasan Metrics Utama (4 Grid Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Penjualan Hari Ini */}
        <div className="bg-stone-900 border border-stone-800 rounded-2xl p-5 shadow-lg relative overflow-hidden group hover:border-amber-600/50 transition">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">
              Penjualan Hari Ini
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-white tracking-tight">
            {formatRupiah(summary?.todaySales || 0)}
          </div>
          <div className="flex items-center justify-between text-xs text-stone-400 mt-2 pt-2 border-t border-stone-800/80">
            <span>Volume Transaksi</span>
            <span className="font-bold text-amber-400">{summary?.todayCount || 0} Nota Kasir</span>
          </div>
        </div>

        {/* Card 2: Total Omset Depot */}
        <div className="bg-stone-900 border border-stone-800 rounded-2xl p-5 shadow-lg relative overflow-hidden group hover:border-emerald-600/50 transition">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">
              Total Omset Penjualan
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-emerald-400 tracking-tight">
            {formatRupiah(summary?.totalRevenue || 0)}
          </div>
          <div className="flex items-center justify-between text-xs text-stone-400 mt-2 pt-2 border-t border-stone-800/80">
            <span>Uang Masuk Kas</span>
            <span className="font-bold text-emerald-400">
              {formatRupiah(summary?.totalCollected || 0)}
            </span>
          </div>
        </div>

        {/* Card 3: Piutang / Tempo Berjalan */}
        <div className="bg-stone-900 border border-stone-800 rounded-2xl p-5 shadow-lg relative overflow-hidden group hover:border-red-600/50 transition">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">
              Piutang Pelanggan (Tempo)
            </span>
            <div className="w-8 h-8 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center">
              <ReceiptText className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-rose-400 tracking-tight">
            {formatRupiah(summary?.totalReceivables || 0)}
          </div>
          <div className="flex items-center justify-between text-xs text-stone-400 mt-2 pt-2 border-t border-stone-800/80">
            <span>Status</span>
            <button
              onClick={() => setActiveTab("debts")}
              className="text-[11px] text-amber-400 hover:underline font-semibold flex items-center gap-0.5"
            >
              <span>Kelola Tempo</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Card 4: Total Stok Kubikasi (m³) */}
        <div className="bg-stone-900 border border-stone-800 rounded-2xl p-5 shadow-lg relative overflow-hidden group hover:border-amber-600/50 transition">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">
              Total Kubikasi Stok
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-600/20 text-amber-400 flex items-center justify-center">
              <TreePine className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-white tracking-tight font-mono">
            {summary?.totalCbm ? summary.totalCbm.toFixed(3) : "0.000"} m³
          </div>
          <div className="flex items-center justify-between text-xs text-stone-400 mt-2 pt-2 border-t border-stone-800/80">
            <span>Fisik Kayu</span>
            <span className="font-bold text-stone-200">
              {summary?.totalPieces?.toLocaleString("id-ID") || 0} Batang ({summary?.totalTimberKinds || 0} Jenis)
            </span>
          </div>
        </div>
      </div>

      {/* Visualisasi Tren Penjualan & Kayu Terlaris (2 Columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Kolom Kiri: Tren Penjualan Mingguan (Interactive Bar Chart) */}
        <div className="lg:col-span-2 bg-stone-900 border border-stone-800 rounded-2xl p-5 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-amber-400" />
                  <span>Grafik Tren Penjualan (7 Hari Terakhir)</span>
                </h3>
                <p className="text-xs text-stone-400">
                  Visualisasi perputaran omset harian kasir depot RimbiPalembang.
                </p>
              </div>
              <span className="text-xs font-bold text-amber-400 px-2.5 py-1 bg-stone-800 rounded-lg border border-stone-700">
                Omset 7 Hari
              </span>
            </div>

            {/* Bar Chart Visual */}
            <div className="h-44 flex items-end justify-between gap-2 sm:gap-4 pt-6 pb-2 px-2 border-b border-stone-800">
              {dailyTrend && dailyTrend.length > 0 ? (
                dailyTrend.map((item, idx) => {
                  const percentage = maxTrendTotal > 0 ? Math.round((item.total / maxTrendTotal) * 100) : 0;
                  return (
                    <div
                      key={idx}
                      className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group"
                    >
                      <span className="text-[9px] font-mono text-stone-400 group-hover:text-amber-300 transition truncate max-w-full">
                        {item.total > 0 ? `${(item.total / 1000000).toFixed(1)}M` : "-"}
                      </span>
                      <div className="w-full bg-stone-800/80 rounded-t-lg overflow-hidden h-full flex items-end">
                        <div
                          style={{ height: `${Math.max(percentage, 8)}%` }}
                          className={`w-full transition-all duration-500 rounded-t-md ${
                            item.total > 0
                              ? "bg-gradient-to-t from-amber-700 to-amber-500 group-hover:from-amber-600 group-hover:to-amber-400 shadow-md shadow-amber-900/30"
                              : "bg-stone-800"
                          }`}
                        />
                      </div>
                      <span className="text-[10px] font-semibold text-stone-400 truncate max-w-full text-center">
                        {item.label}
                      </span>
                    </div>
                  );
                })
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs text-stone-500">
                  Belum ada data transaksi mingguan
                </div>
              )}
            </div>
          </div>

          <div className="pt-3 flex items-center justify-between text-xs text-stone-400">
            <span>Rata-rata penjualan harian: Real-time update</span>
            <button
              onClick={() => setActiveTab("pos")}
              className="text-amber-400 hover:underline font-semibold flex items-center gap-1"
            >
              <span>Catat Transaksi Baru</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Kolom Kanan: Kayu Terlaris di Palembang */}
        <div className="bg-stone-900 border border-stone-800 rounded-2xl p-5 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-amber-400" />
                <span>Kayu Paling Laris</span>
              </h3>
              <span className="text-[10px] text-stone-400">Berdasarkan Omset</span>
            </div>

            <div className="space-y-3 mt-4">
              {topSelling && topSelling.length > 0 ? (
                topSelling.slice(0, 5).map((item, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 bg-stone-800/70 border border-stone-700/60 rounded-xl flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-6 h-6 rounded-lg bg-amber-600/30 text-amber-400 font-bold text-xs flex items-center justify-center">
                        #{idx + 1}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-stone-200">{item.woodType}</p>
                        <p className="text-[10px] text-stone-400 font-mono">
                          {item.pieces} Batang Terjual
                        </p>
                      </div>
                    </div>
                    <div className="text-right font-mono font-bold text-xs text-amber-300">
                      {formatRupiah(item.subtotal)}
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-6 text-center text-xs text-stone-500">
                  Belum ada riwayat penjualan kayu
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-stone-800 text-[11px] text-stone-400 flex items-center justify-between">
            <span>Kayu Ulin & Meranti paling dominan di proyek Palembang</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardTab;
