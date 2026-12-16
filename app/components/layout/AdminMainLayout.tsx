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
  { key: "agents", label: "AI Agents", hint: "Koneksi & izin agent" },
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
  agents: { title: "AI Agents", subtitle: "Hubungkan client AI dan kelola izin akses aplikasi.", panelTitle: "Koneksi agent", panelText: "Persetujuan dan akses setiap koneksi ada dalam kendalimu.", badge: "Integrations" },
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
    <main className="dashboard-shell min-h-dvh bg-[#101010] text-[#F5F5F5]">
      <section className="dashboard-frame grid min-h-dvh w-full grid-cols-1 bg-[#101010] lg:grid-cols-[252px_minmax(0,1fr)]">
        <AdminSidebar
          activeTab={activeTab}
          items={adminSidebarItems}
          user={user}
          onLogout={onLogout}
        />

        <section className="dashboard-content flex min-w-0 flex-col px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          <div className="mx-auto w-full max-w-[1360px]">
            <header className="flex flex-col gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end md:justify-between">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-[#9B5CFF]/40 bg-[#9B5CFF]/15 px-3 py-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D7FF00]" />
                  <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#E7D9FF]">
                    NO FACE LAB • Admin
                  </span>
                </div>
                <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#F5F5F5] lg:text-3xl">
                  {content.title}
                </h1>
                <p className="mt-1.5 text-sm text-[#A1A1AA]">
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
                  <div className="relative w-full max-w-md">
                    <Search
                      size={16}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A]"
                    />
                    <input
                      type="text"
                      data-dashboard-search
                      aria-label="Cari data admin"
                      value={searchValue ?? ""}
                      onChange={(e) => onSearchChange(e.target.value)}
                      placeholder={searchPlaceholder}
                      className="w-full rounded-xl border border-white/12 bg-[#0E0E13] py-2.5 pl-10 pr-4 text-sm text-[#F5F5F5] outline-none transition placeholder:text-[#71717A] focus:border-[#D7FF00]"
                    />
                  </div>
                ) : (
                  <div />
                )}

                {resolvedBadge ? (
                  <span className="inline-flex w-fit items-center rounded-full border border-[#D7FF00]/35 bg-[#D7FF00]/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#D7FF00]">
                    {resolvedBadge}
                  </span>
                ) : null}
              </div>
            ) : null}

            {hidePanelWrapper ? (
              <div className="dashboard-view mt-6 min-w-0">{children}</div>
            ) : (
              <section className="dashboard-view mt-5 min-w-0 rounded-2xl border border-white/10 bg-[#16161D] p-5 shadow-[0_12px_36px_rgba(0,0,0,0.5)] sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                  <div>
                    <h2 className="text-base font-extrabold text-[#F5F5F5]">
                      {content.panelTitle}
                    </h2>
                    {content.panelText ? (
                      <p className="mt-0.5 text-xs text-[#A1A1AA]">
                        {content.panelText}
                      </p>
                    ) : null}
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D7FF00]/30 bg-[#D7FF00]/10 px-3 py-1 text-[11px] font-bold text-[#D7FF00]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#D7FF00]" />
                    Live Data
                  </span>
                </div>

                {children ? (
                  <div className="mt-4">{children}</div>
                ) : (
                  <p className="mt-4 text-sm text-[#A1A1AA]">
                    Konten untuk tab{" "}
                    <span className="font-bold text-[#F5F5F5]">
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
