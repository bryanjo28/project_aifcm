"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BookOpen, LogOut, Shield, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { getCsrfToken } from "@/lib/csrf";
import MemberCoursePlayer from "./MemberCoursePlayer";
import MemberGalleryView from "./MemberGalleryView";

type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  isActive: boolean;
};

type MemberTab = "courses" | "gallery";

export default function UserPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState<MemberTab>("courses");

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
    <main className="min-h-screen bg-[#F7F6F2] px-3 py-3 text-[#111111] md:px-6 md:py-5">
      <section className="mx-auto grid min-h-[calc(100vh-40px)] w-full max-w-[1640px] grid-cols-1 overflow-hidden rounded-3xl border border-[#111111]/15 bg-[#F7F6F2] shadow-[0_20px_50px_rgba(17,17,17,0.06)] md:grid-cols-[260px_minmax(0,1fr)]">
        {/* Member Sidebar */}
        <aside className="flex h-full flex-col border-b border-[#111111]/12 bg-white p-5 md:border-b-0 md:border-r md:p-6">
          <div className="border-b border-[#111111]/10 pb-5">
            <div className="flex items-center gap-2">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#FF5C28]" />
              <p className="text-xs font-extrabold tracking-[0.22em] text-[#111111]">
                MEMBER AREA
              </p>
            </div>
            <p className="mt-1.5 text-xs font-medium text-[#6B6B63]">
              Kelas Video & Galeri Prompt
            </p>
          </div>

          <nav className="mt-5 space-y-1.5">
            <button
              type="button"
              onClick={() => setActiveTab("courses")}
              className={`flex w-full items-start gap-3 rounded-2xl border px-3.5 py-3 text-left transition ${
                activeTab === "courses"
                  ? "border-[#111111] bg-[#111111] text-white shadow-[3px_3px_0px_#FF5C28]"
                  : "border-transparent text-[#111111] hover:border-[#111111]/15 hover:bg-[#F7F6F2]"
              }`}
            >
              <span
                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                  activeTab === "courses"
                    ? "bg-[#FF5C28] text-white"
                    : "bg-[#F2F0E8] text-[#111111]"
                }`}
              >
                <BookOpen size={16} />
              </span>
              <div>
                <p className="text-sm font-bold">Kelas Saya</p>
                <p
                  className={`mt-0.5 text-xs ${
                    activeTab === "courses" ? "text-white/70" : "text-[#6B6B63]"
                  }`}
                >
                  Video, PDF & File Skill
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("gallery")}
              className={`flex w-full items-start gap-3 rounded-2xl border px-3.5 py-3 text-left transition ${
                activeTab === "gallery"
                  ? "border-[#111111] bg-[#111111] text-white shadow-[3px_3px_0px_#FF5C28]"
                  : "border-transparent text-[#111111] hover:border-[#111111]/15 hover:bg-[#F7F6F2]"
              }`}
            >
              <span
                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                  activeTab === "gallery"
                    ? "bg-[#FF5C28] text-white"
                    : "bg-[#F2F0E8] text-[#111111]"
                }`}
              >
                <Sparkles size={16} />
              </span>
              <div>
                <p className="text-sm font-bold">Galeri Prompt</p>
                <p
                  className={`mt-0.5 text-xs ${
                    activeTab === "gallery" ? "text-white/70" : "text-[#6B6B63]"
                  }`}
                >
                  Contoh gaya siap salin
                </p>
              </div>
            </button>

            {user.role === "admin" ? (
              <Link
                href="/admin?tab=overview"
                className="flex w-full items-center gap-2.5 rounded-2xl border border-[#FFD4C6] bg-[#FFF0EB] px-3.5 py-2.5 text-xs font-extrabold text-[#FF5C28] transition hover:border-[#FF5C28]"
              >
                <Shield size={15} />
                Kembali ke Admin Panel
              </Link>
            ) : null}
          </nav>

          <div className="mt-auto space-y-3 pt-6">
            <div className="rounded-2xl border border-[#111111]/12 bg-[#F7F6F2] p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-sm font-bold text-[#111111]">
                  {user.name}
                </p>
                <span className="shrink-0 rounded-full bg-[#111111] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-white">
                  {user.role}
                </span>
              </div>
              <p className="mt-1.5 truncate text-xs text-[#6B6B63]">
                {user.email}
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#111111]/15 bg-white px-4 py-2.5 text-sm font-bold text-[#111111] transition hover:border-[#111111] hover:bg-[#111111] hover:text-white"
            >
              <LogOut size={15} />
              Logout
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <section className="flex min-w-0 flex-col p-5 md:p-8">
          <header className="border-b border-[#111111]/12 pb-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#111111]/15 bg-white px-3 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF5C28]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#52524C]">
                Halo, {user.name}
              </span>
            </div>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#111111] md:text-4xl">
              {activeTab === "courses" ? "Kelas & Materi Belajar" : "Galeri Gaya & Prompt"}
            </h1>
            <p className="mt-1.5 text-sm text-[#52524C]">
              {activeTab === "courses"
                ? "Tonton video kelas, baca modul PDF, dan download file skill/template langsung dari dashboard."
                : "Jelajahi contoh gaya visual dan salin prompt siap pakai dalam satu klik."}
            </p>
          </header>

          <div className="mt-6">
            {activeTab === "courses" ? (
              <MemberCoursePlayer />
            ) : (
              <MemberGalleryView />
            )}
          </div>
        </section>
      </section>
    </main>
  );
}
