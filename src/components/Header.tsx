"use client";

import React from "react";
import siteConfig from "@/config/siteConfig";
import {
  LayoutDashboard,
  TreePine,
  ShoppingCart,
  ReceiptText,
  Calculator,
  BookOpen,
  User,
  LogOut,
  Clock,
  MapPin,
  Phone,
  ShieldCheck,
} from "lucide-react";

export type NavTab = "dashboard" | "timbers" | "pos" | "debts" | "calculator" | "docs";

interface HeaderProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  user: { id: number; username: string; role: string; name: string } | null;
  onOpenLogin: () => void;
  onLogout: () => void;
  lowStockCount: number;
  openCalculatorModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  user,
  onOpenLogin,
  onLogout,
  lowStockCount,
  openCalculatorModal,
}) => {
  return (
    <header className="bg-gradient-to-b from-stone-900 via-stone-900 to-stone-950 text-white shadow-xl border-b border-stone-800 sticky top-0 z-30">
      {/* Top Banner Info Depot */}
      <div className="bg-amber-950/80 border-b border-amber-800/40 text-amber-200 text-xs px-4 py-1.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-4 flex-wrap">
          <span className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="truncate max-w-xs md:max-w-md">{siteConfig.address.full}</span>
          </span>
          <span className="hidden sm:flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>{siteConfig.contact.operationalHours}</span>
          </span>
        </div>
        <div className="flex items-center gap-3 ml-auto text-stone-300">
          <a
            href={`https://wa.me/${siteConfig.contact.whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 hover:text-emerald-400 transition"
          >
            <Phone className="w-3.5 h-3.5 text-emerald-400" />
            <span>WA: {siteConfig.contact.whatsappFormatted}</span>
          </a>
          <span className="hidden md:inline text-stone-500">•</span>
          <span className="hidden md:inline-flex items-center gap-1 text-emerald-400">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Sistem Terenkripsi & Anti-Cracker</span>
          </span>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20 gap-4">
          {/* Logo & Name */}
          <div
            onClick={() => setActiveTab("dashboard")}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-600 via-amber-700 to-amber-900 p-0.5 shadow-lg shadow-amber-900/30 flex items-center justify-center text-white ring-2 ring-amber-500/30 group-hover:scale-105 transition duration-200">
              <TreePine className="w-6 h-6 text-amber-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl md:text-2xl font-black tracking-tight text-white group-hover:text-amber-400 transition">
                  {siteConfig.appName}
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Palembang
                </span>
              </div>
              <p className="text-xs text-stone-400 hidden sm:block">
                Sistem Informasi & POS Depot Kayu Hutan Terpadu
              </p>
            </div>
          </div>

          {/* Navigation Tabs (Desktop) */}
          <nav className="hidden lg:flex items-center gap-1 bg-stone-800/80 p-1.5 rounded-xl border border-stone-700/60 shadow-inner">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition ${
                activeTab === "dashboard"
                  ? "bg-amber-600 text-white shadow-md shadow-amber-600/30"
                  : "text-stone-300 hover:text-white hover:bg-stone-700/60"
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => setActiveTab("timbers")}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition relative ${
                activeTab === "timbers"
                  ? "bg-amber-600 text-white shadow-md shadow-amber-600/30"
                  : "text-stone-300 hover:text-white hover:bg-stone-700/60"
              }`}
            >
              <TreePine className="w-4 h-4" />
              <span>Stok Kayu</span>
              {lowStockCount > 0 && (
                <span className="ml-1 px-1.5 py-0.2 bg-red-500 text-white text-[10px] font-bold rounded-full animate-pulse">
                  {lowStockCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab("pos")}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition ${
                activeTab === "pos"
                  ? "bg-amber-600 text-white shadow-md shadow-amber-600/30"
                  : "text-stone-300 hover:text-white hover:bg-stone-700/60"
              }`}
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Kasir POS</span>
            </button>

            <button
              onClick={() => setActiveTab("debts")}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition ${
                activeTab === "debts"
                  ? "bg-amber-600 text-white shadow-md shadow-amber-600/30"
                  : "text-stone-300 hover:text-white hover:bg-stone-700/60"
              }`}
            >
              <ReceiptText className="w-4 h-4" />
              <span>Piutang / Tempo</span>
            </button>

            <button
              onClick={() => setActiveTab("calculator")}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition ${
                activeTab === "calculator"
                  ? "bg-amber-600 text-white shadow-md shadow-amber-600/30"
                  : "text-stone-300 hover:text-white hover:bg-stone-700/60"
              }`}
            >
              <Calculator className="w-4 h-4" />
              <span>Kalkulator Kubikasi</span>
            </button>

            <button
              onClick={() => setActiveTab("docs")}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition ${
                activeTab === "docs"
                  ? "bg-amber-600 text-white shadow-md shadow-amber-600/30"
                  : "text-stone-300 hover:text-white hover:bg-stone-700/60"
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Dokumentasi</span>
            </button>
          </nav>

          {/* User Auth & Quick Calculator Button */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={openCalculatorModal}
              title="Buka Kalkulator Kubikasi Cepat"
              className="hidden sm:flex items-center gap-1.5 px-3 py-2 bg-stone-800 hover:bg-stone-700 text-amber-300 hover:text-amber-200 border border-stone-700 rounded-lg text-xs font-semibold transition"
            >
              <Calculator className="w-4 h-4" />
              <span>Hitung Cepat</span>
            </button>

            {user ? (
              <div className="flex items-center gap-2 bg-stone-800/90 border border-stone-700/80 rounded-xl px-2.5 py-1.5">
                <div className="w-7 h-7 rounded-lg bg-emerald-600/30 text-emerald-400 flex items-center justify-center text-xs font-bold border border-emerald-500/30">
                  <User className="w-3.5 h-3.5" />
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-xs font-bold text-stone-200 leading-tight truncate max-w-[120px]">
                    {user.name}
                  </p>
                  <p className="text-[10px] text-amber-400 capitalize">{user.role}</p>
                </div>
                <button
                  onClick={onLogout}
                  title="Keluar / Logout"
                  className="p-1.5 hover:bg-stone-700 text-stone-400 hover:text-red-400 rounded-lg transition"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenLogin}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white rounded-xl text-xs font-bold shadow-md shadow-amber-900/40 transition active:scale-95"
              >
                <User className="w-4 h-4" />
                <span>Masuk Petugas</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile Navigation Scrollable Bar */}
        <div className="lg:hidden flex items-center gap-1 overflow-x-auto py-2.5 border-t border-stone-800 no-scrollbar">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 ${
              activeTab === "dashboard" ? "bg-amber-600 text-white" : "text-stone-300 bg-stone-800"
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Dashboard</span>
          </button>
          <button
            onClick={() => setActiveTab("timbers")}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 relative ${
              activeTab === "timbers" ? "bg-amber-600 text-white" : "text-stone-300 bg-stone-800"
            }`}
          >
            <TreePine className="w-3.5 h-3.5" />
            <span>Stok Kayu</span>
            {lowStockCount > 0 && (
              <span className="px-1 bg-red-500 text-white text-[9px] rounded-full">
                {lowStockCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab("pos")}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 ${
              activeTab === "pos" ? "bg-amber-600 text-white" : "text-stone-300 bg-stone-800"
            }`}
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>Kasir POS</span>
          </button>
          <button
            onClick={() => setActiveTab("debts")}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 ${
              activeTab === "debts" ? "bg-amber-600 text-white" : "text-stone-300 bg-stone-800"
            }`}
          >
            <ReceiptText className="w-3.5 h-3.5" />
            <span>Piutang</span>
          </button>
          <button
            onClick={() => setActiveTab("calculator")}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 ${
              activeTab === "calculator" ? "bg-amber-600 text-white" : "text-stone-300 bg-stone-800"
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>Kalkulator</span>
          </button>
          <button
            onClick={() => setActiveTab("docs")}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 ${
              activeTab === "docs" ? "bg-amber-600 text-white" : "text-stone-300 bg-stone-800"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Dokumentasi</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
