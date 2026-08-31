"use client";

import React, { useState } from "react";
import siteConfig from "@/config/siteConfig";
import {
  calculateCbmPerPiece,
  calculatePiecesPerCbm,
  calculateTotalCbm,
  calculatePricePerPieceFromCbm,
  calculatePricePerCbmFromPiece,
  formatRupiah,
  formatNumber,
} from "@/lib/timber-calc";
import {
  TreePine,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  AlertTriangle,
  FileSpreadsheet,
  RefreshCw,
  X,
  Check,
  Layers,
  Sparkles,
  ArrowUpDown,
  Building,
  Info,
} from "lucide-react";

export interface Timber {
  id: number;
  sku: string;
  name: string;
  woodType: string;
  category: string;
  thicknessCm: string;
  widthCm: string;
  lengthM: string;
  cbmPerPiece: string;
  stockPieces: number;
  stockCbm: string;
  minStockWarning: number;
  costPricePerPiece: string;
  sellingPricePerPiece: string;
  sellingPricePerCbm: string;
  storageLocation?: string | null;
  grade?: string | null;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
}

interface TimberStockTabProps {
  timbers: Timber[];
  loading: boolean;
  onRefresh: () => void;
}

export const TimberStockTab: React.FC<TimberStockTabProps> = ({
  timbers,
  loading,
  onRefresh,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedWoodType, setSelectedWoodType] = useState("");
  const [onlyLowStock, setOnlyLowStock] = useState(false);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTimber, setEditingTimber] = useState<Timber | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  // Form Fields
  const [sku, setSku] = useState("");
  const [name, setName] = useState("");
  const [woodType, setWoodType] = useState(siteConfig.woodTypes[0] || "Meranti Merah");
  const [category, setCategory] = useState(siteConfig.categories[0] || "Balok");
  const [thicknessCm, setThicknessCm] = useState<number>(6);
  const [widthCm, setWidthCm] = useState<number>(12);
  const [lengthM, setLengthM] = useState<number>(4);
  const [stockPieces, setStockPieces] = useState<number>(50);
  const [minStockWarning, setMinStockWarning] = useState<number>(15);
  const [costPricePerPiece, setCostPricePerPiece] = useState<number>(120000);
  const [sellingPricePerPiece, setSellingPricePerPiece] = useState<number>(165000);
  const [sellingPricePerCbm, setSellingPricePerCbm] = useState<number>(5729000);
  const [storageLocation, setStorageLocation] = useState("Gudang Utama");
  const [grade, setGrade] = useState("Grade A Super");
  const [notes, setNotes] = useState("");

  // Live Calculations in Form
  const cbmPerPiece = calculateCbmPerPiece(thicknessCm, widthCm, lengthM);
  const piecesPerCbm = calculatePiecesPerCbm(cbmPerPiece);
  const totalCbm = calculateTotalCbm(cbmPerPiece, stockPieces);

  // Open Create Modal
  const handleOpenCreate = () => {
    setEditingTimber(null);
    setFormError("");
    setSku(`RMB-${Math.floor(100 + Math.random() * 900)}`);
    setName("");
    setWoodType(siteConfig.woodTypes[0]);
    setCategory(siteConfig.categories[0]);
    setThicknessCm(6);
    setWidthCm(12);
    setLengthM(4);
    setStockPieces(50);
    setMinStockWarning(15);
    setCostPricePerPiece(120000);
    setSellingPricePerPiece(165000);
    setSellingPricePerCbm(5729000);
    setStorageLocation("Gudang Utama - Rak Kayu Merah");
    setGrade("Grade A");
    setNotes("");
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (timber: Timber) => {
    setEditingTimber(timber);
    setFormError("");
    setSku(timber.sku);
    setName(timber.name);
    setWoodType(timber.woodType);
    setCategory(timber.category);
    setThicknessCm(parseFloat(timber.thicknessCm) || 0);
    setWidthCm(parseFloat(timber.widthCm) || 0);
    setLengthM(parseFloat(timber.lengthM) || 0);
    setStockPieces(timber.stockPieces);
    setMinStockWarning(timber.minStockWarning);
    setCostPricePerPiece(parseFloat(timber.costPricePerPiece) || 0);
    setSellingPricePerPiece(parseFloat(timber.sellingPricePerPiece) || 0);
    setSellingPricePerCbm(parseFloat(timber.sellingPricePerCbm) || 0);
    setStorageLocation(timber.storageLocation || "Gudang Utama");
    setGrade(timber.grade || "Grade A");
    setNotes(timber.notes || "");
    setIsModalOpen(true);
  };

  // Auto calculate when price per CBM changes
  const handlePricePerCbmChange = (cbmPrice: number) => {
    setSellingPricePerCbm(cbmPrice);
    if (cbmPerPiece > 0) {
      setSellingPricePerPiece(calculatePricePerPieceFromCbm(cbmPrice, cbmPerPiece));
    }
  };

  // Auto calculate when price per piece changes
  const handlePricePerPieceChange = (piecePrice: number) => {
    setSellingPricePerPiece(piecePrice);
    if (cbmPerPiece > 0) {
      setSellingPricePerCbm(calculatePricePerCbmFromPiece(piecePrice, cbmPerPiece));
    }
  };

  // Save Timber (Create or Update)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!name.trim()) {
      setFormError("Nama kayu wajib diisi.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        sku: sku.trim(),
        name: name.trim(),
        woodType,
        category,
        thicknessCm,
        widthCm,
        lengthM,
        stockPieces,
        minStockWarning,
        costPricePerPiece,
        sellingPricePerPiece,
        sellingPricePerCbm,
        storageLocation,
        grade,
        notes,
      };

      const url = editingTimber ? `/api/timbers/${editingTimber.id}` : "/api/timbers";
      const method = editingTimber ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const resData = await res.json();
      if (!res.ok) {
        setFormError(resData.error || "Gagal menyimpan data kayu.");
        return;
      }

      setIsModalOpen(false);
      onRefresh();
    } catch (err) {
      setFormError("Terjadi kendala saat menghubungi server depot.");
    } finally {
      setSubmitting(false);
    }
  };

  // Delete Timber
  const handleDelete = async (timber: Timber) => {
    if (
      !confirm(
        `Apakah Anda yakin ingin menghapus data kayu "${timber.name}" (SKU: ${timber.sku}) dari sistem?`
      )
    ) {
      return;
    }

    try {
      const res = await fetch(`/api/timbers/${timber.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Gagal menghapus kayu");
        return;
      }
      onRefresh();
    } catch {
      alert("Terjadi kesalahan jaringan.");
    }
  };

  // Export to CSV
  const handleExportCSV = () => {
    const headers = [
      "SKU",
      "Nama Kayu",
      "Jenis",
      "Kategori",
      "Tebal (cm)",
      "Lebar (cm)",
      "Panjang (m)",
      "CBM per Batang (m3)",
      "Stok Batang",
      "Total CBM (m3)",
      "Batas Min Warning",
      "Harga Modal/btg",
      "Harga Jual/btg",
      "Harga Jual/m3",
      "Lokasi Gudang",
    ];

    const rows = filteredTimbers.map((t) => [
      `"${t.sku}"`,
      `"${t.name}"`,
      `"${t.woodType}"`,
      `"${t.category}"`,
      t.thicknessCm,
      t.widthCm,
      t.lengthM,
      t.cbmPerPiece,
      t.stockPieces,
      t.stockCbm,
      t.minStockWarning,
      t.costPricePerPiece,
      t.sellingPricePerPiece,
      t.sellingPricePerCbm,
      `"${t.storageLocation || ""}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Stok_Kayu_RimbiPalembang_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filter Logic
  const filteredTimbers = timbers.filter((item) => {
    const q = searchTerm.toLowerCase();
    const matchSearch =
      item.name.toLowerCase().includes(q) ||
      item.sku.toLowerCase().includes(q) ||
      item.woodType.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);

    const matchCategory = !selectedCategory || item.category === selectedCategory;
    const matchWoodType = !selectedWoodType || item.woodType === selectedWoodType;
    const matchLowStock = !onlyLowStock || item.stockPieces <= item.minStockWarning;

    return matchSearch && matchCategory && matchWoodType && matchLowStock;
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header Bar & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-stone-900 border border-stone-800 p-5 rounded-2xl shadow-lg">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-black text-white flex items-center gap-2">
              <TreePine className="w-5 h-5 text-amber-500" />
              <span>Inventaris & Stok Kayu Hutan</span>
            </h2>
            <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-500/30">
              {filteredTimbers.length} Jenis Kayu
            </span>
          </div>
          <p className="text-xs text-stone-400 mt-1">
            Kelola spesifikasi dimensi, kubikasi otomatis, harga jual per m³ dan per batang di depot.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-2 bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 rounded-xl text-xs font-semibold transition"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span>Ekspor CSV</span>
          </button>

          <button
            onClick={onRefresh}
            disabled={loading}
            title="Muat Ulang Data"
            className="p-2 bg-stone-800 hover:bg-stone-700 text-stone-300 border border-stone-700 rounded-xl text-xs transition disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>

          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white rounded-xl text-xs font-bold shadow-lg shadow-amber-900/40 transition transform active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Kayu Baru</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-stone-900 border border-stone-800 p-4 rounded-2xl shadow space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search Input */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-500">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari nama, SKU, atau jenis kayu..."
              className="w-full bg-stone-950 border border-stone-700 rounded-xl pl-9 pr-3.5 py-2 text-xs text-white placeholder-stone-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Filter Kategori */}
          <div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3 py-2 text-xs text-stone-300 focus:outline-none focus:border-amber-500"
            >
              <option value="">Semua Kategori Kayu</option>
              {siteConfig.categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Filter Jenis Kayu */}
          <div>
            <select
              value={selectedWoodType}
              onChange={(e) => setSelectedWoodType(e.target.value)}
              className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3 py-2 text-xs text-stone-300 focus:outline-none focus:border-amber-500"
            >
              <option value="">Semua Jenis Kayu</option>
              {siteConfig.woodTypes.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
          </div>

          {/* Toggle Low Stock */}
          <div className="flex items-center">
            <button
              onClick={() => setOnlyLowStock(!onlyLowStock)}
              className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border transition ${
                onlyLowStock
                  ? "bg-red-950/80 border-red-600 text-red-300"
                  : "bg-stone-950 border-stone-700 text-stone-400 hover:text-white"
              }`}
            >
              <AlertTriangle className={`w-3.5 h-3.5 ${onlyLowStock ? "text-red-400" : ""}`} />
              <span>{onlyLowStock ? "Menampilkan Stok Menipis" : "Filter Stok Kritis"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Timber Stock Table / List */}
      <div className="bg-stone-900 border border-stone-800 rounded-2xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-stone-950/80 text-stone-400 border-b border-stone-800 uppercase tracking-wider font-semibold">
                <th className="py-3 px-4">Kayu & Spesifikasi</th>
                <th className="py-3 px-3">Jenis & Kategori</th>
                <th className="py-3 px-3 text-center">Ukuran (T × L × P)</th>
                <th className="py-3 px-3 text-center">Kubikasi / btg</th>
                <th className="py-3 px-3 text-center">Sisa Stok</th>
                <th className="py-3 px-3 text-right">Harga / Batang</th>
                <th className="py-3 px-3 text-right">Harga / m³</th>
                <th className="py-3 px-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-800/60 text-stone-200">
              {filteredTimbers.length > 0 ? (
                filteredTimbers.map((timber) => {
                  const isLow = timber.stockPieces <= timber.minStockWarning;
                  const cbm = parseFloat(timber.cbmPerPiece) || 0;
                  const piecesPerM3 = calculatePiecesPerCbm(cbm);

                  return (
                    <tr
                      key={timber.id}
                      className="hover:bg-stone-800/50 transition duration-150 group"
                    >
                      {/* Name & SKU */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div>
                            <p className="font-bold text-white group-hover:text-amber-400 transition">
                              {timber.name}
                            </p>
                            <div className="flex items-center gap-2 text-[10px] text-stone-400 mt-0.5">
                              <span className="font-mono bg-stone-800 px-1.5 py-0.2 rounded text-stone-300 border border-stone-700">
                                {timber.sku}
                              </span>
                              <span>•</span>
                              <span>{timber.storageLocation || "Gudang Utama"}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Wood type & Category */}
                      <td className="py-3 px-3">
                        <span className="font-semibold text-amber-300 block">{timber.woodType}</span>
                        <span className="text-[10px] text-stone-400">{timber.category}</span>
                      </td>

                      {/* Dimensions */}
                      <td className="py-3 px-3 text-center font-mono">
                        <span className="font-bold text-stone-200">
                          {timber.thicknessCm} × {timber.widthCm} cm
                        </span>
                        <span className="text-[10px] text-stone-400 block">
                          Panjang {timber.lengthM} m
                        </span>
                      </td>

                      {/* Cubic volume */}
                      <td className="py-3 px-3 text-center font-mono">
                        <span className="font-bold text-amber-400">{cbm.toFixed(4)}</span>
                        <span className="text-[10px] text-stone-500 block">m³ (~{piecesPerM3} btg/m³)</span>
                      </td>

                      {/* Stock Pieces & Total Cbm */}
                      <td className="py-3 px-3 text-center">
                        <div
                          className={`inline-flex flex-col items-center px-2.5 py-1 rounded-lg border ${
                            isLow
                              ? "bg-red-950/80 border-red-600 text-red-300 animate-pulse"
                              : "bg-stone-800/80 border-stone-700 text-emerald-300"
                          }`}
                        >
                          <span className="font-mono font-black text-sm">
                            {timber.stockPieces} btg
                          </span>
                          <span className="text-[9px] text-stone-400 font-mono">
                            {parseFloat(timber.stockCbm).toFixed(3)} m³
                          </span>
                        </div>
                        {isLow && (
                          <span className="text-[9px] text-red-400 block mt-0.5 font-bold">
                            ⚠️ Di bawah min ({timber.minStockWarning})
                          </span>
                        )}
                      </td>

                      {/* Selling Price / Piece */}
                      <td className="py-3 px-3 text-right font-mono">
                        <span className="font-bold text-white text-xs block">
                          {formatRupiah(timber.sellingPricePerPiece)}
                        </span>
                        <span className="text-[10px] text-stone-500 block">
                          Modal: {formatRupiah(timber.costPricePerPiece)}
                        </span>
                      </td>

                      {/* Selling Price / CBM */}
                      <td className="py-3 px-3 text-right font-mono font-bold text-amber-400">
                        {formatRupiah(timber.sellingPricePerCbm)}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleOpenEdit(timber)}
                            title="Edit data kayu"
                            className="p-1.5 bg-stone-800 hover:bg-amber-600 text-stone-300 hover:text-white rounded-lg transition"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(timber)}
                            title="Hapus data kayu"
                            className="p-1.5 bg-stone-800 hover:bg-red-600 text-stone-400 hover:text-white rounded-lg transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-stone-400">
                    <TreePine className="w-10 h-10 mx-auto text-stone-600 mb-2" />
                    <p className="font-bold">Tidak ada data kayu yang cocok</p>
                    <p className="text-xs text-stone-500 mt-0.5">
                      Coba ganti filter pencarian atau tambahkan stok kayu baru.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah / Edit Kayu */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div
            className="bg-stone-900 border border-stone-700/80 rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden text-stone-200 flex flex-col max-h-[94vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-amber-800 to-stone-900 px-5 py-4 flex items-center justify-between border-b border-stone-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-600/30 text-amber-300 border border-amber-500/30 flex items-center justify-center">
                  <TreePine className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white leading-tight">
                    {editingTimber ? "Perbarui Data Kayu" : "Tambah Stok Kayu Baru"}
                  </h3>
                  <p className="text-xs text-amber-200/80">
                    Sistem otomatis menghitung kubikasi (m³) & konversi harga
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-lg bg-stone-800 hover:bg-stone-700 flex items-center justify-center text-stone-400 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4">
              {formError && (
                <div className="p-3 bg-red-950/80 border border-red-800 rounded-xl text-xs text-red-300">
                  {formError}
                </div>
              )}

              {/* Row 1: SKU & Nama */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-400 mb-1">
                    Kode SKU Kayu
                  </label>
                  <input
                    type="text"
                    required
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    placeholder="Contoh: RMB-MER-001"
                    className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3 py-2 text-xs font-mono font-bold text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-stone-400 mb-1">
                    Nama Deskriptif Kayu
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Meranti Merah Balok (6 × 12 × 400 cm)"
                    className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Row 2: Jenis Kayu & Kategori */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-400 mb-1">
                    Jenis Kayu Hutan
                  </label>
                  <select
                    value={woodType}
                    onChange={(e) => setWoodType(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  >
                    {siteConfig.woodTypes.map((w) => (
                      <option key={w} value={w}>
                        {w}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-400 mb-1">
                    Kategori / Bentuk
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  >
                    {siteConfig.categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 3: Dimensi Ukuran */}
              <div className="p-3.5 bg-stone-950/80 rounded-xl border border-stone-800 space-y-2">
                <span className="text-xs font-bold text-amber-300 uppercase tracking-wider block">
                  Dimensi Ukuran Fisik:
                </span>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] text-stone-400 mb-1">Tebal (cm)</label>
                    <input
                      type="number"
                      step="0.5"
                      min="0.5"
                      required
                      value={thicknessCm}
                      onChange={(e) => setThicknessCm(parseFloat(e.target.value) || 0)}
                      className="w-full bg-stone-900 border border-stone-700 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-stone-400 mb-1">Lebar (cm)</label>
                    <input
                      type="number"
                      step="0.5"
                      min="0.5"
                      required
                      value={widthCm}
                      onChange={(e) => setWidthCm(parseFloat(e.target.value) || 0)}
                      className="w-full bg-stone-900 border border-stone-700 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-stone-400 mb-1">Panjang (meter)</label>
                    <input
                      type="number"
                      step="0.5"
                      min="0.5"
                      required
                      value={lengthM}
                      onChange={(e) => setLengthM(parseFloat(e.target.value) || 0)}
                      className="w-full bg-stone-900 border border-stone-700 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                {/* Auto Calculated Preview */}
                <div className="pt-2 flex items-center justify-between text-xs text-amber-400 font-mono bg-stone-900/60 p-2 rounded border border-amber-900/30">
                  <span>
                    Kubikasi / Batang: <strong>{cbmPerPiece.toFixed(4)} m³</strong>
                  </span>
                  <span>
                    1 m³ ≈ <strong>{piecesPerCbm} Batang</strong>
                  </span>
                </div>
              </div>

              {/* Row 4: Stok Fisik & Batas Peringatan */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-stone-950/80 p-3 rounded-xl border border-stone-800">
                  <label className="block text-xs font-semibold text-stone-400 mb-1">
                    Stok Saat Ini (Batang)
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={stockPieces}
                    onChange={(e) => setStockPieces(parseInt(e.target.value, 10) || 0)}
                    className="w-full bg-stone-900 border border-stone-700 rounded-lg px-3 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-amber-500"
                  />
                  <span className="text-[10px] text-stone-400 mt-1 block">
                    Total kubikasi: <strong>{totalCbm.toFixed(4)} m³</strong>
                  </span>
                </div>

                <div className="bg-stone-950/80 p-3 rounded-xl border border-stone-800">
                  <label className="block text-xs font-semibold text-stone-400 mb-1">
                    Batas Peringatan Menipis (Batang)
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={minStockWarning}
                    onChange={(e) => setMinStockWarning(parseInt(e.target.value, 10) || 0)}
                    className="w-full bg-stone-900 border border-stone-700 rounded-lg px-3 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-amber-500"
                  />
                  <span className="text-[10px] text-stone-400 mt-1 block">
                    Peringatan muncul jika stok ≤ nilai ini
                  </span>
                </div>
              </div>

              {/* Row 5: Harga Modal & Jual (Sinkronisasi Dua Arah) */}
              <div className="p-3.5 bg-stone-950/80 rounded-xl border border-stone-800 space-y-2">
                <span className="text-xs font-bold text-amber-300 uppercase tracking-wider block">
                  Penetapan Harga & Margin (Sinkronisasi Batang / m³):
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] text-stone-400 mb-1">
                      Harga Beli Modal / Batang
                    </label>
                    <input
                      type="number"
                      step="1000"
                      min="0"
                      value={costPricePerPiece}
                      onChange={(e) => setCostPricePerPiece(parseFloat(e.target.value) || 0)}
                      className="w-full bg-stone-900 border border-stone-700 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-stone-400 mb-1">
                      Harga Jual / Batang (Rp)
                    </label>
                    <input
                      type="number"
                      step="1000"
                      min="0"
                      value={sellingPricePerPiece}
                      onChange={(e) => handlePricePerPieceChange(parseFloat(e.target.value) || 0)}
                      className="w-full bg-stone-900 border border-stone-700 rounded-lg px-2.5 py-1.5 text-xs font-bold text-emerald-400 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-stone-400 mb-1">
                      Harga Jual / Kubik m³ (Rp)
                    </label>
                    <input
                      type="number"
                      step="50000"
                      min="0"
                      value={sellingPricePerCbm}
                      onChange={(e) => handlePricePerCbmChange(parseFloat(e.target.value) || 0)}
                      className="w-full bg-stone-900 border border-stone-700 rounded-lg px-2.5 py-1.5 text-xs font-bold text-amber-400 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
              </div>

              {/* Row 6: Lokasi Gudang & Catatan */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-400 mb-1">
                    Lokasi Rak / Penumpukan
                  </label>
                  <input
                    type="text"
                    value={storageLocation}
                    onChange={(e) => setStorageLocation(e.target.value)}
                    placeholder="Contoh: Gudang A - Baris 2"
                    className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-400 mb-1">
                    Grade Kualitas
                  </label>
                  <input
                    type="text"
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    placeholder="Contoh: Grade Super Oven"
                    className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-400 mb-1">
                  Catatan Tambahan Kayu
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Karakteristik kayu, kelembapan, rekomendasi pemakaian..."
                  className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-stone-800 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded-xl text-xs font-semibold transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white rounded-xl text-xs font-bold shadow-lg shadow-amber-900/40 transition disabled:opacity-50"
                >
                  {submitting ? "Menyimpan..." : editingTimber ? "Perbarui Kayu" : "Simpan Kayu"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TimberStockTab;
