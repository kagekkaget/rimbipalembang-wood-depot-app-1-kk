"use client";

import React, { useState, useEffect } from "react";
import siteConfig from "@/config/siteConfig";
import { formatRupiah } from "@/lib/timber-calc";
import {
  ReceiptText,
  Search,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  DollarSign,
  Phone,
  Share2,
  Plus,
  RefreshCw,
  X,
  CreditCard,
  UserCheck,
} from "lucide-react";

interface Transaction {
  id: number;
  invoiceNo: string;
  customerName: string;
  customerPhone?: string | null;
  customerAddress?: string | null;
  totalAmount: string;
  amountPaid: string;
  remainingBalance: string;
  paymentMethod: string;
  paymentStatus: string;
  dueDate?: string | null;
  cashierName?: string | null;
  createdAt: string;
}

interface DebtTabProps {
  onPaymentSuccess?: () => void;
  openPrintModal?: (tx: any) => void;
}

export const DebtTab: React.FC<DebtTabProps> = ({ onPaymentSuccess, openPrintModal }) => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<"all" | "overdue" | "active">("all");

  // Payment Modal
  const [payingTx, setPayingTx] = useState<Transaction | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "transfer" | "qris">("transfer");
  const [paymentNotes, setPaymentNotes] = useState("");
  const [submittingPayment, setSubmittingPayment] = useState(false);
  const [paymentError, setPaymentError] = useState("");

  const fetchDebts = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/pos/transactions?limit=100");
      const data = await res.json();
      if (data.success) {
        // filter transactions that have remainingBalance > 0
        setTransactions(data.data);
      }
    } catch {
      console.error("Gagal mengambil data piutang");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDebts();
  }, []);

  const now = new Date();

  const debtTransactions = transactions.filter(
    (t) => parseFloat(t.remainingBalance) > 0 || t.paymentStatus === "tempo" || t.paymentStatus === "belum_lunas"
  );

  const filteredDebts = debtTransactions.filter((t) => {
    const q = search.toLowerCase();
    const matchSearch =
      t.invoiceNo.toLowerCase().includes(q) ||
      t.customerName.toLowerCase().includes(q) ||
      (t.customerPhone && t.customerPhone.includes(q));

    const isOverdue = t.dueDate ? new Date(t.dueDate) < now : false;

    if (filterType === "overdue") return matchSearch && isOverdue;
    if (filterType === "active") return matchSearch && !isOverdue;
    return matchSearch;
  });

  const totalOutstanding = debtTransactions.reduce(
    (acc, t) => acc + (parseFloat(t.remainingBalance) || 0),
    0
  );

  const overdueCount = debtTransactions.filter(
    (t) => t.dueDate && new Date(t.dueDate) < now && parseFloat(t.remainingBalance) > 0
  ).length;

  const handleOpenPay = (tx: Transaction) => {
    setPayingTx(tx);
    setPaymentAmount(parseFloat(tx.remainingBalance) || 0);
    setPaymentNotes("Pelunasan cicilan faktur depot");
    setPaymentError("");
  };

  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingTx) return;
    setPaymentError("");
    setSubmittingPayment(true);

    try {
      const res = await fetch("/api/debt/pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transactionId: payingTx.id,
          amount: paymentAmount,
          paymentMethod,
          notes: paymentNotes,
          receivedBy: "Kasir Rimbi",
        }),
      });

      const resData = await res.json();
      if (!res.ok) {
        setPaymentError(resData.error || "Gagal mencatat pembayaran");
        return;
      }

      setPayingTx(null);
      fetchDebts();
      if (onPaymentSuccess) onPaymentSuccess();
    } catch {
      setPaymentError("Terjadi kendala jaringan.");
    } finally {
      setSubmittingPayment(false);
    }
  };

  const handleSendWaReminder = (tx: Transaction) => {
    const phone = (tx.customerPhone || "").replace(/[^0-9]/g, "");
    const formattedPhone = phone.startsWith("0") ? `62${phone.slice(1)}` : phone;

    const dueText = tx.dueDate
      ? new Date(tx.dueDate).toLocaleDateString("id-ID", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      : "Segera";

    const message = `Halo Bapak/Ibu *${tx.customerName}*, salam hangat dari *${siteConfig.appName}*.
Kami menginfokan perihal faktur tagihan kayu:

No. Faktur: *${tx.invoiceNo}*
Total Tagihan: ${formatRupiah(tx.totalAmount)}
Sudah Dibayar: ${formatRupiah(tx.amountPaid)}
*Sisa Piutang: ${formatRupiah(tx.remainingBalance)}*
Jatuh Tempo: *${dueText}*

Pembayaran dapat ditransfer ke:
Bank: *${siteConfig.banking.bankName}*
Rekening: *${siteConfig.banking.accountNumber}*
a/n: *${siteConfig.banking.accountHolder}*

Mohon konfirmasi jika sudah melakukan pembayaran. Terima kasih atas kerja samanya!`;

    const encoded = encodeURIComponent(message);
    const targetUrl = formattedPhone
      ? `https://wa.me/${formattedPhone}?text=${encoded}`
      : `https://wa.me/?text=${encoded}`;

    window.open(targetUrl, "_blank");
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-stone-900 border border-stone-800 p-5 rounded-2xl shadow-lg">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-black text-white flex items-center gap-2">
              <ReceiptText className="w-5 h-5 text-amber-500" />
              <span>Manajemen Piutang & Tempo Proyek</span>
            </h2>
            <span className="px-2 py-0.5 rounded bg-red-500/20 text-red-300 text-xs font-bold border border-red-500/30">
              {debtTransactions.length} Faktur Tertagih
            </span>
          </div>
          <p className="text-xs text-stone-400 mt-1">
            Pantau pembayaran kredit, uang muka kontraktor, jatuh tempo, serta pencatatan cicilan pelunasan kayu.
          </p>
        </div>

        <button
          onClick={fetchDebts}
          disabled={loading}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 rounded-xl text-xs font-semibold transition"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          <span>Segarkan Data</span>
        </button>
      </div>

      {/* Summary Debt Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-stone-900 border border-stone-800 rounded-2xl p-5 shadow">
          <span className="text-xs font-bold text-stone-400 uppercase tracking-wider block mb-2">
            Total Sisa Piutang Berjalan
          </span>
          <span className="text-2xl font-black text-red-400 font-mono">
            {formatRupiah(totalOutstanding)}
          </span>
          <span className="text-[11px] text-stone-400 block mt-1">
            Dari {debtTransactions.length} transaksi belum selesai
          </span>
        </div>

        <div className="bg-stone-900 border border-stone-800 rounded-2xl p-5 shadow">
          <span className="text-xs font-bold text-stone-400 uppercase tracking-wider block mb-2">
            Lewat Jatuh Tempo (Overdue)
          </span>
          <span className={`text-2xl font-black font-mono ${overdueCount > 0 ? "text-red-500" : "text-emerald-400"}`}>
            {overdueCount} Faktur
          </span>
          <span className="text-[11px] text-stone-400 block mt-1">
            {overdueCount > 0 ? "Perlu segera ditagih ke pelanggan" : "Semua faktur masih dalam masa tempo"}
          </span>
        </div>

        <div className="bg-stone-900 border border-stone-800 rounded-2xl p-5 shadow">
          <span className="text-xs font-bold text-stone-400 uppercase tracking-wider block mb-2">
            Rekening Pembayaran Pelanggan
          </span>
          <span className="text-sm font-bold text-stone-200 block">
            {siteConfig.banking.bankName}
          </span>
          <span className="text-xs font-mono text-amber-400 font-bold block mt-0.5">
            {siteConfig.banking.accountNumber} ({siteConfig.banking.accountHolder})
          </span>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="bg-stone-900 border border-stone-800 p-4 rounded-2xl shadow space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-500">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari no faktur, nama pelanggan, atau nomor HP..."
              className="w-full bg-stone-950 border border-stone-700 rounded-xl pl-9 pr-3.5 py-2 text-xs text-white placeholder-stone-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setFilterType("all")}
              className={`px-3 py-2 rounded-xl text-xs font-semibold border transition ${
                filterType === "all"
                  ? "bg-amber-600 text-white border-amber-500"
                  : "bg-stone-950 text-stone-400 border-stone-700 hover:text-white"
              }`}
            >
              Semua Piutang
            </button>
            <button
              onClick={() => setFilterType("overdue")}
              className={`px-3 py-2 rounded-xl text-xs font-semibold border transition ${
                filterType === "overdue"
                  ? "bg-red-700 text-white border-red-500"
                  : "bg-stone-950 text-stone-400 border-stone-700 hover:text-white"
              }`}
            >
              Jatuh Tempo ({overdueCount})
            </button>
          </div>
        </div>
      </div>

      {/* Piutang Table */}
      <div className="bg-stone-900 border border-stone-800 rounded-2xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-stone-950/80 text-stone-400 border-b border-stone-800 uppercase font-semibold text-[10px]">
                <th className="py-3 px-4">No. Faktur</th>
                <th className="py-3 px-3">Pelanggan & Kontak</th>
                <th className="py-3 px-3 text-right">Total Tagihan</th>
                <th className="py-3 px-3 text-right">Sudah Dibayar</th>
                <th className="py-3 px-3 text-right">Sisa Piutang</th>
                <th className="py-3 px-3 text-center">Jatuh Tempo</th>
                <th className="py-3 px-4 text-center">Aksi Pelunasan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-800 text-stone-200">
              {filteredDebts.length > 0 ? (
                filteredDebts.map((tx) => {
                  const isOverdue = tx.dueDate ? new Date(tx.dueDate) < now : false;

                  return (
                    <tr key={tx.id} className="hover:bg-stone-800/50 transition">
                      <td className="py-3 px-4 font-mono font-bold text-amber-400">
                        {tx.invoiceNo}
                        <span className="text-[10px] text-stone-500 block font-sans">
                          {new Date(tx.createdAt).toLocaleDateString("id-ID")}
                        </span>
                      </td>

                      <td className="py-3 px-3 font-semibold">
                        <span className="text-white block">{tx.customerName}</span>
                        {tx.customerPhone ? (
                          <span className="text-[11px] text-emerald-400 block font-mono">
                            {tx.customerPhone}
                          </span>
                        ) : (
                          <span className="text-[10px] text-stone-500">Tanpa Kontak HP</span>
                        )}
                      </td>

                      <td className="py-3 px-3 text-right font-mono text-stone-300">
                        {formatRupiah(tx.totalAmount)}
                      </td>

                      <td className="py-3 px-3 text-right font-mono text-emerald-400">
                        {formatRupiah(tx.amountPaid)}
                      </td>

                      <td className="py-3 px-3 text-right font-mono font-bold text-red-400">
                        {formatRupiah(tx.remainingBalance)}
                      </td>

                      <td className="py-3 px-3 text-center">
                        {tx.dueDate ? (
                          <div
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[10px] font-bold ${
                              isOverdue
                                ? "bg-red-950/80 border-red-600 text-red-300 animate-pulse"
                                : "bg-stone-800 border-stone-700 text-stone-300"
                            }`}
                          >
                            <Calendar className="w-3 h-3" />
                            <span>{new Date(tx.dueDate).toLocaleDateString("id-ID")}</span>
                            {isOverdue && <span className="ml-0.5">(LEWAT)</span>}
                          </div>
                        ) : (
                          <span className="text-stone-500 text-[10px]">Tanpa Tempo</span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => handleOpenPay(tx)}
                            className="flex items-center gap-1 px-3 py-1.5 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white rounded-lg text-xs font-bold shadow transition active:scale-95"
                          >
                            <DollarSign className="w-3.5 h-3.5" />
                            <span>Catat Bayar</span>
                          </button>

                          <button
                            onClick={() => handleSendWaReminder(tx)}
                            title="Kirim Pengingat WhatsApp"
                            className="p-1.5 bg-emerald-800/60 hover:bg-emerald-700 text-emerald-200 border border-emerald-700 rounded-lg transition"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-stone-400">
                    <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-500 mb-2" />
                    <p className="font-bold text-white">Semua Piutang Aman / Lunas</p>
                    <p className="text-xs text-stone-500 mt-0.5">
                      Tidak ada piutang tempo yang sesuai dengan filter pencarian.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Bayar Cicilan Piutang */}
      {payingTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div
            className="bg-stone-900 border border-stone-700/80 rounded-2xl max-w-md w-full shadow-2xl overflow-hidden text-stone-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-gradient-to-r from-amber-800 to-stone-900 px-5 py-4 flex items-center justify-between border-b border-stone-800">
              <div>
                <h3 className="text-base font-bold text-white leading-tight">
                  Pembayaran Cicilan Piutang
                </h3>
                <p className="text-xs text-amber-200 font-mono">Faktur: {payingTx.invoiceNo}</p>
              </div>
              <button
                onClick={() => setPayingTx(null)}
                className="w-8 h-8 rounded-lg bg-stone-800 hover:bg-stone-700 flex items-center justify-center text-stone-400 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitPayment} className="p-5 space-y-4">
              {paymentError && (
                <div className="p-3 bg-red-950 border border-red-800 rounded-xl text-xs text-red-300">
                  {paymentError}
                </div>
              )}

              <div className="bg-stone-950 p-3 rounded-xl border border-stone-800 space-y-1 text-xs">
                <div className="flex justify-between text-stone-400">
                  <span>Pelanggan:</span>
                  <span className="font-bold text-white">{payingTx.customerName}</span>
                </div>
                <div className="flex justify-between text-stone-400">
                  <span>Total Tagihan Awal:</span>
                  <span className="font-mono">{formatRupiah(payingTx.totalAmount)}</span>
                </div>
                <div className="flex justify-between text-stone-400">
                  <span>Telah Dibayar Sebelumnya:</span>
                  <span className="font-mono text-emerald-400">{formatRupiah(payingTx.amountPaid)}</span>
                </div>
                <div className="flex justify-between text-red-400 font-bold border-t border-stone-800 pt-1">
                  <span>Sisa Piutang Saat Ini:</span>
                  <span className="font-mono">{formatRupiah(payingTx.remainingBalance)}</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1">
                  Nominal Pembayaran Sekarang (Rp)
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  max={parseFloat(payingTx.remainingBalance)}
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(parseFloat(e.target.value) || 0)}
                  className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3 py-2 text-sm font-mono font-bold text-white focus:outline-none focus:border-amber-500"
                />
                <div className="flex gap-2 mt-1.5">
                  <button
                    type="button"
                    onClick={() => setPaymentAmount(parseFloat(payingTx.remainingBalance))}
                    className="text-[10px] text-amber-400 hover:underline font-semibold"
                  >
                    Bayar Lunas Penuh
                  </button>
                  <span className="text-stone-600">•</span>
                  <button
                    type="button"
                    onClick={() => setPaymentAmount(Math.round(parseFloat(payingTx.remainingBalance) / 2))}
                    className="text-[10px] text-stone-400 hover:underline"
                  >
                    Bayar 50%
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1">
                  Metode Penyetoran
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as any)}
                  className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="cash">Tunai (Kasir)</option>
                  <option value="transfer">Transfer Rekening BCA</option>
                  <option value="qris">QRIS Depot Rimbi</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1">
                  Keterangan Pembayaran
                </label>
                <input
                  type="text"
                  value={paymentNotes}
                  onChange={(e) => setPaymentNotes(e.target.value)}
                  placeholder="Contoh: Cicilan tahap 2 via transfer BCA"
                  className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPayingTx(null)}
                  className="px-4 py-2 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded-xl text-xs font-semibold transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submittingPayment}
                  className="px-5 py-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white rounded-xl text-xs font-bold shadow-lg shadow-amber-900/40 transition disabled:opacity-50"
                >
                  {submittingPayment ? "Menyimpan..." : "Konfirmasi Pembayaran"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DebtTab;
