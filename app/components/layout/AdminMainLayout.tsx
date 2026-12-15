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
  { key: "orders", label: "Orders", hint: "Riwayat transaksi QRIS" },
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
    subtitle: "Pantau katalog course, galeri prompt, member aktif, dan pemasukan dalam satu layar.",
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
    subtitle: "Kelola daftar member, status akun, dan pemberian akses kelas.",
    panelTitle: "Member Directory",
    panelText: "Klik Beri Akses untuk langsung membuka kelas ke akun member.",
    badge: "Members",
  },
  orders: {
    title: "Orders & Revenue",
    subtitle: "Pantau transaksi checkout QRIS Sumopod, status bayar, dan auto-unlock kelas.",
    panelTitle: "Transaksi Terbaru",
    panelText: "Order yang lunas otomatis membuka akses course untuk member.",
    badge: "Sumopod Live",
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
    <main className="dashboard-shell min-h-dvh bg-[#F6F7F5] text-[#19241F]">
      <section className="dashboard-frame grid min-h-dvh w-full grid-cols-1 bg-[#F6F7F5] lg:grid-cols-[252px_minmax(0,1fr)]">
        <AdminSidebar
          activeTab={activeTab}
          items={adminSidebarItems}
          user={user}
          onLogout={onLogout}
        />

        <section className="dashboard-content flex min-w-0 flex-col px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          <div className="mx-auto w-full max-w-[1360px]">
            <header className="flex flex-col gap-4 border-b border-[#E4E9E0] pb-6 md:flex-row md:items-end md:justify-between">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-[#E4E9E0] bg-white px-3 py-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FF6935]" />
                  <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#5C6B61]">
                    Admin Workspace
                  </span>
                </div>
                <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#19241F] lg:text-3xl">
                  {content.title}
                </h1>
                <p className="mt-1.5 text-sm text-[#6E7872]">
                  {content.subtitle}
                </p>
              </div>

              {primaryAction && !primaryAction.hidden ? (
                <button
                  type="button"
                  onClick={primaryAction.onClick}
                  className="dashboard-primary-action shrink-0"
                >
                  {primaryAction.label}
                </button>
              ) : null}
            </header>

            {!hideTopToolbar ? (
              <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                {onSearchChange ? (
                  <label className="flex w-full max-w-md items-center gap-2.5 rounded-xl border border-[#E4E9E0] bg-white px-4 py-2.5 shadow-[0_2px_8px_rgba(25,36,31,0.03)] focus-within:border-[#8BA17B]">
                    <Search size={16} className="shrink-0 text-[#8B978F]" />
                    <input
                      type="text"
                      value={searchValue ?? ""}
                      onChange={(e) => onSearchChange(e.target.value)}
                      placeholder={searchPlaceholder}
                      className="w-full bg-transparent text-sm text-[#19241F] outline-none placeholder:text-[#8B978F]"
                    />
                  </label>
                ) : (
                  <div />
                )}

                {resolvedBadge ? (
                  <span className="inline-flex w-fit items-center rounded-full border border-[#DCE4D7] bg-[#EEF4EB] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#4E6B3C]">
                    {resolvedBadge}
                  </span>
                ) : null}
              </div>
            ) : null}

            {hidePanelWrapper ? (
              <div className="dashboard-view mt-6 min-w-0">{children}</div>
            ) : (
              <section className="dashboard-view mt-5 min-w-0 rounded-2xl border border-[#E4E9E0] bg-white p-5 shadow-[0_4px_18px_rgba(36,53,34,0.04)] sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E9E0] pb-4">
                  <div>
                    <h2 className="text-base font-extrabold text-[#19241F]">
                      {content.panelTitle}
                    </h2>
                    {content.panelText ? (
                      <p className="mt-0.5 text-xs text-[#6E7872]">
                        {content.panelText}
                      </p>
                    ) : null}
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF4EB] px-3 py-1 text-[11px] font-bold text-[#4E6B3C]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" />
                    Live Data
                  </span>
                </div>

                {children ? (
                  <div className="mt-4">{children}</div>
                ) : (
                  <p className="mt-4 text-sm text-[#6E7872]">
                    Konten untuk tab{" "}
                    <span className="font-bold text-[#19241F]">
                      {content.title}
                    </span>{" "}
                    akan segera hadir.
                  </p>
                )}
              </section>
            )}
          </div>
        </section>
      </section>
    </main>
  );
}
