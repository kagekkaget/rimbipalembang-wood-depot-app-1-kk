"use client";

import React, { useState } from "react";
import {
  calculateCbmPerPiece,
  calculatePiecesPerCbm,
  calculateTotalCbm,
  formatRupiah,
  formatNumber,
} from "@/lib/timber-calc";
import { Calculator, X, Sparkles, Copy, Check, ArrowRightLeft, Layers } from "lucide-react";

interface CalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PRESETS = [
  { name: "Kaso 5 × 7 (4m)", t: 5, w: 7, l: 4, desc: "Rangka Plafon & Atap" },
  { name: "Balok 6 × 12 (4m)", t: 6, w: 12, l: 4, desc: "Balok Kuda-Kuda Standar" },
  { name: "Balok 8 × 15 (4m)", t: 8, w: 15, l: 4, desc: "Gelagar Beban Berat" },
  { name: "Reng 3 × 4 (4m)", t: 3, w: 4, l: 4, desc: "Dudukan Genteng" },
  { name: "Papan 3 × 20 (4m)", t: 3, w: 20, l: 4, desc: "Lisplang / Papan Lantai" },
  { name: "Dolken Ø 9 × 9 (4m)", t: 9, w: 9, l: 4, desc: "Pancang Rawa Gelam" },
  { name: "Papan Cor 2 × 20 (3m)", t: 2, w: 20, l: 3, desc: "Bekisting Cor Beton" },
];

