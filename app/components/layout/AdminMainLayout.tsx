"use client";

import type React from "react";
import { Search } from "lucide-react";
import AdminSidebar, { type AdminTab } from "@/app/components/layout/AdminSidebar";

export const adminSidebarItems: Array<{
  key: AdminTab;
  label: string;
  hint: string;
}> = [
  { key: "overview", label: "Overview", hint: "Ringkasan & KPI studio" },
  { key: "products", label: "Products", hint: "Course & produk digital" },
  { key: "gallery", label: "Galeri Prompt", hint: "Contoh gaya & prompt salin" },
  { key: "users", label: "Users", hint: "Member & akses kelas" },
  { key: "orders", label: "Orders", hint: "Riwayat transaksi" },
  { key: "sessions", label: "Sessions", hint: "Kelas & jadwal live" },
];

const tabCopy: Record<
  AdminTab,
  {
    title: string;
    subtitle: string;
    panelTitle: string;
    panelText: string;
    badge: string;
  }
> = {
  overview: {
    title: "Studio Overview",
    subtitle: "Pantau katalog course, galeri prompt, dan member aktif dalam satu layar.",
    panelTitle: "Ringkasan Studio",
    panelText: "Data langsung dari backend MariaDB.",
    badge: "Live Studio",
  },
  products: {
    title: "Products & Courses",
    subtitle: "Kelola katalog course, modul, lesson video/PDF/file skill, dan harga.",
    panelTitle: "Digital Products",
    panelText: "Klik baris produk untuk membuka editor modul & lesson.",
    badge: "Catalog",
  },
  gallery: {
    title: "Galeri Prompt",
    subtitle: "Kelola koleksi contoh gaya (gambar/video) beserta prompt siap salin untuk member.",
    panelTitle: "Prompt & Style Library",
    panelText: "Atur kategori, preview media B2, dan akses teaser atau khusus member.",
    badge: "Prompt Library",
  },
  users: {
    title: "Users & Members",
    subtitle: "Kelola daftar member, status akun, dan akses kelas.",
    panelTitle: "Member Directory",
    panelText: "",
    badge: "Members",
  },
  orders: {
    title: "Orders",
    subtitle: "Lihat status pembayaran dan pengiriman akses.",
    panelTitle: "Latest Orders",
    panelText: "Integrasi payment / pencatatan order bisa disambungkan di sini.",
    badge: "Coming Soon",
  },
  sessions: {
    title: "Sessions",
    subtitle: "Monitor kelas live, rekaman, dan peserta.",
    panelTitle: "Upcoming Sessions",
    panelText: "Jadwal sesi mentoring dan webinar mingguan.",
    badge: "Coming Soon",
  },
};

interface Props {
  activeTab: AdminTab;
  user: {
    name: string;
    email: string;
    role: "user" | "admin";
  };
  onLogout: () => void;
  children?: React.ReactNode;
  hideTopToolbar?: boolean;
  hidePanelWrapper?: boolean;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  badgeText?: string;
  primaryAction?: {
    label: string;
    onClick: () => void;
    hidden?: boolean;
  };
}

export default function AdminMainLayout({
  activeTab,
  user,
  onLogout,
  children,
  primaryAction,
  hideTopToolbar = false,
  hidePanelWrapper = false,
  searchValue,
  onSearchChange,
  searchPlaceholder = "Cari data...",
  badgeText,
}: Props) {
  const content = tabCopy[activeTab];
  const resolvedBadge = badgeText ?? content.badge;

  return (
    <main className="min-h-screen bg-[#F7F6F2] px-3 py-3 text-[#111111] md:px-6 md:py-5">
      <section className="mx-auto grid min-h-[calc(100vh-40px)] w-full max-w-[1640px] grid-cols-1 overflow-hidden rounded-3xl border border-[#111111]/15 bg-[#F7F6F2] shadow-[0_20px_50px_rgba(17,17,17,0.06)] md:grid-cols-[270px_minmax(0,1fr)]">
        <AdminSidebar
          activeTab={activeTab}
          items={adminSidebarItems}
          user={user}
          onLogout={onLogout}
        />

        <section className="flex min-w-0 flex-col p-5 md:p-8">
          <header className="flex flex-col gap-4 border-b border-[#111111]/12 pb-6 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#111111]/15 bg-white px-3 py-1">
                <span className="h-1.5 w-1.5 rounded-full bg-[#FF5C28]" />
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#52524C]">
                  Admin Workspace
                </span>
              </div>
              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#111111] md:text-4xl">
                {content.title}
              </h1>
              <p className="mt-1.5 text-sm text-[#52524C]">{content.subtitle}</p>
            </div>

            {primaryAction && !primaryAction.hidden ? (
              <button
                type="button"
                onClick={primaryAction.onClick}
                className="inline-flex items-center justify-center rounded-full border-2 border-[#111111] bg-[#FF5C28] px-5 py-2.5 text-sm font-extrabold text-white shadow-[3px_3px_0px_#111111] transition hover:-translate-y-0.5 hover:bg-[#E24A19] active:translate-y-0"
              >
                {primaryAction.label}
              </button>
            ) : null}
          </header>

          {!hideTopToolbar ? (
            <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              {onSearchChange ? (
                <label className="flex w-full max-w-md items-center gap-2.5 rounded-full border border-[#111111]/15 bg-white px-4 py-2.5 focus-within:border-[#111111]">
                  <Search size={16} className="shrink-0 text-[#85857D]" />
                  <input
                    type="text"
                    value={searchValue ?? ""}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder={searchPlaceholder}
                    className="w-full bg-transparent text-sm text-[#111111] outline-none placeholder:text-[#85857D]"
                  />
                </label>
              ) : (
                <div />
              )}

              {resolvedBadge ? (
                <span className="inline-flex w-fit items-center rounded-full border border-[#111111]/15 bg-white px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[#111111]">
                  {resolvedBadge}
                </span>
              ) : null}
            </div>
          ) : null}

          {hidePanelWrapper ? (
            <div className="mt-6">{children}</div>
          ) : (
            <section className="mt-6 rounded-2xl border border-[#111111]/15 bg-white p-5 md:p-6">
              <div className="flex items-center justify-between border-b border-[#111111]/10 pb-4">
                <div>
                  <h2 className="text-lg font-extrabold text-[#111111]">
                    {content.panelTitle}
                  </h2>
                  {content.panelText ? (
                    <p className="mt-0.5 text-xs text-[#6B6B63]">
                      {content.panelText}
                    </p>
                  ) : null}
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F6F2] px-3 py-1 text-[11px] font-semibold text-[#52524C]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" />
                  Live Data
                </span>
              </div>

              {children ? (
                <div className="mt-4">{children}</div>
              ) : (
                <p className="mt-4 text-sm text-[#6B6B63]">
                  Konten untuk tab{" "}
                  <span className="font-bold text-[#111111]">
                    {content.title}
                  </span>{" "}
                  akan segera hadir.
                </p>
              )}
            </section>
          )}
        </section>
      </section>
    </main>
  );
}
