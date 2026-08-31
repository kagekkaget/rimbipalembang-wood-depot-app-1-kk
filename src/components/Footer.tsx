"use client";

import React, { useState } from "react";
import siteConfig from "@/config/siteConfig";
import {
  Download,
  TreePine,
  ShieldCheck,
  Heart,
  MapPin,
  Phone,
  Clock,
  ExternalLink,
  Code2,
  FileText,
  Loader2,
} from "lucide-react";

interface FooterProps {
  onOpenDocs?: () => void;
  onOpenTrakteer?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenDocs, onOpenTrakteer }) => {
  const [downloading, setDownloading] = useState(false);

  const handleDownloadSourceCode = async () => {
    try {
      setDownloading(true);
      const res = await fetch("/api/download-source");
      if (!res.ok) {
        throw new Error("Gagal mengunduh source code");
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "RimbiPalembang-SourceCode-MZF-2026.zip";
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      console.error("Gagal download zip:", err);
      alert("Terjadi kesalahan saat membuat file zip. Silakan coba lagi.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <footer className="bg-stone-950 text-stone-300 border-t border-stone-800 pt-12 pb-24 md:pb-16 mt-20 relative overflow-hidden">
      {/* Background Subtle Gradient */}
      <div className="absolute inset-0 bg-gradient-to-tr from-amber-950/20 via-transparent to-stone-900/40 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {/* Col 1: Branding & Intro */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-600 flex items-center justify-center text-white shadow-lg shadow-amber-600/30">
                <TreePine className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-black text-white">{siteConfig.appName}</h3>
                <p className="text-xs text-amber-400 font-medium">{siteConfig.tagline}</p>
              </div>
            </div>
            <p className="text-xs text-stone-400 leading-relaxed">
              Platform modern manajemen inventaris, perhitungan kubikasi kayu presisi, kasir POS digital, dan pencatatan piutang terintegrasi untuk depot kayu hutan di Kota Palembang.
            </p>
            <div className="pt-1">
              <button
                onClick={handleDownloadSourceCode}
                disabled={downloading}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white rounded-xl text-xs font-bold shadow-lg shadow-amber-900/30 transition transform active:scale-95 disabled:opacity-50"
              >
                {downloading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Membuat Paket .ZIP...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>Download Source Code (.ZIP)</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Col 2: Alamat & Lokasi Depot */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-stone-100 uppercase tracking-wider flex items-center gap-2">
              <MapPin className="w-4 h-4 text-amber-400" />
              <span>Lokasi Depot Palembang</span>
            </h4>
            <p className="text-xs text-stone-300 leading-relaxed">
              {siteConfig.address.full}
            </p>
            <p className="text-xs text-amber-300/90 font-medium">
              📍 Patokan: {siteConfig.address.landmark}
            </p>
            <div className="pt-2 text-xs text-stone-400 space-y-1">
              <p className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-stone-500" />
                <span>{siteConfig.contact.operationalHours}</span>
              </p>
            </div>
          </div>

          {/* Col 3: Kontak & Pembayaran */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-stone-100 uppercase tracking-wider flex items-center gap-2">
              <Phone className="w-4 h-4 text-emerald-400" />
              <span>Kontak & Rekening</span>
            </h4>
            <div className="space-y-2 text-xs">
              <p className="flex items-center gap-2 text-stone-300">
                <span className="text-stone-500">Telepon:</span>
                <span className="font-semibold text-white">{siteConfig.contact.phone}</span>
              </p>
              <p className="flex items-center gap-2 text-stone-300">
                <span className="text-stone-500">WhatsApp:</span>
                <a
                  href={`https://wa.me/${siteConfig.contact.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-400 hover:underline font-semibold"
                >
                  {siteConfig.contact.whatsappFormatted}
                </a>
              </p>
              <div className="p-2.5 bg-stone-900 border border-stone-800 rounded-lg text-[11px] text-stone-300 space-y-0.5 mt-2">
                <p className="font-semibold text-amber-300">Transfer Resmi Depot:</p>
                <p>{siteConfig.banking.bankName}</p>
                <p className="font-mono text-white font-bold">{siteConfig.banking.accountNumber}</p>
                <p className="text-[10px] text-stone-400">a/n {siteConfig.banking.accountHolder}</p>
              </div>
            </div>
          </div>

          {/* Col 4: Keamanan & Dukungan */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-stone-100 uppercase tracking-wider flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Keamanan & Dukungan</span>
            </h4>
            <p className="text-xs text-stone-400 leading-relaxed">
              Dilengkapi perlindungan anti-cracker: sanitasi input ketat (XSS & SQLi protection), JWT sessions, dan validasi skema Zod.
            </p>
            <div className="space-y-2 pt-1">
              {onOpenTrakteer && (
                <button
                  onClick={onOpenTrakteer}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-red-900/40 hover:bg-red-800/60 text-red-200 border border-red-700/50 rounded-xl text-xs font-semibold transition"
                >
                  <Heart className="w-3.5 h-3.5 text-red-400 fill-red-400" />
                  <span>Traktir Kopi Developer</span>
                </button>
              )}
              {onOpenDocs && (
                <button
                  onClick={onOpenDocs}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-stone-900 hover:bg-stone-800 text-stone-300 border border-stone-700/60 rounded-xl text-xs font-semibold transition"
                >
                  <FileText className="w-3.5 h-3.5 text-amber-400" />
                  <span>Buka Dokumentasi & Rumus</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Bar with Mandatory License Requirement */}
        <div className="pt-8 mt-8 border-t border-stone-800/80 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-stone-400">
          <div className="flex items-center gap-2 flex-wrap text-center md:text-left">
            <span className="font-bold text-amber-400 bg-amber-950/60 border border-amber-800/60 px-2.5 py-1 rounded-md">
              {siteConfig.ownerLicense}
            </span>
            <span>•</span>
            <span>{siteConfig.companyName}</span>
          </div>

          <div className="flex items-center gap-4 flex-wrap justify-center">
            <button
              onClick={handleDownloadSourceCode}
              disabled={downloading}
              className="hover:text-amber-400 flex items-center gap-1 font-semibold transition text-stone-300"
            >
              <Code2 className="w-3.5 h-3.5 text-amber-400" />
              <span>Download Source Code (.ZIP)</span>
            </button>
            <span>•</span>
            <span className="text-stone-500">React + Next.js + Neon PostgreSQL</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