export const CalculatorModal: React.FC<CalculatorModalProps> = ({ isOpen, onClose }) => {
  const [thickness, setThickness] = useState<number>(6);
  const [width, setWidth] = useState<number>(12);
  const [length, setLength] = useState<number>(4);
  const [quantity, setQuantity] = useState<number>(30);
  const [pricePerCbm, setPricePerCbm] = useState<number>(6500000);
  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen) return null;

  const cbmPerPiece = calculateCbmPerPiece(thickness, width, length);
  const piecesPerCbm = calculatePiecesPerCbm(cbmPerPiece);
  const totalCbm = calculateTotalCbm(cbmPerPiece, quantity);
  const pricePerPiece = Math.round(pricePerCbm * cbmPerPiece);
  const totalPrice = Math.round(totalCbm * pricePerCbm);

  const applyPreset = (preset: (typeof PRESETS)[0]) => {
    setThickness(preset.t);
    setWidth(preset.w);
    setLength(preset.l);
  };

  const handleCopyResult = () => {
    const text = `Kalkulasi Kayu Depot RimbiPalembang:
Dimensi: ${thickness} × ${width} cm × ${length} m
Volume/btg: ${cbmPerPiece.toFixed(4)} m³ (1 m³ ≈ ${piecesPerCbm} batang)
Jumlah: ${quantity} batang = ${totalCbm.toFixed(4)} m³
Harga/m³: ${formatRupiah(pricePerCbm)} (Rp ${pricePerPiece.toLocaleString("id-ID")}/btg)
Total Estimasi: ${formatRupiah(totalPrice)}`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div
        className="bg-stone-900 border border-stone-700/80 rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden text-stone-200 flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-800 to-stone-900 px-5 py-4 flex items-center justify-between border-b border-stone-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-600/30 text-amber-300 border border-amber-500/30 flex items-center justify-center">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white leading-tight">
                Kalkulator Kubikasi Kayu Palembang
              </h3>
              <p className="text-xs text-amber-200/80">
                Rumus standar: (Tebal cm × Lebar cm × Panjang m) ÷ 10.000
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-stone-800 hover:bg-stone-700 flex items-center justify-center text-stone-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto space-y-5">
          {/* Quick Presets */}
          <div>
            <span className="text-xs font-bold text-stone-400 uppercase tracking-wider block mb-2">
              Ukuran Populer Depot Palembang:
            </span>
            <div className="flex items-center gap-1.5 flex-wrap">
              {PRESETS.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => applyPreset(p)}
                  className="px-2.5 py-1.5 bg-stone-800 hover:bg-amber-900/40 text-stone-300 hover:text-amber-200 border border-stone-700 hover:border-amber-700 rounded-lg text-xs font-semibold transition"
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>

          {/* Form Inputs Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-stone-800/80 p-3 rounded-xl border border-stone-700">
              <label className="block text-xs font-semibold text-stone-400 mb-1">
                Tebal Kayu (cm)
              </label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                value={thickness}
                onChange={(e) => setThickness(parseFloat(e.target.value) || 0)}
                className="w-full bg-stone-900 border border-stone-700 rounded-lg px-3 py-1.5 text-sm font-bold text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="bg-stone-800/80 p-3 rounded-xl border border-stone-700">
              <label className="block text-xs font-semibold text-stone-400 mb-1">
                Lebar Kayu (cm)
              </label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                value={width}
                onChange={(e) => setWidth(parseFloat(e.target.value) || 0)}
                className="w-full bg-stone-900 border border-stone-700 rounded-lg px-3 py-1.5 text-sm font-bold text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="bg-stone-800/80 p-3 rounded-xl border border-stone-700">
              <label className="block text-xs font-semibold text-stone-400 mb-1">
                Panjang Kayu (meter)
              </label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                value={length}
                onChange={(e) => setLength(parseFloat(e.target.value) || 0)}
                className="w-full bg-stone-900 border border-stone-700 rounded-lg px-3 py-1.5 text-sm font-bold text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-stone-800/80 p-3 rounded-xl border border-stone-700">
              <label className="block text-xs font-semibold text-stone-400 mb-1">
                Jumlah Kayu (Batang)
              </label>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value, 10) || 0)}
                className="w-full bg-stone-900 border border-stone-700 rounded-lg px-3 py-1.5 text-sm font-bold text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="bg-stone-800/80 p-3 rounded-xl border border-stone-700">
              <label className="block text-xs font-semibold text-stone-400 mb-1">
                Harga per Kubik (m³)
              </label>
              <input
                type="number"
                step="50000"
                value={pricePerCbm}
                onChange={(e) => setPricePerCbm(parseFloat(e.target.value) || 0)}
                className="w-full bg-stone-900 border border-stone-700 rounded-lg px-3 py-1.5 text-sm font-bold text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Results Display */}
          <div className="bg-gradient-to-br from-amber-950/40 via-stone-800 to-stone-850 p-4 rounded-2xl border border-amber-700/50 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-700/80 pb-2.5">
              <span className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-400" />
                Hasil Perhitungan Kubikasi:
              </span>
              <button
                type="button"
                onClick={handleCopyResult}
                className="text-xs text-stone-300 hover:text-white flex items-center gap-1 bg-stone-700 hover:bg-stone-600 px-2.5 py-1 rounded-lg transition"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Tersalin!" : "Salin Rincian"}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="bg-stone-900/80 p-3 rounded-xl border border-stone-800">
                <span className="text-[11px] text-stone-400 block">Kubikasi 1 Batang</span>
                <span className="text-lg font-black text-amber-400 font-mono">
                  {cbmPerPiece.toFixed(4)}
                </span>
                <span className="text-[10px] text-stone-500 block">m³ / btg</span>
              </div>

              <div className="bg-stone-900/80 p-3 rounded-xl border border-stone-800">
                <span className="text-[11px] text-stone-400 block">Isi per 1 Kubik (m³)</span>
                <span className="text-lg font-black text-emerald-400 font-mono">
                  ~{piecesPerCbm}
                </span>
                <span className="text-[10px] text-stone-500 block">Batang / m³</span>
              </div>

              <div className="bg-stone-900/80 p-3 rounded-xl border border-stone-800">
                <span className="text-[11px] text-stone-400 block">Total Kubikasi</span>
                <span className="text-lg font-black text-amber-400 font-mono">
                  {totalCbm.toFixed(4)}
                </span>
                <span className="text-[10px] text-stone-500 block">m³ total ({quantity} btg)</span>
              </div>

              <div className="bg-stone-900/80 p-3 rounded-xl border border-stone-800">
                <span className="text-[11px] text-stone-400 block">Harga per Batang</span>
                <span className="text-sm font-black text-white font-mono mt-1 block">
                  {formatRupiah(pricePerPiece)}
                </span>
                <span className="text-[10px] text-stone-500 block">estimasi eceran</span>
              </div>
            </div>

            {/* Total Grand Estimation */}
            <div className="bg-stone-900 p-3 rounded-xl border border-amber-600/40 flex items-center justify-between flex-wrap gap-2">
              <div>
                <span className="text-xs text-stone-400 block">Total Estimasi Nilai Kayu:</span>
                <span className="text-2xl font-black text-amber-400">
                  {formatRupiah(totalPrice)}
                </span>
              </div>
              <div className="text-right text-xs text-stone-400">
                <p>Volume: <strong className="text-stone-200">{totalCbm.toFixed(4)} m³</strong></p>
                <p>Kuantitas: <strong className="text-stone-200">{quantity} Batang</strong></p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-stone-950 border-t border-stone-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-stone-800 hover:bg-stone-700 text-stone-200 rounded-xl text-xs font-bold transition"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};

export default CalculatorModal;
