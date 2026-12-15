"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  FolderPlus,
  Package,
  Receipt,
  RefreshCw,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import type { Product } from "./products/types";

type OverviewStats = {
  totalProducts: number;
  activeProducts: number;
  totalUsers: number;
  totalGallery: number;
  galleryCategories: number;
  totalRevenue: number;
  paidOrders: number;
  recentProducts: Product[];
};

type Props = {
  onCreateProduct: () => void;
  onOpenGalleryCreate: () => void;
};

export default function OverviewPanel({
  onCreateProduct,
  onOpenGalleryCreate,
}: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<OverviewStats>({
    totalProducts: 0,
    activeProducts: 0,
    totalUsers: 0,
    totalGallery: 0,
    galleryCategories: 0,
    totalRevenue: 0,
    paidOrders: 0,
    recentProducts: [],
  });

  const loadOverview = async () => {
    setLoading(true);
    try {
      const apiBaseUrl =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
        "http://localhost:4000";

      const [productsRes, usersRes, galleryRes, ordersRes] =
        await Promise.allSettled([
          fetch(`${apiBaseUrl}/api/v1/products?page=1&limit=5`, {
            credentials: "include",
            cache: "no-store",
          }),
          fetch(`${apiBaseUrl}/api/v1/user?page=1&limit=5`, {
            credentials: "include",
            cache: "no-store",
          }),
          fetch(`${apiBaseUrl}/api/v1/gallery?page=1&limit=5`, {
            credentials: "include",
            cache: "no-store",
          }),
          fetch(`${apiBaseUrl}/api/v1/orders`, {
            credentials: "include",
            cache: "no-store",
          }),
        ]);

      let totalProducts = 0;
      let activeProducts = 0;
      let recentProducts: Product[] = [];

      if (productsRes.status === "fulfilled" && productsRes.value.ok) {
        const json = (await productsRes.value.json()) as {
          data?: Product[];
          pagination?: { total?: number };
          meta?: { total?: number };
        };
        recentProducts = json.data ?? [];
        totalProducts =
          json.pagination?.total ?? json.meta?.total ?? recentProducts.length;
        activeProducts = recentProducts.filter(
          (item) => item.status === "active"
        ).length;
      }

      let totalUsers = 0;
      if (usersRes.status === "fulfilled" && usersRes.value.ok) {
        const json = (await usersRes.value.json()) as {
          data?: unknown[];
          pagination?: { total?: number };
          meta?: { total?: number };
        };
        totalUsers =
          json.pagination?.total ?? json.meta?.total ?? (json.data?.length ?? 0);
      }

      let totalGallery = 0;
      let galleryCategories = 0;
      if (galleryRes.status === "fulfilled" && galleryRes.value.ok) {
        const json = (await galleryRes.value.json()) as {
          data?: unknown[];
          categories?: string[];
          meta?: { total?: number };
        };
        totalGallery = json.meta?.total ?? (json.data?.length ?? 0);
        galleryCategories = json.categories?.length ?? 0;
      }

      let totalRevenue = 0;
      let paidOrders = 0;
      if (ordersRes.status === "fulfilled" && ordersRes.value.ok) {
        const json = (await ordersRes.value.json()) as {
          summary?: { total_revenue?: number; paid_orders?: number };
        };
        totalRevenue = json.summary?.total_revenue ?? 0;
        paidOrders = json.summary?.paid_orders ?? 0;
      }

      setStats({
        totalProducts,
        activeProducts,
        totalUsers,
        totalGallery,
        galleryCategories,
        totalRevenue,
        paidOrders,
        recentProducts,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadOverview();
  }, []);

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <article className="relative overflow-hidden rounded-2xl bg-[#19241F] p-5 text-white shadow-[0_12px_28px_rgba(25,36,31,0.16)]">
          <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-[#FF6935]/20 blur-2xl" />
          <div className="relative flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/65">
              Total Revenue
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF6935] text-white">
              <Wallet size={17} />
            </span>
          </div>
          <p className="relative mt-4 text-3xl font-extrabold tracking-tight">
            {loading ? "—" : `Rp ${stats.totalRevenue.toLocaleString("id-ID")}`}
          </p>
          <p className="relative mt-2 text-xs text-white/70">
            {loading ? "Memuat..." : `${stats.paidOrders} transaksi lunas`}
          </p>
        </article>

        <article className="rounded-2xl border border-[#E4E9E0] bg-white p-5 shadow-[0_3px_14px_rgba(36,53,34,0.03)] transition hover:border-[#BFCDB5]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#7B8779]">
              Products & Courses
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF3EE] text-[#FF6935]">
              <Package size={17} />
            </span>
          </div>
          <p className="mt-4 text-3xl font-extrabold tracking-tight text-[#19241F]">
            {loading ? "—" : stats.totalProducts}
          </p>
          <p className="mt-2 text-xs text-[#6E7872]">
            {loading ? "Memuat..." : `${stats.activeProducts} berstatus active`}
          </p>
        </article>

        <article className="rounded-2xl border border-[#E4E9E0] bg-white p-5 shadow-[0_3px_14px_rgba(36,53,34,0.03)] transition hover:border-[#BFCDB5]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#7B8779]">
              Galeri Prompt
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EEF4EB] text-[#4E6B3C]">
              <Sparkles size={17} />
            </span>
          </div>
          <p className="mt-4 text-3xl font-extrabold tracking-tight text-[#19241F]">
            {loading ? "—" : stats.totalGallery}
          </p>
          <p className="mt-2 text-xs text-[#6E7872]">
            {loading
              ? "Memuat..."
              : `${stats.galleryCategories} kategori gaya tersimpan`}
          </p>
        </article>

        <article className="rounded-2xl border border-[#E4E9E0] bg-white p-5 shadow-[0_3px_14px_rgba(36,53,34,0.03)] transition hover:border-[#BFCDB5]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#7B8779]">
              Total Members
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F2F5F0] text-[#263D2E]">
              <Users size={17} />
            </span>
          </div>
          <p className="mt-4 text-3xl font-extrabold tracking-tight text-[#19241F]">
            {loading ? "—" : stats.totalUsers}
          </p>
          <p className="mt-2 text-xs text-[#6E7872]">
            Akun terdaftar (admin & member)
          </p>
        </article>
      </div>

      {/* Quick Actions & Recent Products */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Quick Actions */}
        <section className="rounded-2xl border border-[#E4E9E0] bg-white p-5 shadow-[0_4px_18px_rgba(36,53,34,0.04)]">
          <div className="flex items-center justify-between border-b border-[#E4E9E0] pb-3.5">
            <h2 className="text-sm font-extrabold text-[#19241F]">
              Aksi Cepat
            </h2>
            <button
              type="button"
              onClick={() => void loadOverview()}
              className="inline-flex items-center gap-1 rounded-xl border border-[#E4E9E0] bg-[#F6F7F5] px-2.5 py-1 text-[11px] font-bold text-[#5C6B61] transition hover:border-[#BFCDB5] hover:text-[#19241F]"
            >
              <RefreshCw size={12} />
              Sync
            </button>
          </div>

          <div className="mt-4 space-y-2.5">
            <button
              type="button"
              onClick={onCreateProduct}
              className="dashboard-primary-action w-full justify-between"
            >
              <span className="flex items-center gap-2.5">
                <FolderPlus size={16} />
                Tambah Course / Produk
              </span>
              <ArrowUpRight size={15} />
            </button>

            <button
              type="button"
              onClick={onOpenGalleryCreate}
              className="flex w-full items-center justify-between rounded-xl border border-[#E4E9E0] bg-[#F6F7F5] px-4 py-3 text-left text-xs font-bold text-[#19241F] transition hover:border-[#BFCDB5] hover:bg-[#EEF4EB]"
            >
              <span className="flex items-center gap-2.5">
                <Sparkles size={16} className="text-[#FF6935]" />
                Tambah Gaya ke Galeri Prompt
              </span>
              <ArrowUpRight size={15} className="text-[#7B8779]" />
            </button>

            <button
              type="button"
              onClick={() => router.push("/admin?tab=orders")}
              className="flex w-full items-center justify-between rounded-xl border border-[#E4E9E0] bg-[#F6F7F5] px-4 py-3 text-left text-xs font-bold text-[#19241F] transition hover:border-[#BFCDB5] hover:bg-[#EEF4EB]"
            >
              <span className="flex items-center gap-2.5">
                <Receipt size={16} className="text-[#4E6B3C]" />
                Cek Riwayat Transaksi QRIS
              </span>
              <ArrowUpRight size={15} className="text-[#7B8779]" />
            </button>

            <button
              type="button"
              onClick={() => router.push("/admin?tab=users")}
              className="flex w-full items-center justify-between rounded-xl border border-[#E4E9E0] bg-[#F6F7F5] px-4 py-3 text-left text-xs font-bold text-[#19241F] transition hover:border-[#BFCDB5] hover:bg-[#EEF4EB]"
            >
              <span className="flex items-center gap-2.5">
                <Users size={16} className="text-[#5C6B61]" />
                Kelola Member & Akses Kelas
              </span>
              <ArrowUpRight size={15} className="text-[#7B8779]" />
            </button>
          </div>
        </section>

        {/* Recent Products */}
        <section className="rounded-2xl border border-[#E4E9E0] bg-white p-5 shadow-[0_4px_18px_rgba(36,53,34,0.04)] lg:col-span-2">
          <div className="flex items-center justify-between border-b border-[#E4E9E0] pb-3.5">
            <div>
              <h2 className="text-sm font-extrabold text-[#19241F]">
                Produk & Course Terbaru
              </h2>
              <p className="mt-0.5 text-xs text-[#6E7872]">
                Klik item untuk langsung kelola modul, video, PDF, & file skill.
              </p>
            </div>
            <button
              type="button"
              onClick={() => router.push("/admin?tab=products")}
              className="inline-flex items-center gap-1 rounded-xl border border-[#E4E9E0] bg-[#F6F7F5] px-3 py-1.5 text-xs font-bold text-[#19241F] transition hover:border-[#BFCDB5] hover:bg-[#EEF4EB]"
            >
              Lihat Semua
              <ArrowUpRight size={13} />
            </button>
          </div>

          {loading ? (
            <div className="mt-4 space-y-2.5">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-14 animate-pulse rounded-xl bg-[#F6F7F5]"
                />
              ))}
            </div>
          ) : stats.recentProducts.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-[#D3DEC9] bg-[#F6F7F5] p-8 text-center">
              <p className="text-sm font-bold text-[#19241F]">
                Belum ada produk atau course.
              </p>
              <p className="mt-1 text-xs text-[#6E7872]">
                Mulai buat course pertama kamu lewat tombol Tambah Course di kiri.
              </p>
            </div>
          ) : (
            <div className="mt-3 divide-y divide-[#EEF2EC]">
              {stats.recentProducts.map((product) => (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => router.push(`/admin/products/${product.id}`)}
                  className="flex w-full items-center justify-between gap-4 rounded-xl px-2.5 py-3 text-left transition hover:bg-[#F6F7F5]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {product.thumbnail_url ? (
                      <img
                        src={product.thumbnail_url}
                        alt={product.title}
                        className="h-11 w-16 shrink-0 rounded-xl border border-[#E4E9E0] object-cover"
                      />
                    ) : (
                      <div className="flex h-11 w-16 shrink-0 items-center justify-center rounded-xl border border-dashed border-[#D3DEC9] bg-[#F6F7F5] text-[10px] font-bold text-[#8B978F]">
                        NO IMG
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#19241F]">
                        {product.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[#6E7872]">
                        Rp {Number(product.price).toLocaleString("id-ID")} •{" "}
                        {product.total_sales ?? 0} sales
                      </p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${
                      product.status === "active"
                        ? "bg-[#ECFDF3] text-[#15803D]"
                        : product.status === "draft"
                          ? "bg-[#FEF9C3] text-[#A16207]"
                          : "bg-[#FEF2F2] text-[#B91C1C]"
                    }`}
                  >
                    {product.status}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
