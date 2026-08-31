"use client";

import React, { useState, useEffect } from "react";
import QRCode from "qrcode";
import siteConfig from "@/config/siteConfig";
import { Coffee, Heart, X, CheckCircle2, Sparkles, Copy, Check, ShieldCheck, Loader2 } from "lucide-react";

interface TrakteerWidgetProps {
  externalOpenTrigger?: boolean;
  onCloseExternal?: () => void;
}

export const TrakteerWidget: React.FC<TrakteerWidgetProps> = ({
  externalOpenTrigger,
  onCloseExternal,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedMultiplier, setSelectedMultiplier] = useState<number>(1);
  const [customAmount, setCustomAmount] = useState<string>("");
  const [isCustom, setIsCustom] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [donorName, setDonorName] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [copiedNmid, setCopiedNmid] = useState<boolean>(false);

  const handleClose = () => {
    setIsOpen(false);
    setIsSuccess(false);
    if (onCloseExternal) onCloseExternal();
  };

  // Sync external open triggers (e.g. from footer button)
  useEffect(() => {
    if (externalOpenTrigger) {
      setIsOpen(true);
    }
  }, [externalOpenTrigger]);

  const unitPrice = siteConfig.trakteer.unitPrice || 6000;
  const presets = [
    { units: 1, amount: 6000, label: "1 Kopi (Rp 6.000)" },
    { units: 2, amount: 12000, label: "2 Kopi (Rp 12.000)" },
    { units: 4, amount: 24000, label: "4 Kopi (Rp 24.000)" },
    { units: 8, amount: 48000, label: "8 Kopi (Rp 48.000)" },
    { units: 16, amount: 96000, label: "16 Kopi (Rp 96.000)" },
  ];

  const currentAmount = isCustom
    ? Math.max(unitPrice, (parseInt(customAmount, 10) || unitPrice))
    : selectedMultiplier * unitPrice;

  const currentUnits = isCustom ? Math.max(1, Math.floor(currentAmount / unitPrice)) : selectedMultiplier;

  // Generate QR Code dynamically whenever the amount changes
  useEffect(() => {
    async function generateDynamicQR() {
      try {
        // Standar format payload QRIS Dinamis
        const qrisPayload = `00020101021226680016ID.CO.QRIS.WWW011893600998${siteConfig.trakteer.qrisNmid}0215MZF_RIMBI_2026520454115303360540${currentAmount.toString().length}${currentAmount}5802ID5915MZF DEVELOPER6009PALEMBANG6304`;
        const url = await QRCode.toDataURL(qrisPayload, {
          width: 320,
          margin: 2,
          color: {
            dark: "#1c1917", // stone-900
            light: "#ffffff",
          },
          errorCorrectionLevel: "M",
        });
        setQrDataUrl(url);
      } catch (err) {
        console.error("Gagal generate QRIS:", err);
      }
    }

    if (isOpen) {
      generateDynamicQR();
    }
  }, [isOpen, currentAmount]);

  // Handle ESC key to close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        handleClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, handleClose]);

  const handleSelectPreset = (units: number) => {
    setIsCustom(false);
    setSelectedMultiplier(units);
  };

  const handleCustomChange = (val: string) => {
    setIsCustom(true);
    setCustomAmount(val);
  };

  const handleCopyNmid = () => {
    navigator.clipboard.writeText(siteConfig.trakteer.qrisNmid);
    setCopiedNmid(true);
    setTimeout(() => setCopiedNmid(false), 2500);
  };

  const handleConfirmPaid = async () => {
    setSubmitting(true);
    try {
      await fetch("/api/trakteer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          donorName: donorName.trim() || "Teman Depot Rimbi",
          units: currentUnits,
          amount: currentAmount,
          message: message.trim() || "Terima kasih telah membangun sistem informasi ini!",
          paymentMethod: "qris",
        }),
      });

      setIsSuccess(true);
    } catch (e) {
      console.error(e);
      alert("Terjadi kendala jaringan saat mencatat dukungan.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Floating Button Khas Trakteer di sudut kanan bawah */}
      <div className="fixed bottom-5 right-4 sm:right-6 z-40 print:hidden">
        <button
          onClick={() => setIsOpen(true)}
          className="group relative flex items-center gap-2.5 bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white px-4 py-3 rounded-full shadow-2xl shadow-red-950/60 border-2 border-white/20 transition-all duration-300 transform hover:scale-105 active:scale-95 focus:outline-none focus:ring-4 focus:ring-red-400/40"
          aria-label="Dukung Developer via Trakteer"
        >
          {/* Animated Coffee Icon */}
          <div className="relative w-8 h-8 rounded-full bg-white/20 flex items-center justify-center shrink-0 group-hover:rotate-12 transition">
            <Coffee className="w-4 h-4 text-white" />
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-300 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-400"></span>
            </span>
          </div>

          {/* Teks Tombol Melayang Sesuai Instruksi Persis */}
          <div className="text-left pr-1">
            <p className="text-xs sm:text-sm font-black tracking-tight leading-tight drop-shadow-sm">
              {siteConfig.trakteer.buttonText}
            </p>
            <p className="text-[10px] text-amber-200 font-medium">
              Dukung Open Source oleh MZF - 2026
            </p>
          </div>

          <Heart className="w-4 h-4 text-rose-200 fill-rose-200 animate-pulse shrink-0 hidden sm:block" />
        </button>
      </div>

      {/* Modal / Popup (Stay on page) */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
          {/* Modal Container */}
          <div
            className="bg-stone-900 border border-stone-700/80 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden text-stone-200 transform transition-all duration-200 max-h-[92vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-red-800 via-rose-800 to-amber-800 px-5 py-4 flex items-center justify-between text-white border-b border-red-700/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
                  <Coffee className="w-6 h-6 text-amber-300" />
                </div>
                <div>
                  <h3 className="text-base font-black leading-tight">
                    Traktir Kopi RimbiPalembang
                  </h3>
                  <p className="text-xs text-red-200">
                    Sistem 100% Gratis & Bebas Iklan • Kreator: MZF
                  </p>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="w-8 h-8 rounded-lg bg-black/20 hover:bg-black/40 flex items-center justify-center text-white/80 hover:text-white transition"
                aria-label="Tutup modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 overflow-y-auto space-y-5">
              {!isSuccess ? (
                <>
                  {/* Penjelasan Ringkas */}
                  <div className="bg-stone-800/80 border border-stone-700 p-3.5 rounded-xl text-xs text-stone-300 space-y-1">
                    <p className="font-semibold text-amber-300 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      Terima kasih atas apresiasi Anda!
                    </p>
                    <p className="text-stone-400">
                      Dukungan Anda membantu biaya sewa server cloud, database Neon PostgreSQL, dan pengembangan fitur baru depot kayu Palembang.
                    </p>
                  </div>

                  {/* Pilihan Nominal Mulai Rp6.000 dan Kelipatannya */}
                  <div>
                    <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-2">
                      Pilih Nominal Traktiran Kopi (Kelipatan Rp6.000)
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {presets.map((preset) => {
                        const isSelected = !isCustom && selectedMultiplier === preset.units;
                        return (
                          <button
                            key={preset.units}
                            type="button"
                            onClick={() => handleSelectPreset(preset.units)}
                            className={`p-2.5 rounded-xl text-xs font-bold transition flex flex-col items-center justify-center border text-center ${
                              isSelected
                                ? "bg-red-700 text-white border-red-500 shadow-md shadow-red-950/50"
                                : "bg-stone-800/90 text-stone-300 border-stone-700 hover:bg-stone-750 hover:text-white"
                            }`}
                          >
                            <span className="text-[11px] text-amber-300">
                              ☕ {preset.units} Cangkir
                            </span>
                            <span className="text-sm font-black mt-0.5">
                              Rp {preset.amount.toLocaleString("id-ID")}
                            </span>
                          </button>
                        );
                      })}

                      {/* Custom Button */}
                      <button
                        type="button"
                        onClick={() => {
                          setIsCustom(true);
                          if (!customAmount) setCustomAmount("150000");
                        }}
                        className={`p-2.5 rounded-xl text-xs font-bold transition flex flex-col items-center justify-center border text-center ${
                          isCustom
                            ? "bg-red-700 text-white border-red-500 shadow-md shadow-red-950/50"
                            : "bg-stone-800/90 text-stone-300 border-stone-700 hover:bg-stone-750 hover:text-white"
                        }`}
                      >
                        <span className="text-[11px] text-amber-300">☕ Nominal Lain</span>
                        <span className="text-xs font-black mt-0.5">Kustom</span>
                      </button>
                    </div>

                    {/* Custom Input */}
                    {isCustom && (
                      <div className="mt-3 p-3 bg-stone-800/60 rounded-xl border border-stone-700">
                        <label className="block text-[11px] text-stone-400 mb-1">
                          Masukkan nominal bebas (Rupiah):
                        </label>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-amber-400">Rp</span>
                          <input
                            type="number"
                            step="6000"
                            min="6000"
                            value={customAmount}
                            onChange={(e) => handleCustomChange(e.target.value)}
                            placeholder="Contoh: 120000"
                            className="w-full bg-stone-900 border border-stone-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-red-500"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* QRIS Display Dinamis */}
                  <div className="bg-white rounded-2xl p-4 text-center shadow-lg border border-stone-300">
                    <div className="flex items-center justify-between border-b pb-2 mb-2 text-stone-800">
                      <div className="text-left">
                        <span className="text-xs font-black tracking-wider text-rose-700 block">
                          QRIS STANDAR PEMBAYARAN NASIONAL
                        </span>
                        <span className="text-[10px] text-stone-500 block">
                          Mendukung BCA, Mandiri, BRI, BNI, GoPay, OVO, ShopeePay, DANA
                        </span>
                      </div>
                      <div className="px-2 py-0.5 bg-rose-100 text-rose-800 text-[10px] font-extrabold rounded">
                        QRIS DINAMIS
                      </div>
                    </div>

                    {/* QR Code Canvas/Image */}
                    <div className="flex justify-center my-2">
                      {qrDataUrl ? (
                        <div className="p-2 bg-white rounded-xl shadow-inner border border-stone-200">
                          <img
                            src={qrDataUrl}
                            alt="QRIS Dinamis RimbiPalembang"
                            className="w-48 h-48 mx-auto"
                          />
                        </div>
                      ) : (
                        <div className="w-48 h-48 bg-stone-100 flex items-center justify-center text-stone-400 text-xs">
                          Menyiapkan QRIS...
                        </div>
                      )}
                    </div>

                    {/* Dynamic Amount Summary in QR Box */}
                    <div className="bg-stone-50 rounded-xl p-2.5 border border-stone-200 text-stone-800 mt-2">
                      <p className="text-[11px] text-stone-500">Nominal Tertera di QR:</p>
                      <p className="text-lg font-black text-rose-600">
                        Rp {currentAmount.toLocaleString("id-ID")},-
                      </p>
                      <p className="text-[10px] text-stone-600 font-semibold mt-0.5">
                        Merchant: DEPOT RIMBI PALEMBANG — TRAKTEER MZF
                      </p>
                    </div>

                    {/* Copy NMID Helper */}
                    <div className="mt-2 flex items-center justify-center gap-2 text-[11px] text-stone-500">
                      <span>NMID: {siteConfig.trakteer.qrisNmid}</span>
                      <button
                        type="button"
                        onClick={handleCopyNmid}
                        className="text-stone-700 hover:text-rose-600 flex items-center gap-0.5 font-bold underline"
                      >
                        {copiedNmid ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-600" />
                            <span className="text-emerald-600">Tersalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Salin</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Form Pesan Apresiasi Opsional */}
                  <div className="space-y-3 pt-1">
                    <div>
                      <label className="block text-xs font-semibold text-stone-300 mb-1">
                        Nama / Inisial Anda (Opsional)
                      </label>
                      <input
                        type="text"
                        value={donorName}
                        onChange={(e) => setDonorName(e.target.value)}
                        placeholder="Contoh: Alex Musi / Depot Sriwijaya"
                        className="w-full bg-stone-800 border border-stone-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-red-500"
                        maxLength={60}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-stone-300 mb-1">
                        Pesan Semangat untuk Pengembang (Opsional)
                      </label>
                      <input
                        type="text"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Contoh: Semangat mas MZF, aplikasinya sangat membantu depot!"
                        className="w-full bg-stone-800 border border-stone-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-red-500"
                        maxLength={150}
                      />
                    </div>
                  </div>

                  {/* Tombol Konfirmasi Sudah Bayar */}
                  <div className="pt-2 space-y-2">
                    <button
                      type="button"
                      onClick={handleConfirmPaid}
                      disabled={submitting}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white rounded-xl text-xs font-extrabold shadow-lg shadow-red-950/60 transition disabled:opacity-50 active:scale-95"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Mencatat Kopi...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Saya Sudah Scan / Bayar QRIS (Rp {currentAmount.toLocaleString("id-ID")})</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleClose}
                      className="w-full py-2 text-stone-400 hover:text-white text-xs font-medium transition"
                    >
                      Tutup Jendela (Kembali ke Aplikasi)
                    </button>
                  </div>
                </>
              ) : (
                /* Layar Sukses / Konfirmasi Terima Kasih */
                <div className="py-8 text-center space-y-4">
                  <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto animate-bounce">
                    <Heart className="w-8 h-8 fill-emerald-400 text-emerald-400" />
                  </div>
                  <div>
                    <h4 className="text-xl font-black text-white">Mokacih Banyak Lur!</h4>
                    <p className="text-xs text-amber-300 font-semibold mt-1">
                      Kopi {currentUnits} cangkir (Rp {currentAmount.toLocaleString("id-ID")}) telah dicatat!
                    </p>
                  </div>
                  <div className="bg-stone-800/80 p-4 rounded-xl border border-stone-700 text-xs text-stone-300 max-w-sm mx-auto leading-relaxed">
                    Dukungan dari Anda sangat berarti untuk memelihara server depot kayu RimbiPalembang agar tetap aktif, cepat, dan bebas iklan selamanya.
                  </div>
                  <div className="pt-4">
                    <button
                      type="button"
                      onClick={handleClose}
                      className="px-6 py-2.5 bg-stone-700 hover:bg-stone-600 text-white rounded-xl text-xs font-bold transition"
                    >
                      Lanjut Menggunakan Aplikasi
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer Info */}
            <div className="px-5 py-2.5 bg-stone-950 border-t border-stone-800 text-[11px] text-stone-400 flex items-center justify-between">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Transaksi Aman Langsung ke QRIS Developer</span>
              </span>
              <span className="text-stone-500">MZF - 2026</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TrakteerWidget;
