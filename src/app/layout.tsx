import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import siteConfig from "@/config/siteConfig";

export const metadata: Metadata = {
  title: `${siteConfig.appName} — ${siteConfig.tagline}`,
  description:
    "Sistem Informasi & POS Depot Kayu Hutan Palembang: Meranti Merah, Ulin, Gelam/Dolken rawa, Tembalun, Racuk, perhitungan kubikasi otomatis, cetak nota thermal/A4, dan pencatatan piutang tempo.",
  keywords: [
    "Depot Kayu Palembang",
    "RimbiPalembang",
    "Kayu Meranti Merah",
    "Kayu Ulin Palembang",
    "Kayu Gelam Dolken",
    "Kalkulator Kubikasi Kayu",
    "POS Depot Kayu",
    "Sumatera Selatan",
  ],
  authors: [{ name: "MZF" }],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body className="bg-stone-950 text-stone-100 antialiased font-sans">
        {children}
      </body>
    </html>
  );
}
