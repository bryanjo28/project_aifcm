"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BookOpen, Shield, ShoppingBag, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { getCsrfToken } from "@/lib/csrf";
import DashboardSidebar from "@/app/components/layout/DashboardSidebar";
import MemberCoursePlayer from "./MemberCoursePlayer";
import MemberGalleryView from "./MemberGalleryView";

type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  isActive: boolean;
};

type MemberTab = "courses" | "catalog" | "gallery";

export default function UserPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState<MemberTab>("courses");

  const switchTab = (tab: MemberTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BYPASS_DASHBOARD_AUTH === "true") {
      setUser({
        id: "dev-bypass",
        name: "Dev User",
        email: "dev@local",
        role: "admin",
        isActive: true,
      });
      setCheckingAuth(false);
      return;
    }

    const checkAuth = async () => {
      try {
        const apiBaseUrl =
          process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
          "http://localhost:4000";

        const response = await fetch(`${apiBaseUrl}/api/v1/user/me`, {
          method: "GET",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          cache: "no-store",
        });

        const result = (await response.json()) as {
          ok: boolean;
          data?: AuthUser;
        };
        if (!response.ok || !result.data) {
          throw new Error("Silakan login dulu.");
        }

        setUser(result.data);
      } catch {
        toast.error("Silakan login dulu.");
        router.replace("/login");
      } finally {
        setCheckingAuth(false);
      }
    };

    void checkAuth();
  }, [router]);

  const handleLogout = async () => {
    try {
      const apiBaseUrl =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
        "http://localhost:4000";

      await fetch(`${apiBaseUrl}/api/v1/user/logout`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "x-csrf-token": getCsrfToken(),
        },
      });
    } finally {
      toast.success("Kamu sudah logout.");
      router.push("/login");
    }
  };

  if (checkingAuth) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F6F2] px-6 text-[#111111]">
        <p className="text-sm font-bold text-[#52524C]">
          Memeriksa sesi login...
        </p>
      </main>
    );
  }

  if (!user) return null;

  return (
    <main className="dashboard-shell min-h-dvh bg-[#F6F7F5] text-[#19241F]">
      <section className="dashboard-frame grid min-h-dvh w-full grid-cols-1 bg-[#F6F7F5] lg:grid-cols-[252px_minmax(0,1fr)]">
        <DashboardSidebar user={user} onLogout={handleLogout}>
          <nav aria-label="Menu member" className="sidebar-nav">
            <p className="sidebar-nav-caption" data-sidebar-label>EXPLORE & LEARN</p>
            {[
              { key: "courses" as const, label: "Kelas Saya", hint: "Lanjutkan perjalanan belajarmu", icon: BookOpen },
              { key: "catalog" as const, label: "Kelas & Paket", hint: "Temukan skill berikutnya", icon: ShoppingBag },
              { key: "gallery" as const, label: "Galeri Prompt", hint: "Inspirasi untuk karya barumu", icon: Sparkles },
            ].map(({ key, label, hint, icon: Icon }) => (
              <button key={key} type="button" data-nav-item aria-label={label} title={label}
                aria-current={activeTab === key ? "page" : undefined}
                className="sidebar-nav-item" onClick={() => switchTab(key)}>
                <span className="sidebar-nav-icon"><Icon size={19} aria-hidden="true" /></span>
                <span data-sidebar-label className="min-w-0 text-left"><strong>{label}</strong><small>{hint}</small></span>
              </button>
            ))}
            {user.role === "admin" ? (
              <Link href="/admin?tab=overview" className="sidebar-nav-item sidebar-admin-link" data-nav-item aria-label="Admin Panel" title="Admin Panel">
                <span className="sidebar-nav-icon"><Shield size={18} aria-hidden="true" /></span>
                <span data-sidebar-label><strong>Admin Panel</strong></span>
              </Link>
            ) : null}
          </nav>
        </DashboardSidebar>

        {/* Main Content */}
        <section className="dashboard-content flex min-w-0 flex-col px-4 pb-24 pt-6 sm:px-6 lg:px-10 lg:py-8">
          <div className="mx-auto w-full max-w-[1280px]">
            <header className="flex flex-col gap-3 border-b border-[#E4E9E0] pb-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-[#E4E9E0] bg-white px-3 py-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FF6935]" />
                  <span className="text-[11px] font-semibold text-[#5C6B61]">
                    Halo, {user.name}
                  </span>
                </div>
                <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#19241F] sm:text-3xl">
                  {activeTab === "courses"
                    ? "Kelas Saya"
                    : activeTab === "catalog"
                      ? "Kelas & Paket"
                      : "Galeri Gaya & Prompt"}
                </h1>
                <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-[#6E7872]">
                  {activeTab === "courses"
                    ? "Satu tempat untuk video praktik, file skill .zip, dan semua karya yang siap kamu wujudkan."
                    : activeTab === "catalog"
                      ? "Pilih kelas Motion 3D yang cocok buatmu dan buka akses instan lewat pembayaran QRIS."
                      : "Jelajahi contoh gaya visual dan salin prompt siap pakai dalam satu klik."}
                </p>
              </div>

              {activeTab !== "catalog" ? (
                <button
                  type="button"
                  onClick={() => switchTab("catalog")}
                  className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#E4E9E0] bg-white px-4 py-2 text-xs font-bold text-[#19241F] shadow-[0_2px_8px_rgba(25,36,31,0.04)] transition hover:border-[#BFCDB5] hover:bg-[#EEF4EB]"
                >
                  <ShoppingBag size={14} className="text-[#FF6935]" />
                  Lihat Katalog Kelas
                </button>
              ) : null}
            </header>

            <div key={activeTab} className="dashboard-view mt-6 min-w-0">
              {activeTab !== "gallery" ? (
                <MemberCoursePlayer
                  key={activeTab}
                  view={activeTab}
                  onBrowseCatalog={() => switchTab("catalog")}
                  onBrowseGallery={() => switchTab("gallery")}
                />
              ) : (
                <MemberGalleryView />
              )}
            </div>
          </div>
        </section>
      </section>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Navigasi cepat mobile"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E4E9E0] bg-white/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-8px_24px_rgba(25,36,31,0.06)] backdrop-blur-xl lg:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-3 gap-1">
          {[
            { key: "courses" as const, label: "Kelas Saya", icon: BookOpen },
            { key: "catalog" as const, label: "Paket", icon: ShoppingBag },
            { key: "gallery" as const, label: "Galeri", icon: Sparkles },
          ].map(({ key, label, icon: Icon }) => {
            const isActive = activeTab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => switchTab(key)}
                aria-current={isActive ? "page" : undefined}
                className={`flex flex-col items-center justify-center gap-1 rounded-2xl py-2 text-[11px] font-bold transition ${
                  isActive
                    ? "bg-[#FFF3EE] text-[#FF6935]"
                    : "text-[#6E7872] hover:bg-[#F6F7F5] hover:text-[#19241F]"
                }`}
              >
                <Icon size={18} strokeWidth={isActive ? 2.4 : 1.9} aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </main>
  );
}
