"use client";

import React, { useState, useEffect } from "react";
import QRCode from "qrcode";
import siteConfig from "@/config/siteConfig";
import { formatRupiah } from "@/lib/timber-calc";
import {
  Printer,
  X,
  Share2,
  CheckCircle,
  FileText,
  Receipt,
  Truck,
  Building,
  Phone,
} from "lucide-react";

interface TransactionItem {
  id?: number;
  timberName: string;
  woodType: string;
  dimensions: string;
  unitType: string;
  quantityPieces: number;
  quantityCbm: string;
  unitPrice: string;
  subtotal: string;
}

interface TransactionData {
  id: number;
  invoiceNo: string;
  customerName: string;
  customerPhone?: string | null;
  customerAddress?: string | null;
  subtotal: string;
  discount: string;
  shippingCost: string;
  tax: string;
  totalAmount: string;
  paymentMethod: string;
  paymentStatus: string;
  amountPaid: string;
  remainingBalance: string;
  dueDate?: string | null;
  cashierName?: string | null;
  notes?: string | null;
  createdAt: string;
  items: TransactionItem[];
}

interface InvoicePrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: TransactionData | null;
}

export const InvoicePrintModal: React.FC<InvoicePrintModalProps> = ({
  isOpen,
  onClose,
  transaction,
}) => {
  const [printMode, setPrintMode] = useState<"thermal" | "a4">("thermal");
  const [qrCodeUrl, setQrCodeUrl] = useState<string>("");

  useEffect(() => {
    if (transaction?.invoiceNo) {
      QRCode.toDataURL(
        `RIMBI-PALEMBANG-INVOICE:${transaction.invoiceNo}:TOTAL:${transaction.totalAmount}`,
        { width: 160, margin: 1 }
      )
        .then((url) => setQrCodeUrl(url))
        .catch(console.error);
    }
  }, [transaction]);

  if (!isOpen || !transaction) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleShareWhatsApp = () => {
    const phone = (transaction.customerPhone || "").replace(/[^0-9]/g, "");
    const formattedPhone = phone.startsWith("0") ? `62${phone.slice(1)}` : phone;

    const itemsSummary = transaction.items
      .map(
        (it, idx) =>
          `${idx + 1}. ${it.timberName} (${it.quantityPieces} btg / ${parseFloat(it.quantityCbm).toFixed(3)} m³) = ${formatRupiah(it.subtotal)}`
      )
      .join("\n");

    const message = `*NOTA PEMBELIAN KAYU — ${siteConfig.appName.toUpperCase()}*
No. Faktur: ${transaction.invoiceNo}
Pelanggan: ${transaction.customerName}
Tanggal: ${new Date(transaction.createdAt).toLocaleDateString("id-ID")}

*Daftar Kayu:*
${itemsSummary}

-------------------------
Subtotal: ${formatRupiah(transaction.subtotal)}
Diskon: ${formatRupiah(transaction.discount)}
Ongkos Kirim: ${formatRupiah(transaction.shippingCost)}
*TOTAL TAGIHAN: ${formatRupiah(transaction.totalAmount)}*
Dibayar: ${formatRupiah(transaction.amountPaid)}
Sisa Piutang: ${formatRupiah(transaction.remainingBalance)}
Status: ${transaction.paymentStatus.toUpperCase()}

Depot: ${siteConfig.address.full}
Telp: ${siteConfig.contact.phone}
Terima kasih atas kepercayaannya!`;

    const encoded = encodeURIComponent(message);
    const targetUrl = formattedPhone
      ? `https://wa.me/${formattedPhone}?text=${encoded}`
      : `https://wa.me/?text=${encoded}`;

    window.open(targetUrl, "_blank");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-sm print:p-0 print:bg-white animate-fadeIn">
      <div
        className="bg-stone-900 border border-stone-700/80 rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden text-stone-200 flex flex-col max-h-[95vh] print:border-0 print:shadow-none print:max-w-none print:w-full print:max-h-none print:bg-white print:text-black"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Controls Header (Hidden on Print) */}
        <div className="bg-stone-950 px-5 py-3.5 flex items-center justify-between border-b border-stone-800 print:hidden">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-stone-400">Format Cetak:</span>
            <button
              onClick={() => setPrintMode("thermal")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                printMode === "thermal"
                  ? "bg-amber-600 text-white"
                  : "bg-stone-800 text-stone-400 hover:text-white"
              }`}
            >
              <Receipt className="w-3.5 h-3.5" />
              <span>Struk Thermal (Kasir)</span>
            </button>
            <button
              onClick={() => setPrintMode("a4")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                printMode === "a4"
                  ? "bg-amber-600 text-white"
                  : "bg-stone-800 text-stone-400 hover:text-white"
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Faktur / Surat Jalan (A4)</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleShareWhatsApp}
              title="Kirim Struk via WhatsApp"
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-600 text-white rounded-lg text-xs font-bold transition"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">WhatsApp</span>
            </button>

            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-xs font-bold transition"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 bg-stone-800 hover:bg-stone-700 rounded-lg text-stone-400 hover:text-white transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Area */}
        <div className="p-4 sm:p-6 overflow-y-auto print:p-0">
          {printMode === "thermal" ? (
            /* Format Struk Kasir Thermal (58/80mm) */
            <div className="max-w-xs mx-auto bg-white text-stone-900 font-mono text-xs p-4 rounded-xl shadow-xl print:shadow-none print:p-0 print:max-w-none print:w-[80mm] print:mx-0">
              {/* Header Struk */}
              <div className="text-center border-b border-dashed border-stone-400 pb-3 mb-3">
                <h2 className="text-base font-black uppercase tracking-wider">
                  {siteConfig.appName}
                </h2>
                <p className="text-[10px] text-stone-600 font-sans">
                  {siteConfig.address.full}
                </p>
                <p className="text-[10px] text-stone-600 font-sans">
                  Telp: {siteConfig.contact.phone}
                </p>
                <div className="mt-2 text-[10px] bg-stone-100 py-0.5 px-2 rounded inline-block font-sans font-bold">
                  FAKTUR PENJUALAN KAYU
                </div>
              </div>

              {/* Info Faktur */}
              <div className="text-[11px] space-y-0.5 border-b border-dashed border-stone-400 pb-2 mb-2">
                <div className="flex justify-between">
                  <span>No. Faktur:</span>
                  <span className="font-bold">{transaction.invoiceNo}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tanggal:</span>
                  <span>{new Date(transaction.createdAt).toLocaleString("id-ID")}</span>
                </div>
                <div className="flex justify-between">
                  <span>Pelanggan:</span>
                  <span className="font-bold">{transaction.customerName}</span>
                </div>
                {transaction.customerPhone && (
                  <div className="flex justify-between">
                    <span>No. HP:</span>
                    <span>{transaction.customerPhone}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Kasir:</span>
                  <span>{transaction.cashierName || "Kasir Rimbi"}</span>
                </div>
              </div>

              {/* Items List */}
              <div className="border-b border-dashed border-stone-400 pb-2 mb-2 space-y-2">
                {transaction.items.map((item, idx) => (
                  <div key={idx} className="text-[11px]">
                    <div className="font-bold">{item.timberName}</div>
                    <div className="flex justify-between text-stone-600 text-[10px]">
                      <span>
                        {item.quantityPieces} btg ({parseFloat(item.quantityCbm).toFixed(4)} m³) × {formatRupiah(item.unitPrice)}
                      </span>
                      <span className="font-mono font-bold text-stone-900">
                        {formatRupiah(item.subtotal)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="text-[11px] space-y-1 border-b border-dashed border-stone-400 pb-2 mb-2">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>{formatRupiah(transaction.subtotal)}</span>
                </div>
                {parseFloat(transaction.discount) > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Diskon:</span>
                    <span>- {formatRupiah(transaction.discount)}</span>
                  </div>
                )}
                {parseFloat(transaction.shippingCost) > 0 && (
                  <div className="flex justify-between">
                    <span>Ongkos Kirim Armada:</span>
                    <span>{formatRupiah(transaction.shippingCost)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-black pt-1 border-t border-stone-300">
                  <span>TOTAL:</span>
                  <span>{formatRupiah(transaction.totalAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Metode:</span>
                  <span className="uppercase font-semibold">{transaction.paymentMethod}</span>
                </div>
                <div className="flex justify-between">
                  <span>Jumlah Dibayar:</span>
                  <span>{formatRupiah(transaction.amountPaid)}</span>
                </div>
                {parseFloat(transaction.remainingBalance) > 0 ? (
                  <div className="flex justify-between text-red-600 font-bold">
                    <span>Sisa Piutang (Tempo):</span>
                    <span>{formatRupiah(transaction.remainingBalance)}</span>
                  </div>
                ) : (
                  <div className="flex justify-between text-emerald-700 font-bold">
                    <span>Kembalian / Status:</span>
                    <span>LUNAS</span>
                  </div>
                )}
                {transaction.dueDate && parseFloat(transaction.remainingBalance) > 0 && (
                  <div className="flex justify-between text-stone-600 text-[10px]">
                    <span>Jatuh Tempo:</span>
                    <span>{new Date(transaction.dueDate).toLocaleDateString("id-ID")}</span>
                  </div>
                )}
              </div>

              {/* QR Verification & Footer Struk */}
              <div className="text-center pt-1 space-y-1">
                {qrCodeUrl && (
                  <img
                    src={qrCodeUrl}
                    alt="Verifikasi QR Struk"
                    className="w-20 h-20 mx-auto border border-stone-200 p-0.5 rounded"
                  />
                )}
                <p className="text-[10px] text-stone-500 font-sans">
                  Simpan struk ini sebagai bukti transaksi resmi depot kayu.
                </p>
                <p className="text-[9px] text-stone-400 font-sans">
                  Terima kasih telah berbelanja di {siteConfig.appName} Palembang!
                </p>
              </div>
            </div>
          ) : (
            /* Format Faktur / Surat Jalan A4 Standar Proyek */
            <div className="bg-white text-stone-900 p-8 rounded-xl shadow-xl font-sans text-xs print:shadow-none print:p-0">
              {/* Kop Surat */}
              <div className="flex justify-between items-start border-b-2 border-stone-900 pb-4 mb-4">
                <div>
                  <h1 className="text-xl font-black uppercase text-amber-900">
                    {siteConfig.companyName}
                  </h1>
                  <p className="text-xs text-stone-600">{siteConfig.address.full}</p>
                  <p className="text-xs text-stone-600">
                    Telepon: {siteConfig.contact.phone} | WA: {siteConfig.contact.whatsappFormatted}
                  </p>
                  <p className="text-xs text-stone-500">
                    Rekening BCA: {siteConfig.banking.accountNumber} a/n {siteConfig.banking.accountHolder}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-lg font-black tracking-wide uppercase px-3 py-1 bg-stone-900 text-white rounded">
                    FAKTUR & SURAT JALAN
                  </span>
                  <p className="font-mono font-bold text-sm mt-2">{transaction.invoiceNo}</p>
                  <p className="text-stone-600 text-xs">
                    {new Date(transaction.createdAt).toLocaleDateString("id-ID", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>
              </div>

              {/* Recipient Info */}
              <div className="grid grid-cols-2 gap-4 mb-6 bg-stone-50 p-3 rounded-lg border border-stone-200">
                <div>
                  <span className="font-bold text-stone-600 text-[10px] uppercase block">
                    Penerima / Pelanggan:
                  </span>
                  <p className="font-bold text-sm text-stone-900">{transaction.customerName}</p>
                  {transaction.customerPhone && (
                    <p className="text-stone-700">HP: {transaction.customerPhone}</p>
                  )}
                  {transaction.customerAddress && (
                    <p className="text-stone-600 text-[11px]">{transaction.customerAddress}</p>
                  )}
                </div>
                <div className="text-right space-y-0.5">
                  <span className="font-bold text-stone-600 text-[10px] uppercase block">
                    Informasi Transaksi:
                  </span>
                  <p>
                    Metode Pembayaran:{" "}
                    <strong className="uppercase">{transaction.paymentMethod}</strong>
                  </p>
                  <p>
                    Status Faktur:{" "}
                    <span
                      className={`font-bold uppercase ${
                        transaction.paymentStatus === "lunas" ? "text-emerald-700" : "text-amber-800"
                      }`}
                    >
                      {transaction.paymentStatus}
                    </span>
                  </p>
                  {transaction.dueDate && (
                    <p className="text-red-700 font-bold">
                      Jatuh Tempo: {new Date(transaction.dueDate).toLocaleDateString("id-ID")}
                    </p>
                  )}
                </div>
              </div>

              {/* Items Table */}
              <table className="w-full border-collapse mb-4 text-xs">
                <thead>
                  <tr className="bg-stone-900 text-white">
                    <th className="p-2 text-center w-10">No</th>
                    <th className="p-2 text-left">Nama Kayu & Spesifikasi</th>
                    <th className="p-2 text-center">Ukuran</th>
                    <th className="p-2 text-center">Batang</th>
                    <th className="p-2 text-center">Kubikasi (m³)</th>
                    <th className="p-2 text-right">Harga Satuan</th>
                    <th className="p-2 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200">
                  {transaction.items.map((it, idx) => (
                    <tr key={idx} className="hover:bg-stone-50">
                      <td className="p-2 text-center">{idx + 1}</td>
                      <td className="p-2 font-semibold">
                        {it.timberName}
                        <span className="text-[10px] text-stone-500 block font-normal">
                          {it.woodType}
                        </span>
                      </td>
                      <td className="p-2 text-center text-stone-600">{it.dimensions}</td>
                      <td className="p-2 text-center font-bold">{it.quantityPieces} btg</td>
                      <td className="p-2 text-center font-mono font-semibold">
                        {parseFloat(it.quantityCbm).toFixed(4)} m³
                      </td>
                      <td className="p-2 text-right font-mono">{formatRupiah(it.unitPrice)}</td>
                      <td className="p-2 text-right font-mono font-bold">
                        {formatRupiah(it.subtotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Calculations Footer */}
              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="text-xs text-stone-600 bg-stone-50 p-3 rounded border border-stone-200">
                  <p className="font-bold text-stone-800 mb-1">Catatan / Keterangan:</p>
                  <p>{transaction.notes || "Kayu telah diperiksa dan diserahkan dalam kondisi baik."}</p>
                </div>
                <div className="space-y-1 text-xs text-right">
                  <div className="flex justify-between py-0.5">
                    <span className="text-stone-600">Subtotal Barang:</span>
                    <span className="font-mono">{formatRupiah(transaction.subtotal)}</span>
                  </div>
                  {parseFloat(transaction.discount) > 0 && (
                    <div className="flex justify-between py-0.5 text-emerald-700">
                      <span>Potongan Diskon:</span>
                      <span className="font-mono">- {formatRupiah(transaction.discount)}</span>
                    </div>
                  )}
                  {parseFloat(transaction.shippingCost) > 0 && (
                    <div className="flex justify-between py-0.5">
                      <span>Ongkos Kirim Armada Truk:</span>
                      <span className="font-mono">{formatRupiah(transaction.shippingCost)}</span>
                    </div>
                  )}
                  <div className="flex justify-between py-1 border-t-2 border-stone-800 text-sm font-black">
                    <span>Total Pembayaran:</span>
                    <span className="font-mono">{formatRupiah(transaction.totalAmount)}</span>
                  </div>
                  <div className="flex justify-between py-0.5">
                    <span>Telah Dibayar (DP / Lunas):</span>
                    <span className="font-mono">{formatRupiah(transaction.amountPaid)}</span>
                  </div>
                  {parseFloat(transaction.remainingBalance) > 0 && (
                    <div className="flex justify-between py-1 bg-red-50 text-red-700 px-2 rounded font-bold">
                      <span>Sisa Piutang Berjalan:</span>
                      <span className="font-mono">{formatRupiah(transaction.remainingBalance)}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Signatures */}
              <div className="grid grid-cols-3 gap-6 text-center text-xs pt-4 border-t border-stone-300">
                <div>
                  <p className="font-semibold text-stone-700 mb-14">Tanda Terima Pelanggan,</p>
                  <p className="border-t border-stone-400 pt-1 font-bold">
                    ( {transaction.customerName} )
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-stone-700 mb-14">Sopir / Pengirim,</p>
                  <p className="border-t border-stone-400 pt-1 font-bold">( .................... )</p>
                </div>
                <div>
                  <p className="font-semibold text-stone-700 mb-14">Hormat Kami (Depot),</p>
                  <p className="border-t border-stone-400 pt-1 font-bold">
                    ( {transaction.cashierName || "Kasir Rimbi"} )
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer info (Hidden on Print) */}
        <div className="px-5 py-3 bg-stone-950 border-t border-stone-800 flex justify-between items-center text-xs text-stone-400 print:hidden">
          <span>Struk & Faktur Resmi Depot Kayu RimbiPalembang</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-stone-800 hover:bg-stone-700 text-stone-200 rounded-lg transition"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};

export default InvoicePrintModal;
