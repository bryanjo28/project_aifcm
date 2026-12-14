"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  FolderPlus,
  Package,
  Sparkles,
  Users,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";
import type { Product } from "./products/types";

type OverviewStats = {
  totalProducts: number;
  activeProducts: number;
  totalUsers: number;
  totalGallery: number;
  galleryCategories: number;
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
    recentProducts: [],
  });

  const loadOverview = async () => {
    setLoading(true);
    try {
      const apiBaseUrl =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
        "http://localhost:4000";

      const [productsRes, usersRes, galleryRes] = await Promise.allSettled([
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

      setStats({
        totalProducts,
        activeProducts,
        totalUsers,
        totalGallery,
        galleryCategories,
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
        <article className="relative overflow-hidden rounded-2xl border-2 border-[#111111] bg-[#111111] p-5 text-[#F7F6F2] shadow-[4px_4px_0px_#FF5C28]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-white/65">
              Products & Courses
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF5C28] text-white">
              <Package size={18} />
            </span>
          </div>
          <p className="mt-4 text-4xl font-black tracking-tight">
            {loading ? "—" : stats.totalProducts}
          </p>
          <p className="mt-2 text-xs text-white/70">
            {loading ? "Memuat..." : `${stats.activeProducts} berstatus active`}
          </p>
        </article>

        <article className="rounded-2xl border border-[#111111]/15 bg-white p-5 transition hover:border-[#111111]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#6B6B63]">
              Galeri Prompt
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF0EB] text-[#FF5C28]">
              <Sparkles size={18} />
            </span>
          </div>
          <p className="mt-4 text-4xl font-black tracking-tight text-[#111111]">
            {loading ? "—" : stats.totalGallery}
          </p>
          <p className="mt-2 text-xs text-[#6B6B63]">
            {loading
              ? "Memuat..."
              : `${stats.galleryCategories} kategori gaya tersimpan`}
          </p>
        </article>

        <article className="rounded-2xl border border-[#111111]/15 bg-white p-5 transition hover:border-[#111111]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#6B6B63]">
              Total Members
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F2F0E8] text-[#111111]">
              <Users size={18} />
            </span>
          </div>
          <p className="mt-4 text-4xl font-black tracking-tight text-[#111111]">
            {loading ? "—" : stats.totalUsers}
          </p>
          <p className="mt-2 text-xs text-[#6B6B63]">
            Akun terdaftar (admin & member)
          </p>
        </article>

        <article className="rounded-2xl border border-[#111111]/15 bg-white p-5 transition hover:border-[#111111]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#6B6B63]">
              Backend Status
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ECFDF3] text-[#15803D]">
              <CheckCircle2 size={18} />
            </span>
          </div>
          <p className="mt-4 text-2xl font-black tracking-tight text-[#111111]">
            MariaDB Ready
          </p>
          <p className="mt-2 text-xs text-[#6B6B63]">
            Backblaze B2 + Video/PDF/Skill File aktif
          </p>
        </article>
      </div>

      {/* Quick Actions & Recent Products */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Quick Actions */}
        <section className="rounded-2xl border border-[#111111]/15 bg-white p-5">
          <div className="flex items-center justify-between border-b border-[#111111]/10 pb-3">
            <h2 className="text-base font-extrabold text-[#111111]">
              Aksi Cepat
            </h2>
            <button
              type="button"
              onClick={() => void loadOverview()}
              className="inline-flex items-center gap-1 rounded-full border border-[#111111]/15 px-2.5 py-1 text-[11px] font-bold text-[#52524C] transition hover:border-[#111111] hover:text-[#111111]"
            >
              <RefreshCw size={12} />
              Sync
            </button>
          </div>

          <div className="mt-4 space-y-2.5">
            <button
              type="button"
              onClick={onCreateProduct}
              className="flex w-full items-center justify-between rounded-xl border-2 border-[#111111] bg-[#FF5C28] px-4 py-3 text-left text-sm font-extrabold text-white shadow-[3px_3px_0px_#111111] transition hover:-translate-y-0.5 hover:bg-[#E24A19]"
            >
              <span className="flex items-center gap-2.5">
                <FolderPlus size={17} />
                Tambah Course / Produk
              </span>
              <ArrowUpRight size={16} />
            </button>

            <button
              type="button"
              onClick={onOpenGalleryCreate}
              className="flex w-full items-center justify-between rounded-xl border border-[#111111]/15 bg-[#F7F6F2] px-4 py-3 text-left text-sm font-bold text-[#111111] transition hover:border-[#111111] hover:bg-[#111111] hover:text-white"
            >
              <span className="flex items-center gap-2.5">
                <Sparkles size={17} />
                Tambah Gaya ke Galeri Prompt
              </span>
              <ArrowUpRight size={16} />
            </button>

            <button
              type="button"
              onClick={() => router.push("/admin?tab=users")}
              className="flex w-full items-center justify-between rounded-xl border border-[#111111]/15 bg-[#F7F6F2] px-4 py-3 text-left text-sm font-bold text-[#111111] transition hover:border-[#111111] hover:bg-[#111111] hover:text-white"
            >
              <span className="flex items-center gap-2.5">
                <Users size={17} />
                Lihat Daftar Member
              </span>
              <ArrowUpRight size={16} />
            </button>
          </div>
        </section>

        {/* Recent Products */}
        <section className="rounded-2xl border border-[#111111]/15 bg-white p-5 lg:col-span-2">
          <div className="flex items-center justify-between border-b border-[#111111]/10 pb-3">
            <div>
              <h2 className="text-base font-extrabold text-[#111111]">
                Produk & Course Terbaru
              </h2>
              <p className="text-xs text-[#6B6B63]">
                Klik item untuk langsung kelola modul, video, PDF, & file skill.
              </p>
            </div>
            <button
              type="button"
              onClick={() => router.push("/admin?tab=products")}
              className="inline-flex items-center gap-1 rounded-full border border-[#111111]/15 px-3 py-1.5 text-xs font-bold text-[#111111] transition hover:border-[#111111] hover:bg-[#111111] hover:text-white"
            >
              Lihat Semua
              <ArrowUpRight size={13} />
            </button>
          </div>

          {loading ? (
            <p className="mt-5 text-sm text-[#6B6B63]">Memuat data produk...</p>
          ) : stats.recentProducts.length === 0 ? (
            <div className="mt-5 rounded-xl border border-dashed border-[#111111]/20 bg-[#F7F6F2] p-6 text-center">
              <p className="text-sm font-bold text-[#111111]">
                Belum ada produk atau course.
              </p>
              <p className="mt-1 text-xs text-[#6B6B63]">
                Mulai buat course pertama kamu lewat tombol Tambah Course di kiri.
              </p>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-[#111111]/8">
              {stats.recentProducts.map((product) => (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => router.push(`/admin/products/${product.id}`)}
                  className="flex w-full items-center justify-between gap-4 py-3 text-left transition hover:bg-[#F7F6F2]/80 px-2 rounded-xl"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {product.thumbnail_url ? (
                      <img
                        src={product.thumbnail_url}
                        alt={product.title}
                        className="h-11 w-16 shrink-0 rounded-lg border border-[#111111]/12 object-cover"
                      />
                    ) : (
                      <div className="flex h-11 w-16 shrink-0 items-center justify-center rounded-lg border border-dashed border-[#111111]/20 bg-[#F7F6F2] text-[10px] font-bold text-[#85857D]">
                        NO IMG
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#111111]">
                        {product.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[#6B6B63]">
                        Rp {Number(product.price).toLocaleString("id-ID")} •{" "}
                        {product.total_sales ?? 0} sales
                      </p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold capitalize ${
                      product.status === "active"
                        ? "border-[#BBF7D0] bg-[#ECFDF3] text-[#15803D]"
                        : product.status === "draft"
                          ? "border-[#FDE047] bg-[#FEF9C3] text-[#A16207]"
                          : "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]"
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
