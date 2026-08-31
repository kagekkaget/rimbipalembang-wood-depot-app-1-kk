"use client";

import React, { useState } from "react";
import siteConfig from "@/config/siteConfig";
import { formatRupiah, formatNumber } from "@/lib/timber-calc";
import { Timber } from "./TimberStockTab";
import {
  ShoppingCart,
  Search,
  Plus,
  Minus,
  Trash2,
  Receipt,
  User,
  CreditCard,
  Banknote,
  QrCode,
  Clock,
  Truck,
  CheckCircle,
  AlertCircle,
  FileText,
  Calculator,
  History,
  RotateCcw,
  Sparkles,
} from "lucide-react";

export interface CartItem {
  timber: Timber;
  unitType: "batang" | "m3";
  quantityPieces: number;
  quantityCbm: number;
  unitPrice: number;
  subtotal: number;
}

interface PosTabProps {
  timbers: Timber[];
  onTransactionSuccess: (txData: any) => void;
  openPrintModal: (txData: any) => void;
  cashierUser: { name: string; username: string } | null;
}

export const PosTab: React.FC<PosTabProps> = ({
  timbers,
  onTransactionSuccess,
  openPrintModal,
  cashierUser,
}) => {
  // Catalog filter
  const [searchCatalog, setSearchCatalog] = useState("");
  const [catalogCategory, setCatalogCategory] = useState("");

  // Cart state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState("Pelanggan Umum");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [customerType, setCustomerType] = useState("Umum");

  // Payment adjustments
  const [discount, setDiscount] = useState<number>(0);
  const [shippingCost, setShippingCost] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "transfer" | "qris" | "tempo">("cash");
  const [amountPaid, setAmountPaid] = useState<number>(0);
  const [cashGiven, setCashGiven] = useState<number>(0);
  const [dueDate, setDueDate] = useState<string>("");
  const [cashierName, setCashierName] = useState(cashierUser?.name || "Kasir Rimbi");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Recent transactions view toggle
  const [showHistory, setShowHistory] = useState(false);
  const [recentTransactions, setRecentTransactions] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Filter Catalog
  const filteredTimbers = timbers.filter((t) => {
    const q = searchCatalog.toLowerCase();
    const matchSearch =
      t.name.toLowerCase().includes(q) ||
      t.sku.toLowerCase().includes(q) ||
      t.woodType.toLowerCase().includes(q);
    const matchCat = !catalogCategory || t.category === catalogCategory;
    return matchSearch && matchCat;
  });

  // Calculate Cart Subtotals
  const cartSubtotal = cart.reduce((acc, it) => acc + it.subtotal, 0);
  const totalAmount = Math.max(0, cartSubtotal - discount + shippingCost);
  const totalVolumeCbm = cart.reduce((acc, it) => acc + it.quantityCbm, 0);
  const totalPieces = cart.reduce((acc, it) => acc + it.quantityPieces, 0);

  // Sisa Piutang / Kembalian
  const changeCash = Math.max(0, cashGiven - totalAmount);
  const remainingDebt = paymentMethod === "tempo" ? Math.max(0, totalAmount - amountPaid) : 0;

  // Add Item to Cart
  const handleAddToCart = (timber: Timber) => {
    const existingIndex = cart.findIndex((i) => i.timber.id === timber.id);
    const cbmPerPiece = parseFloat(timber.cbmPerPiece) || 0;
    const pricePerPiece = parseFloat(timber.sellingPricePerPiece) || 0;

    if (existingIndex > -1) {
      const updated = [...cart];
      const current = updated[existingIndex];
      const newQty = current.quantityPieces + 1;
      current.quantityPieces = newQty;
      current.quantityCbm = Number((newQty * cbmPerPiece).toFixed(4));
      current.subtotal = current.unitType === "batang" ? newQty * current.unitPrice : Math.round(current.quantityCbm * parseFloat(timber.sellingPricePerCbm));
      setCart(updated);
    } else {
      setCart([
        ...cart,
        {
          timber,
          unitType: "batang",
          quantityPieces: 1,
          quantityCbm: Number(cbmPerPiece.toFixed(4)),
          unitPrice: pricePerPiece,
          subtotal: pricePerPiece,
        },
      ]);
    }
  };

  // Update Cart Quantity by Pieces
  const handleUpdatePieces = (index: number, newPieces: number) => {
    if (newPieces <= 0) {
      handleRemoveItem(index);
      return;
    }
    const updated = [...cart];
    const item = updated[index];
    const cbmPerPiece = parseFloat(item.timber.cbmPerPiece) || 0;

    item.quantityPieces = newPieces;
    item.quantityCbm = Number((newPieces * cbmPerPiece).toFixed(4));
    if (item.unitType === "batang") {
      item.subtotal = newPieces * item.unitPrice;
    } else {
      const pricePerCbm = parseFloat(item.timber.sellingPricePerCbm) || 0;
      item.subtotal = Math.round(item.quantityCbm * pricePerCbm);
    }
    setCart(updated);
  };

  // Toggle unit mode (Batang vs m³)
  const handleToggleUnit = (index: number) => {
    const updated = [...cart];
    const item = updated[index];
    const cbmPerPiece = parseFloat(item.timber.cbmPerPiece) || 0;

    if (item.unitType === "batang") {
      // switch to m3
      item.unitType = "m3";
      const pricePerCbm = parseFloat(item.timber.sellingPricePerCbm) || 0;
      item.unitPrice = pricePerCbm;
      item.subtotal = Math.round(item.quantityCbm * pricePerCbm);
    } else {
      // switch to batang
      item.unitType = "batang";
      const pricePerPiece = parseFloat(item.timber.sellingPricePerPiece) || 0;
      item.unitPrice = pricePerPiece;
      item.subtotal = item.quantityPieces * pricePerPiece;
    }
    setCart(updated);
  };

  // Remove Item
  const handleRemoveItem = (index: number) => {
    setCart(cart.filter((_, idx) => idx !== index));
  };

  // Reset Form
  const handleResetCart = () => {
    if (cart.length > 0 && !confirm("Kosongkan keranjang belanja kasir?")) return;
    setCart([]);
    setDiscount(0);
    setShippingCost(0);
    setAmountPaid(0);
    setCashGiven(0);
    setNotes("");
    setDueDate("");
  };

  // Fetch recent transactions
  const handleLoadHistory = async () => {
    setShowHistory(true);
    setLoadingHistory(true);
    try {
      const res = await fetch("/api/pos/transactions?limit=20");
      const data = await res.json();
      if (data.success) {
        setRecentTransactions(data.data);
      }
    } catch {
      console.error("Gagal load riwayat transaksi");
    } finally {
      setLoadingHistory(false);
    }
  };

  // Submit Transaction
  const handleSubmitTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (cart.length === 0) {
      setErrorMessage("Keranjang belanja masih kosong.");
      return;
    }

    if (!customerName.trim()) {
      setErrorMessage("Nama pelanggan wajib diisi.");
      return;
    }

    if (paymentMethod === "tempo" && !dueDate) {
      setErrorMessage("Harap tentukan tanggal jatuh tempo untuk pembayaran tempo.");
      return;
    }

    setSubmitting(true);
    try {
      let finalPaid = totalAmount;
      if (paymentMethod === "cash") {
        finalPaid = totalAmount;
      } else if (paymentMethod === "tempo") {
        finalPaid = amountPaid;
      }

      const payload = {
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerAddress: customerAddress.trim(),
        customerType,
        items: cart.map((i) => ({
          timberId: i.timber.id,
          timberName: i.timber.name,
          woodType: i.timber.woodType,
          dimensions: `${i.timber.thicknessCm} × ${i.timber.widthCm} × ${i.timber.lengthM}m`,
          unitType: i.unitType,
          quantityPieces: i.quantityPieces,
          quantityCbm: i.quantityCbm,
          unitPrice: i.unitPrice,
          subtotal: i.subtotal,
        })),
        subtotal: cartSubtotal,
        discount,
        shippingCost,
        tax: 0,
        totalAmount,
        paymentMethod,
        paymentStatus: paymentMethod === "tempo" ? "tempo" : "lunas",
        amountPaid: finalPaid,
        remainingBalance: paymentMethod === "tempo" ? Math.max(0, totalAmount - finalPaid) : 0,
        dueDate: paymentMethod === "tempo" ? dueDate : null,
        cashierName: cashierName || "Kasir Rimbi",
        notes: notes.trim(),
      };

      const res = await fetch("/api/pos/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const resData = await res.json();
      if (!res.ok) {
        setErrorMessage(resData.error || "Gagal memproses transaksi kasir.");
        return;
      }

      // Success
      onTransactionSuccess(resData.data);
      openPrintModal(resData.data);

      // Clear cart
      setCart([]);
      setDiscount(0);
      setShippingCost(0);
      setCashGiven(0);
      setAmountPaid(0);
      setNotes("");
      setDueDate("");
    } catch (err) {
      setErrorMessage("Terjadi kendala jaringan saat menyimpan transaksi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Banner POS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-stone-900 border border-stone-800 p-4 sm:p-5 rounded-2xl shadow-lg">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-amber-500" />
            <span>Kasir POS Depot RimbiPalembang</span>
          </h2>
          <p className="text-xs text-stone-400 mt-0.5">
            Kalkulator otomatis harga batang & kubikasi ($m^3$), nota thermal/A4, serta pencatatan piutang tempo.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (showHistory) setShowHistory(false);
              else handleLoadHistory();
            }}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition ${
              showHistory
                ? "bg-amber-600 text-white border-amber-500"
                : "bg-stone-800 text-stone-300 border-stone-700 hover:text-white"
            }`}
          >
            <History className="w-4 h-4" />
            <span>{showHistory ? "Kembali ke Kasir" : "Riwayat Transaksi"}</span>
          </button>
        </div>
      </div>

      {showHistory ? (
        /* Riwayat Faktur Kasir */
        <div className="bg-stone-900 border border-stone-800 rounded-2xl p-5 shadow-lg space-y-4">
          <div className="flex items-center justify-between border-b border-stone-800 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <History className="w-4 h-4 text-amber-400" />
              <span>Daftar Riwayat Faktur Penjualan Depot</span>
            </h3>
            <button
              onClick={handleLoadHistory}
              className="text-xs text-amber-400 hover:underline font-semibold"
            >
              Segarkan
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-stone-950 text-stone-400 border-b border-stone-800 font-semibold uppercase text-[10px]">
                  <th className="py-2.5 px-3">No. Faktur</th>
                  <th className="py-2.5 px-3">Pelanggan</th>
                  <th className="py-2.5 px-3">Waktu</th>
                  <th className="py-2.5 px-3 text-right">Total Transaksi</th>
                  <th className="py-2.5 px-3 text-center">Metode</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                  <th className="py-2.5 px-3 text-center">Cetak Struk</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-800 text-stone-200">
                {recentTransactions.length > 0 ? (
                  recentTransactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-stone-800/50 transition">
                      <td className="py-2.5 px-3 font-mono font-bold text-amber-400">
                        {tx.invoiceNo}
                      </td>
                      <td className="py-2.5 px-3 font-medium">
                        {tx.customerName}
                        {tx.customerPhone && (
                          <span className="text-[10px] text-stone-500 block">{tx.customerPhone}</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-stone-400">
                        {new Date(tx.createdAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-white">
                        {formatRupiah(tx.totalAmount)}
                      </td>
                      <td className="py-2.5 px-3 text-center uppercase font-mono text-[10px]">
                        {tx.paymentMethod}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            tx.paymentStatus === "lunas"
                              ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                              : "bg-red-500/20 text-red-400 border border-red-500/30"
                          }`}
                        >
                          {tx.paymentStatus}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <button
                          onClick={() => openPrintModal(tx)}
                          className="px-2.5 py-1 bg-stone-800 hover:bg-amber-600 text-stone-200 hover:text-white rounded-lg text-[11px] font-semibold transition inline-flex items-center gap-1"
                        >
                          <Receipt className="w-3 h-3" />
                          <span>Struk</span>
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-stone-500">
                      Belum ada riwayat transaksi
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Main Cashier POS Two-Column Grid */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Kolom Kiri (7 Cols): Katalog Stok Kayu */}
          <div className="lg:col-span-7 space-y-4">
            {/* Search & Filter Catalog */}
            <div className="bg-stone-900 border border-stone-800 p-4 rounded-2xl shadow space-y-3">
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-500">
                    <Search className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={searchCatalog}
                    onChange={(e) => setSearchCatalog(e.target.value)}
                    placeholder="Ketik nama kayu, balok, ulin, dolken..."
                    className="w-full bg-stone-950 border border-stone-700 rounded-xl pl-9 pr-3.5 py-2 text-xs text-white placeholder-stone-500 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <select
                  value={catalogCategory}
                  onChange={(e) => setCatalogCategory(e.target.value)}
                  className="bg-stone-950 border border-stone-700 rounded-xl px-3 py-2 text-xs text-stone-300 focus:outline-none focus:border-amber-500"
                >
                  <option value="">Semua Kategori</option>
                  {siteConfig.categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Timber Catalog Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[680px] overflow-y-auto pr-1">
              {filteredTimbers.map((timber) => {
                const isOutOfStock = timber.stockPieces <= 0;
                const cbm = parseFloat(timber.cbmPerPiece) || 0;
                const pricePerPiece = parseFloat(timber.sellingPricePerPiece) || 0;
                const pricePerCbm = parseFloat(timber.sellingPricePerCbm) || 0;

                return (
                  <div
                    key={timber.id}
                    onClick={() => !isOutOfStock && handleAddToCart(timber)}
                    className={`p-3.5 rounded-2xl border transition-all duration-200 flex flex-col justify-between cursor-pointer group ${
                      isOutOfStock
                        ? "bg-stone-900/50 border-stone-800 opacity-60 cursor-not-allowed"
                        : "bg-stone-900 border-stone-800 hover:border-amber-500 hover:bg-stone-850 hover:shadow-lg hover:shadow-amber-950/20"
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-1 mb-1">
                        <span className="text-xs font-bold text-white group-hover:text-amber-400 transition leading-snug">
                          {timber.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] text-stone-400 mb-2">
                        <span className="text-amber-300 font-medium">{timber.woodType}</span>
                        <span>•</span>
                        <span>{timber.category}</span>
                      </div>

                      {/* Dimension Badge */}
                      <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-stone-950 text-stone-300 text-[10px] font-mono border border-stone-800 mb-3">
                        <span>{timber.thicknessCm}×{timber.widthCm} cm</span>
                        <span>•</span>
                        <span>{timber.lengthM}m ({cbm.toFixed(4)} m³)</span>
                      </div>
                    </div>

                    <div className="border-t border-stone-800/80 pt-2 flex items-center justify-between">
                      <div>
                        <span className="text-sm font-black text-amber-400 font-mono block">
                          {formatRupiah(pricePerPiece)}
                        </span>
                        <span className="text-[9px] text-stone-400 font-mono">
                          {formatRupiah(pricePerCbm)} / m³
                        </span>
                      </div>

                      <div className="text-right">
                        <span
                          className={`text-[11px] font-bold font-mono px-2 py-0.5 rounded ${
                            timber.stockPieces <= timber.minStockWarning
                              ? "bg-red-950 text-red-400 border border-red-800"
                              : "bg-stone-800 text-stone-300"
                          }`}
                        >
                          {timber.stockPieces} btg
                        </span>
                        <span className="text-[9px] text-stone-400 block mt-0.5">
                          + Tambah
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Kolom Kanan (5 Cols): Keranjang Kasir & Pembayaran */}
          <div className="lg:col-span-5 bg-stone-900 border border-stone-800 rounded-2xl p-5 shadow-xl flex flex-col justify-between">
            <form onSubmit={handleSubmitTransaction} className="space-y-4">
              {/* Header Keranjang */}
              <div className="flex items-center justify-between border-b border-stone-800 pb-3">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="w-4 h-4 text-amber-400" />
                  <h3 className="text-sm font-bold text-white">Keranjang Belanja POS</h3>
                  <span className="px-2 py-0.5 bg-amber-600/30 text-amber-300 text-xs font-bold rounded-full border border-amber-500/30">
                    {cart.length} Item
                  </span>
                </div>
                {cart.length > 0 && (
                  <button
                    type="button"
                    onClick={handleResetCart}
                    className="text-[11px] text-stone-400 hover:text-red-400 transition"
                  >
                    Kosongkan
                  </button>
                )}
              </div>

              {errorMessage && (
                <div className="p-3 bg-red-950/80 border border-red-800 rounded-xl text-xs text-red-300 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Data Pelanggan */}
              <div className="bg-stone-950/80 p-3 rounded-xl border border-stone-800 space-y-2">
                <span className="text-xs font-bold text-stone-300 block">
                  Identitas Pelanggan:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nama Pelanggan / CV / Toko"
                    className="w-full bg-stone-900 border border-stone-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                  <input
                    type="text"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="Nomor HP / WhatsApp"
                    className="w-full bg-stone-900 border border-stone-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div className="flex gap-2">
                  <select
                    value={customerType}
                    onChange={(e) => setCustomerType(e.target.value)}
                    className="bg-stone-900 border border-stone-700 rounded-lg px-2.5 py-1.5 text-xs text-stone-300"
                  >
                    <option value="Umum">Umum / Eceran</option>
                    <option value="Kontraktor">Kontraktor Proyek</option>
                    <option value="Toko Bangunan">Toko Bangunan</option>
                    <option value="Mebel">Pengrajin Mebel</option>
                  </select>
                  <input
                    type="text"
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                    placeholder="Alamat Pengiriman (Opsional)"
                    className="flex-1 bg-stone-900 border border-stone-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Daftar Barang Belanjaan (Cart Items) */}
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {cart.length > 0 ? (
                  cart.map((item, idx) => (
                    <div
                      key={idx}
                      className="bg-stone-950 p-2.5 rounded-xl border border-stone-800 text-xs space-y-2"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-bold text-white">{item.timber.name}</p>
                          <span className="text-[10px] text-stone-400 font-mono">
                            {item.timber.thicknessCm}×{item.timber.widthCm}cm × {item.timber.lengthM}m
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(idx)}
                          className="text-stone-500 hover:text-red-400 p-0.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Qty & Unit Toggle */}
                      <div className="flex items-center justify-between gap-2 border-t border-stone-800/80 pt-2">
                        {/* Qty Controls */}
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleUpdatePieces(idx, item.quantityPieces - 1)}
                            className="w-6 h-6 rounded bg-stone-800 text-stone-300 hover:bg-stone-700 flex items-center justify-center font-bold"
                          >
                            -
                          </button>
                          <input
                            type="number"
                            min="1"
                            value={item.quantityPieces}
                            onChange={(e) =>
                              handleUpdatePieces(idx, parseInt(e.target.value, 10) || 1)
                            }
                            className="w-12 text-center bg-stone-900 border border-stone-700 rounded py-0.5 font-mono text-xs font-bold text-white"
                          />
                          <button
                            type="button"
                            onClick={() => handleUpdatePieces(idx, item.quantityPieces + 1)}
                            className="w-6 h-6 rounded bg-stone-800 text-stone-300 hover:bg-stone-700 flex items-center justify-center font-bold"
                          >
                            +
                          </button>
                          <span className="text-[10px] text-stone-400">btg</span>
                        </div>

                        {/* Mode Satuan: Batang atau m³ */}
                        <button
                          type="button"
                          onClick={() => handleToggleUnit(idx)}
                          title="Klik untuk ubah kalkulasi satuan (Batang / m³)"
                          className={`px-2 py-0.5 rounded text-[10px] font-bold border transition ${
                            item.unitType === "m3"
                              ? "bg-amber-900/60 text-amber-300 border-amber-700"
                              : "bg-stone-800 text-stone-300 border-stone-700"
                          }`}
                        >
                          {item.unitType === "m3" ? "Per m³" : "Per Batang"}
                        </button>

                        {/* Subtotal Item */}
                        <div className="text-right">
                          <span className="font-bold text-amber-400 font-mono text-xs block">
                            {formatRupiah(item.subtotal)}
                          </span>
                          <span className="text-[9px] text-stone-500 font-mono">
                            {item.quantityCbm.toFixed(4)} m³
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-8 text-center text-stone-500 border border-dashed border-stone-800 rounded-xl">
                    <p className="text-xs">Pilih kayu di sebelah kiri untuk dimasukkan ke nota</p>
                  </div>
                )}
              </div>

              {/* Rincian Biaya & Diskon */}
              <div className="bg-stone-950/80 p-3 rounded-xl border border-stone-800 space-y-2 text-xs">
                <div className="flex justify-between text-stone-400">
                  <span>Subtotal ({totalPieces} btg / {totalVolumeCbm.toFixed(4)} m³):</span>
                  <span className="font-mono text-white font-bold">{formatRupiah(cartSubtotal)}</span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1 border-t border-stone-800">
                  <div>
                    <label className="block text-[10px] text-stone-400 mb-0.5">Diskon (Rp)</label>
                    <input
                      type="number"
                      min="0"
                      value={discount}
                      onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                      className="w-full bg-stone-900 border border-stone-700 rounded px-2 py-1 text-xs font-mono text-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-stone-400 mb-0.5">Ongkos Truk / Armada (Rp)</label>
                    <input
                      type="number"
                      min="0"
                      value={shippingCost}
                      onChange={(e) => setShippingCost(parseFloat(e.target.value) || 0)}
                      className="w-full bg-stone-900 border border-stone-700 rounded px-2 py-1 text-xs font-mono text-white"
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-stone-800 flex justify-between items-baseline">
                  <span className="text-sm font-bold text-white">TOTAL AKHIR:</span>
                  <span className="text-xl font-black text-amber-400 font-mono">
                    {formatRupiah(totalAmount)}
                  </span>
                </div>
              </div>

              {/* Metode Pembayaran & Catat Piutang/Tempo */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-stone-300">
                  Metode Pembayaran:
                </label>
                <div className="grid grid-cols-4 gap-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("cash")}
                    className={`py-2 px-1 rounded-xl font-bold flex flex-col items-center gap-1 border transition ${
                      paymentMethod === "cash"
                        ? "bg-amber-600 text-white border-amber-500 shadow"
                        : "bg-stone-950 text-stone-300 border-stone-800 hover:bg-stone-800"
                    }`}
                  >
                    <Banknote className="w-4 h-4" />
                    <span>Tunai</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("transfer")}
                    className={`py-2 px-1 rounded-xl font-bold flex flex-col items-center gap-1 border transition ${
                      paymentMethod === "transfer"
                        ? "bg-amber-600 text-white border-amber-500 shadow"
                        : "bg-stone-950 text-stone-300 border-stone-800 hover:bg-stone-800"
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Transfer</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("qris")}
                    className={`py-2 px-1 rounded-xl font-bold flex flex-col items-center gap-1 border transition ${
                      paymentMethod === "qris"
                        ? "bg-amber-600 text-white border-amber-500 shadow"
                        : "bg-stone-950 text-stone-300 border-stone-800 hover:bg-stone-800"
                    }`}
                  >
                    <QrCode className="w-4 h-4" />
                    <span>QRIS</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod("tempo");
                      if (amountPaid === 0) setAmountPaid(Math.round(totalAmount * 0.3)); // DP 30% default
                      if (!dueDate) {
                        const d = new Date();
                        d.setDate(d.getDate() + 14);
                        setDueDate(d.toISOString().slice(0, 10));
                      }
                    }}
                    className={`py-2 px-1 rounded-xl font-bold flex flex-col items-center gap-1 border transition ${
                      paymentMethod === "tempo"
                        ? "bg-red-700 text-white border-red-500 shadow"
                        : "bg-stone-950 text-stone-300 border-stone-800 hover:bg-stone-800"
                    }`}
                  >
                    <Clock className="w-4 h-4" />
                    <span>Tempo</span>
                  </button>
                </div>

                {/* Sub-Panel Tunai: Uang Diterima & Kembalian */}
                {paymentMethod === "cash" && (
                  <div className="bg-stone-950 p-2.5 rounded-xl border border-stone-800 text-xs space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-stone-400">Uang Diterima:</span>
                      <input
                        type="number"
                        min="0"
                        value={cashGiven || ""}
                        onChange={(e) => setCashGiven(parseFloat(e.target.value) || 0)}
                        placeholder={`Rp ${totalAmount.toLocaleString("id-ID")}`}
                        className="bg-stone-900 border border-stone-700 rounded px-2 py-1 text-xs font-mono text-white text-right w-36"
                      />
                    </div>
                    {cashGiven >= totalAmount && (
                      <div className="flex items-center justify-between text-emerald-400 font-bold border-t border-stone-800 pt-1">
                        <span>Kembalian:</span>
                        <span className="font-mono">{formatRupiah(changeCash)}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Sub-Panel Tempo / Piutang */}
                {paymentMethod === "tempo" && (
                  <div className="bg-red-950/40 p-3 rounded-xl border border-red-900/60 text-xs space-y-2">
                    <div className="flex justify-between items-center text-red-300 font-bold">
                      <span>Pencatatan Piutang / Tempo:</span>
                      <span className="text-[10px] bg-red-900/60 px-2 py-0.5 rounded">
                        Kredit Proyek
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] text-stone-400 mb-0.5">
                          Uang Muka / DP Dibayar (Rp)
                        </label>
                        <input
                          type="number"
                          min="0"
                          max={totalAmount}
                          value={amountPaid}
                          onChange={(e) => setAmountPaid(parseFloat(e.target.value) || 0)}
                          className="w-full bg-stone-900 border border-stone-700 rounded px-2 py-1 text-xs font-mono text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-stone-400 mb-0.5">
                          Jatuh Tempo Pembayaran
                        </label>
                        <input
                          type="date"
                          required
                          value={dueDate}
                          onChange={(e) => setDueDate(e.target.value)}
                          className="w-full bg-stone-900 border border-stone-700 rounded px-2 py-1 text-xs text-white"
                        />
                      </div>
                    </div>

                    <div className="flex justify-between text-red-400 font-bold pt-1 border-t border-red-900/40">
                      <span>Sisa Piutang Berjalan:</span>
                      <span className="font-mono text-sm">{formatRupiah(remainingDebt)}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Catatan Nota */}
              <div>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Catatan faktur / keterangan kirim armada..."
                  className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3 py-1.5 text-xs text-stone-300 placeholder-stone-600 focus:outline-none"
                />
              </div>

              {/* Tombol Simpan & Cetak Struk */}
              <button
                type="submit"
                disabled={submitting || cart.length === 0}
                className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white rounded-xl text-xs font-black shadow-lg shadow-amber-900/40 transition disabled:opacity-50 active:scale-95"
              >
                <Receipt className="w-4 h-4" />
                <span>{submitting ? "Memproses Transaksi..." : "Simpan & Cetak Nota Digital"}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PosTab;
