"use client";

import React, { useState } from "react";
import siteConfig from "@/config/siteConfig";
import {
  BookOpen,
  Download,
  Code2,
  Database,
  ShieldCheck,
  Calculator,
  TreePine,
  ExternalLink,
  Layers,
  Terminal,
  CheckCircle2,
  FileText,
  Loader2,
} from "lucide-react";

export const DocumentationTab: React.FC = () => {
  const [downloading, setDownloading] = useState(false);

  const handleDownloadZip = async () => {
    try {
      setDownloading(true);
      const res = await fetch("/api/download-source");
      if (!res.ok) throw new Error("Gagal download zip");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "RimbiPalembang-SourceCode-MZF-2026.zip";
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch {
      alert("Terjadi masalah saat membuat arsip ZIP.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-fadeIn">
      {/* License Banner */}
      <div className="bg-gradient-to-r from-amber-950 via-stone-900 to-stone-950 border border-amber-800/60 rounded-2xl p-6 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-500/30">
              {siteConfig.ownerLicense}
            </span>
            <span className="text-stone-500">•</span>
            <span className="text-stone-400 text-xs">{siteConfig.companyName}</span>
          </div>
          <h2 className="text-2xl font-black text-white">
            Dokumentasi & Panduan Sistem RimbiPalembang
          </h2>
          <p className="text-xs sm:text-sm text-stone-300 mt-1">
            Sistem Informasi & POS terpadu untuk depot kayu hutan di Palembang, Sumatera Selatan.
          </p>
        </div>

        {/* Action Download ZIP */}
        <button
          onClick={handleDownloadZip}
          disabled={downloading}
          className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white rounded-xl text-xs font-bold shadow-xl shadow-amber-900/40 transition transform active:scale-95 disabled:opacity-50 shrink-0"
        >
          {downloading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Mengemas Source Code...</span>
            </>
          ) : (
            <>
              <Download className="w-4 h-4" />
              <span>Download Source Code (.ZIP)</span>
            </>
          )}
        </button>
      </div>

      {/* Section 1: Rumus Kubikasi Kayu Palembang */}
      <div className="bg-stone-900 border border-stone-800 rounded-2xl p-6 shadow-lg space-y-4">
        <div className="flex items-center gap-2.5 border-b border-stone-800 pb-3">
          <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
            <Calculator className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">
              Standar Rumus Kubikasi Kayu Hutan Palembang
            </h3>
            <p className="text-xs text-stone-400">
              Konversi resmi industri kayu olahan dan depot bahan bangunan Indonesia.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-stone-950 p-4 rounded-xl border border-stone-800 text-xs space-y-1.5">
            <span className="font-bold text-amber-300 block">1. Rumus Kubikasi per Batang:</span>
            <p className="font-mono bg-stone-900 p-2 rounded text-stone-200">
              (Tebal cm × Lebar cm × Panjang m) ÷ 10.000
            </p>
            <p className="text-[11px] text-stone-400">
              Contoh: Balok 6×12 cm (4m) = (6 × 12 × 4) / 10.000 = <strong className="text-white">0.0288 m³</strong>
            </p>
          </div>

          <div className="bg-stone-950 p-4 rounded-xl border border-stone-800 text-xs space-y-1.5">
            <span className="font-bold text-emerald-300 block">2. Rumus Batang per Kubik (m³):</span>
            <p className="font-mono bg-stone-900 p-2 rounded text-stone-200">
              1 ÷ (Kubikasi per Batang)
            </p>
            <p className="text-[11px] text-stone-400">
              Contoh: 1 / 0.0288 = <strong className="text-white">~34.7 Batang</strong> dalam 1 kubik.
            </p>
          </div>

          <div className="bg-stone-950 p-4 rounded-xl border border-stone-800 text-xs space-y-1.5">
            <span className="font-bold text-amber-300 block">3. Konversi Harga:</span>
            <p className="font-mono bg-stone-900 p-2 rounded text-stone-200">
              Harga Batang = Kubikasi × Harga per m³
            </p>
            <p className="text-[11px] text-stone-400">
              Jika Rp 6.500.000/m³, maka harga balok 6x12 = 0.0288 × 6.5jt = <strong className="text-white">Rp 187.200/btg</strong>.
            </p>
          </div>
        </div>
      </div>

      {/* Section 2: Karakteristik Kayu Khas Sumatera Selatan */}
      <div className="bg-stone-900 border border-stone-800 rounded-2xl p-6 shadow-lg space-y-4">
        <div className="flex items-center gap-2.5 border-b border-stone-800 pb-3">
          <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
            <TreePine className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">
              Jenis Kayu Populer di Depot Palembang
            </h3>
            <p className="text-xs text-stone-400">
              Karakter kayu untuk konstruksi rawa, bangunan bertingkat, dan perumahan.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <div className="bg-stone-950 p-3.5 rounded-xl border border-stone-800 space-y-1">
            <h4 className="font-bold text-amber-300">Meranti Merah Super</h4>
            <p className="text-stone-400 text-[11px] leading-relaxed">
              Kayu favorit konstruksi Palembang. Lurus, awet, serat padat kemerahan. Sangat ideal untuk balok kuda-kuda, kaso atap, kusen pintu dan jendela.
            </p>
          </div>

          <div className="bg-stone-950 p-3.5 rounded-xl border border-stone-800 space-y-1">
            <h4 className="font-bold text-amber-300">Kayu Ulin / Kayu Besi</h4>
            <p className="text-stone-400 text-[11px] leading-relaxed">
              Kayu Kelas Kuat I. Tahan terhadap rayap, pelapukan, dan rendaman air tawar rawa Sungai Musi. Sangat kuat untuk tiang jembatan, dermaga getek, dan decking luar ruangan.
            </p>
          </div>

          <div className="bg-stone-950 p-3.5 rounded-xl border border-stone-800 space-y-1">
            <h4 className="font-bold text-amber-300">Dolken / Gelam Palembang</h4>
            <p className="text-stone-400 text-[11px] leading-relaxed">
              Khas fondasi tanah gambut dan rawa Palembang. Awet berpuluh tahun di dalam lumpur tanpa lapuk, serta menjadi tiang steger perancah cor dak beton.
            </p>
          </div>

          <div className="bg-stone-950 p-3.5 rounded-xl border border-stone-800 space-y-1">
            <h4 className="font-bold text-amber-300">Tembalun Palembang</h4>
            <p className="text-stone-400 text-[11px] leading-relaxed">
              Kayu rimba keras lokal Sumatera Selatan. Berbobot berat dan tahan lentur, sangat handal untuk bantalan truk, gelagar lantai, dan konstruksi gudang.
            </p>
          </div>

          <div className="bg-stone-950 p-3.5 rounded-xl border border-stone-800 space-y-1">
            <h4 className="font-bold text-amber-300">Racuk Campur Proyek</h4>
            <p className="text-stone-400 text-[11px] leading-relaxed">
              Kayu campuran ekonomis yang banyak dicari kontraktor untuk begesting cor, patok tanah, perancah sekali pakai, dan pagar proyek.
            </p>
          </div>

          <div className="bg-stone-950 p-3.5 rounded-xl border border-stone-800 space-y-1">
            <h4 className="font-bold text-amber-300">Kampar Samarinda</h4>
            <p className="text-stone-400 text-[11px] leading-relaxed">
              Kayu kelas mewah untuk kusen pintu kantor, ruko jalan protokol Palembang, dan furnitur halus tahan rayap dengan finishing cat/politur mengilap.
            </p>
          </div>
        </div>
      </div>

      {/* Section 3: Setup Neon PostgreSQL & Drizzle Kit */}
      <div className="bg-stone-900 border border-stone-800 rounded-2xl p-6 shadow-lg space-y-4">
        <div className="flex items-center gap-2.5 border-b border-stone-800 pb-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <Database className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">
              Panduan Setup Database Neon PostgreSQL & Drizzle ORM
            </h3>
            <p className="text-xs text-stone-400">
              Konfigurasi serverless cloud database dengan migrasi otomatis.
            </p>
          </div>
        </div>

        <div className="space-y-3 text-xs">
          <div className="bg-stone-950 p-3.5 rounded-xl border border-stone-800 space-y-2">
            <p className="font-bold text-stone-200 flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-amber-400" />
              1. Setup .env dengan Neon PostgreSQL Connection String:
            </p>
            <pre className="font-mono bg-stone-900 p-2.5 rounded text-amber-300 text-[11px] overflow-x-auto">
{`DATABASE_URL="postgresql://user:password@ep-sample-123456.ap-southeast-1.aws.neon.tech/neondb?sslmode=require"
JWT_SECRET="rimbi_palembang_super_secure_key_2026_mzf"`}
            </pre>
          </div>

          <div className="bg-stone-950 p-3.5 rounded-xl border border-stone-800 space-y-2">
            <p className="font-bold text-stone-200 flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-amber-400" />
              2. Jalankan Push Skema & Seeder:
            </p>
            <pre className="font-mono bg-stone-900 p-2.5 rounded text-emerald-300 text-[11px] overflow-x-auto">
{`# 1. Push tabel ke Neon PostgreSQL
npx drizzle-kit push

# 2. Isi data default kayu Palembang & akun kasir
npx tsx src/db/run-seed.ts`}
            </pre>
          </div>
        </div>
      </div>

      {/* Section 4: Keamanan Anti-Cracker */}
      <div className="bg-stone-900 border border-stone-800 rounded-2xl p-6 shadow-lg space-y-4">
        <div className="flex items-center gap-2.5 border-b border-stone-800 pb-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">
              Arsitektur Keamanan Anti-Cracker
            </h3>
            <p className="text-xs text-stone-400">
              Perlindungan terpasang terhadap berbagai vektor serangan web app.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="bg-stone-950 p-3 rounded-xl border border-stone-800">
            <h4 className="font-bold text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Pencegahan SQL Injection</span>
            </h4>
            <p className="text-stone-400 text-[11px] mt-1 leading-relaxed">
              Menggunakan Drizzle ORM dengan *parameterized queries* bawaan PostgreSQL, memastikan karakter berbahaya tidak dieksekusi sebagai query SQL.
            </p>
          </div>

          <div className="bg-stone-950 p-3 rounded-xl border border-stone-800">
            <h4 className="font-bold text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Sanitasi XSS (Cross-Site Scripting)</span>
            </h4>
            <p className="text-stone-400 text-[11px] mt-1 leading-relaxed">
              Fungsi <code>sanitizeString</code> dan <code>sanitizeObject</code> membersihkan seluruh tag <code>&lt;script&gt;</code>, atribut inline JS, dan karakter berbahaya sebelum masuk database.
            </p>
          </div>

          <div className="bg-stone-950 p-3 rounded-xl border border-stone-800">
            <h4 className="font-bold text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Otentikasi JWT & HttpOnly Cookie</span>
            </h4>
            <p className="text-stone-400 text-[11px] mt-1 leading-relaxed">
              Sesi petugas disimpan di dalam cookie HttpOnly bertanda tangan kriptografis HMAC SHA-256 yang tidak dapat dibaca oleh skrip browser jahat.
            </p>
          </div>

          <div className="bg-stone-950 p-3 rounded-xl border border-stone-800">
            <h4 className="font-bold text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Validasi Skema Zod Ketat</span>
            </h4>
            <p className="text-stone-400 text-[11px] mt-1 leading-relaxed">
              Setiap request body diverifikasi tipe data, panjang string, dan rentang angkanya dengan Zod sebelum diproses backend.
            </p>
          </div>
        </div>
      </div>

      {/* License Footer Banner Requirement */}
      <div className="p-4 bg-stone-950 border border-stone-800 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-400">
        <span className="font-bold text-amber-400">
          {siteConfig.ownerLicense}
        </span>
        <button
          onClick={handleDownloadZip}
          disabled={downloading}
          className="flex items-center gap-1.5 text-stone-300 hover:text-white font-semibold underline"
        >
          <Download className="w-3.5 h-3.5 text-amber-400" />
          <span>Download Paket Lengkap ZIP</span>
        </button>
      </div>
    </div>
  );
};

export default DocumentationTab;
