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
    <main className="dashboard-shell min-h-dvh bg-[#F7F6F2] text-[#111111]">
      <section className="dashboard-frame mx-auto grid min-h-dvh w-full max-w-[1800px] grid-cols-1 border border-[#111111]/15 bg-[#F7F6F2] shadow-[0_20px_50px_rgba(17,17,17,0.06)] lg:grid-cols-[220px_minmax(0,1fr)]">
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
        <section className="dashboard-content flex min-w-0 flex-col p-4 sm:p-5 lg:p-7">
          <header className="member-page-header">
            <div className="inline-flex items-center gap-2 text-sm text-[#727874]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF5C28]" />
              <span className="text-xs font-medium text-[#727874]">
                Halo, {user.name}
              </span>
            </div>
            <h1 className="mt-2 text-[1.65rem] font-extrabold tracking-tight text-[#19241F] sm:text-3xl">
              {activeTab === "courses" ? "Kelas Saya" : activeTab === "catalog" ? "Kelas & Paket" : "Galeri Gaya & Prompt"}
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#727874]">
              {activeTab === "courses"
                ? "Satu tempat untuk video, materi, dan semua ide yang siap kamu wujudkan."
                : activeTab === "catalog"
                ? "Temukan kelas berikutnya dan buka akses melalui pembayaran QRIS."
                : "Jelajahi contoh gaya visual dan salin prompt siap pakai dalam satu klik."}
            </p>
          </header>

          <div key={activeTab} className="dashboard-view mt-5 min-w-0">
            {activeTab !== "gallery" ? (
              <MemberCoursePlayer key={activeTab} view={activeTab} onBrowseCatalog={() => switchTab("catalog")} />
            ) : (
              <MemberGalleryView />
            )}
          </div>
        </section>
      </section>
    </main>
  );
}
