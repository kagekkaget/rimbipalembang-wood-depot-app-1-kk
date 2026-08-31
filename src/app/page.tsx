"use client";

import React, { useState, useEffect, useCallback } from "react";
import Header, { NavTab } from "@/components/Header";
import DashboardTab from "@/components/DashboardTab";
import TimberStockTab, { Timber } from "@/components/TimberStockTab";
import PosTab from "@/components/PosTab";
import DebtTab from "@/components/DebtTab";
import DocumentationTab from "@/components/DocumentationTab";
import CalculatorModal from "@/components/CalculatorModal";
import LoginModal from "@/components/LoginModal";
import InvoicePrintModal from "@/components/InvoicePrintModal";
import TrakteerWidget from "@/components/TrakteerWidget";
import Footer from "@/components/Footer";

export default function Home() {
  const [activeTab, setActiveTab] = useState<NavTab>("dashboard");
  const [user, setUser] = useState<{ id: number; username: string; role: string; name: string } | null>(null);

  // Modals state
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isCalculatorModalOpen, setIsCalculatorModalOpen] = useState(false);
  const [printedTransaction, setPrintedTransaction] = useState<any>(null);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [trakteerExternalTrigger, setTrakteerExternalTrigger] = useState(false);

  // App Data State
  const [timbers, setTimbers] = useState<Timber[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loadingTimbers, setLoadingTimbers] = useState(false);

  // 1. Fetch Auth State
  const checkAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      if (data.authenticated && data.user) {
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    }
  }, []);

  // 2. Fetch Timbers
  const fetchTimbers = useCallback(async () => {
    setLoadingTimbers(true);
    try {
      const res = await fetch("/api/timbers");
      const data = await res.json();
      if (data.success) {
        setTimbers(data.data);
      }
    } catch (err) {
      console.error("Gagal mengambil data kayu:", err);
    } finally {
      setLoadingTimbers(false);
    }
  }, []);

  // 3. Fetch Analytics
  const fetchAnalytics = useCallback(async () => {
    try {
      const res = await fetch("/api/analytics");
      const data = await res.json();
      if (data.success) {
        setAnalytics(data);
      }
    } catch (err) {
      console.error("Gagal mengambil data analitik:", err);
    }
  }, []);

  // Initial Data Load
  useEffect(() => {
    checkAuth();
    fetchTimbers();
    fetchAnalytics();
  }, [checkAuth, fetchTimbers, fetchAnalytics]);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setUser(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleTransactionSuccess = (tx: any) => {
    fetchTimbers();
    fetchAnalytics();
  };

  const handleOpenPrintModal = (tx: any) => {
    setPrintedTransaction(tx);
    setIsPrintModalOpen(true);
  };

  const lowStockCount = analytics?.summary?.lowStockCount || 0;

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col selection:bg-amber-500 selection:text-black">
      {/* Header & Navigation */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        onOpenLogin={() => setIsLoginOpen(true)}
        onLogout={handleLogout}
        lowStockCount={lowStockCount}
        openCalculatorModal={() => setIsCalculatorModalOpen(true)}
      />

      {/* Main Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12">
        {activeTab === "dashboard" && (
          <DashboardTab
            summary={analytics?.summary || null}
            lowStockItems={analytics?.lowStockItems || []}
            dailyTrend={analytics?.dailyTrend || []}
            topSelling={analytics?.topSelling || []}
            setActiveTab={setActiveTab}
            openCalculatorModal={() => setIsCalculatorModalOpen(true)}
          />
        )}

        {activeTab === "timbers" && (
          <TimberStockTab
            timbers={timbers}
            loading={loadingTimbers}
            onRefresh={() => {
              fetchTimbers();
              fetchAnalytics();
            }}
          />
        )}

        {activeTab === "pos" && (
          <PosTab
            timbers={timbers}
            onTransactionSuccess={handleTransactionSuccess}
            openPrintModal={handleOpenPrintModal}
            cashierUser={user}
          />
        )}

        {activeTab === "debts" && (
          <DebtTab
            onPaymentSuccess={() => {
              fetchAnalytics();
            }}
            openPrintModal={handleOpenPrintModal}
          />
        )}

        {activeTab === "calculator" && (
          <div className="py-2">
            <DocumentationTab />
          </div>
        )}

        {activeTab === "docs" && <DocumentationTab />}
      </main>

      {/* Footer */}
      <Footer
        onOpenDocs={() => setActiveTab("docs")}
        onOpenTrakteer={() => setTrakteerExternalTrigger(true)}
      />

      {/* Floating Trakteer Support Widget */}
      <TrakteerWidget
        externalOpenTrigger={trakteerExternalTrigger}
        onCloseExternal={() => setTrakteerExternalTrigger(false)}
      />

      {/* Quick Calculator Modal */}
      <CalculatorModal
        isOpen={isCalculatorModalOpen}
        onClose={() => setIsCalculatorModalOpen(false)}
      />

      {/* Staff Login Modal */}
      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onSuccess={(loggedUser) => {
          setUser(loggedUser);
          setIsLoginOpen(false);
        }}
      />

      {/* Printable Invoice / Thermal Receipt Modal */}
      <InvoicePrintModal
        isOpen={isPrintModalOpen}
        onClose={() => {
          setIsPrintModalOpen(false);
          setPrintedTransaction(null);
        }}
        transaction={printedTransaction}
      />
    </div>
  );
}
