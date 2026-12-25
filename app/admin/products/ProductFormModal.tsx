"use client";

import { useEffect, useMemo, useState } from "react";
import { Upload } from "lucide-react";
import { toast } from "sonner";
import { getCsrfToken } from "@/lib/csrf";
import { convertImageToWebp } from "@/lib/image-to-webp";
import type { Category, Product } from "./types";

type CreateProductPayload = {
  title: string;
  slug: string;
  thumbnail_url: string | null;
  thumbnail_b2_file_id?: string | null;
  thumbnail_b2_file_name?: string | null;
  short_description?: string;
  price: number;
  status?: "draft" | "active" | "inactive";
  access_scope?: "course" | "gallery_pass";
  duration_days?: number | null;
  allow_guest_checkout?: boolean;
  delivery_url?: string | null;
  categoryIds?: number[];
};

type CreateProductResponse =
  | { ok: true; data: { id: number } }
  | { ok: false; message?: string };
type UpdateProductResponse = { ok: boolean; message?: string };
type CategoriesResponse = { ok: boolean; data: Category[] };

type ProductStatus = "draft" | "active" | "inactive";
type ProductMode = "course" | "gallery_pass" | "guest_shop";

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export default function ProductFormModal({
  open,
  onClose,
  onSuccess,
  product,
}: {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  product?: Product | null;
}) {
  const [submitting, setSubmitting] = useState(false);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [thumbnailB2FileId, setThumbnailB2FileId] = useState<string | null>(null);
  const [thumbnailB2FileName, setThumbnailB2FileName] = useState<string | null>(null);
  const [shortDescription, setShortDescription] = useState("");
  const [price, setPrice] = useState<string>("0");
  const [status, setStatus] = useState<ProductStatus>("draft");
  const [accessScope, setAccessScope] = useState<"course" | "gallery_pass">("course");
  const [durationDays, setDurationDays] = useState<string>("30");
  const [allowGuestCheckout, setAllowGuestCheckout] = useState(false);
  const [deliveryUrl, setDeliveryUrl] = useState("");
  const productMode: ProductMode = allowGuestCheckout
    ? "guest_shop"
    : accessScope === "gallery_pass"
      ? "gallery_pass"
      : "course";

  const handleSelectProductMode = (mode: ProductMode) => {
    if (mode === "guest_shop") {
      setAllowGuestCheckout(true);
      setAccessScope("course");
    } else if (mode === "gallery_pass") {
      setAllowGuestCheckout(false);
      setAccessScope("gallery_pass");
    } else {
      setAllowGuestCheckout(false);
      setAccessScope("course");
    }
  };
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | "">("");
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [creatingCategory, setCreatingCategory] = useState(false);
  const [uploadingThumbnail, setUploadingThumbnail] = useState(false);
  const [hasOtherActiveGalleryPass, setHasOtherActiveGalleryPass] = useState(false);
  const isEditMode = Boolean(product);

  const generatedSlug = useMemo(() => slugify(title), [title]);

  useEffect(() => {
    if (!open) return;

    if (product) {
      setTitle(product.title ?? "");
      setSlug(product.slug ?? "");
      setThumbnailUrl(product.thumbnail_url ?? "");
      setThumbnailB2FileId(product.thumbnail_b2_file_id ?? null);
      setThumbnailB2FileName(product.thumbnail_b2_file_name ?? null);
      setShortDescription(product.short_description ?? "");
      setPrice(String(product.price ?? "0"));
      setStatus(product.status ?? "draft");
      setAccessScope(product.access_scope ?? "course");
      setDurationDays(String(product.duration_days ?? 30));
      setAllowGuestCheckout(Boolean(product.allow_guest_checkout));
      setDeliveryUrl(product.delivery_url ?? "");
      setSelectedCategoryId(product.category_ids?.[0] ?? "");
      return;
    }

    setTitle("");
    setSlug("");
    setThumbnailUrl("");
    setThumbnailB2FileId(null);
    setThumbnailB2FileName(null);
    setShortDescription("");
    setPrice("0");
    setStatus("draft");
    setAccessScope("course");
    setDurationDays("30");
    setAllowGuestCheckout(false);
    setDeliveryUrl("");
    setSelectedCategoryId("");
  }, [open, product]);

  useEffect(() => {
    if (!open) return;

    const fetchCategories = async () => {
      try {
        const apiBaseUrl =
          process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
          "http://localhost:4000";

        const res = await fetch(`${apiBaseUrl}/api/v1/products/categories`, {
          method: "GET",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
        });

        if (!res.ok) throw new Error("Failed fetch categories");
        const json = (await res.json()) as CategoriesResponse;
        setCategories(json.data ?? []);

        // Check if another active gallery_pass product already exists
        const prodRes = await fetch(`${apiBaseUrl}/api/v1/products?limit=50`, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });
        if (prodRes.ok) {
          const prodJson = (await prodRes.json()) as {
            ok?: boolean;
            data?: { items?: Product[] };
          };
          const items = prodJson.data?.items ?? [];
          const otherActive = items.some(
            (p) =>
              p.access_scope === "gallery_pass" &&
              p.status === "active" &&
              p.id !== product?.id
          );
          setHasOtherActiveGalleryPass(otherActive);
        }
      } catch (error) {
        console.error(error);
        setCategories([]);
      }
    };

    void fetchCategories();
  }, [open]);

  const resetForm = () => {
    setThumbnailUrl("");
    setTitle("");
    setSlug("");
    setShortDescription("");
    setPrice("0");
    setStatus("draft");
    setSelectedCategoryId("");
    setShowAddCategory(false);
    setNewCategoryName("");
  };

  const handleCreateCategory = async () => {
    const trimmed = newCategoryName.trim();
    if (trimmed.length < 2) {
      toast.error("Nama kategori minimal 2 karakter.");
      return;
    }

    setCreatingCategory(true);
    try {
      const apiBaseUrl =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
        "http://localhost:4000";

      const res = await fetch(`${apiBaseUrl}/api/v1/products/categories`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "x-csrf-token": getCsrfToken(),
        },
        body: JSON.stringify({ name: trimmed }),
      });

      const json = (await res.json()) as {
        ok: boolean;
        message?: string;
        data?: Category;
      };

      if (!res.ok || !json.ok || !json.data) {
        toast.error(json?.message ?? "Gagal menambahkan kategori.");
        return;
      }

      const created = json.data;
      setCategories((prev) =>
        prev.some((c) => c.id === created.id) ? prev : [...prev, created]
      );
      setSelectedCategoryId(created.id);
      setNewCategoryName("");
      setShowAddCategory(false);
      toast.success(`Kategori "${created.name}" ditambahkan.`);
    } catch (error) {
      console.error(error);
      toast.error("Terjadi error saat membuat kategori.");
    } finally {
      setCreatingCategory(false);
    }
  };

  const handleUploadThumbnail = async (file: File) => {
    setUploadingThumbnail(true);
    try {
      const apiBaseUrl =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
        "http://localhost:4000";

      const prepared = await convertImageToWebp(file, {
        maxWidth: 1200,
        maxHeight: 1200,
        quality: 0.85,
      });

      const formData = new FormData();
      formData.append("media", prepared.file);

      const res = await fetch(`${apiBaseUrl}/api/v1/gallery/upload`, {
        method: "POST",
        credentials: "include",
        headers: {
          "x-csrf-token": getCsrfToken(),
        },
        body: formData,
      });

      const json = (await res.json()) as {
        ok: boolean;
        message?: string;
        data?: { preview_url?: string; file_id?: string; file_name?: string };
      };

      if (!res.ok || !json.ok || !json.data?.preview_url) {
        toast.error(json?.message ?? "Gagal upload thumbnail.");
        return;
      }

      if (
        thumbnailB2FileId &&
        thumbnailB2FileName &&
        thumbnailB2FileId !== product?.thumbnail_b2_file_id
      ) {
        void fetch(`${apiBaseUrl}/api/v1/gallery/asset`, {
          method: "DELETE",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            "x-csrf-token": getCsrfToken(),
          },
          body: JSON.stringify({
            file_id: thumbnailB2FileId,
            file_name: thumbnailB2FileName,
          }),
        }).catch(() => {});
      }

      setThumbnailUrl(json.data.preview_url);
      setThumbnailB2FileId(json.data.file_id ?? null);
      setThumbnailB2FileName(json.data.file_name ?? null);
      toast.success("Thumbnail berhasil di-upload ke CDN!");
    } catch (error) {
      console.error(error);
      toast.error("Terjadi error saat upload thumbnail.");
    } finally {
      setUploadingThumbnail(false);
    }
  };

  const handleClose = () => {
    if (!submitting) {
      resetForm();
      onClose();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const finalSlug = (slug || generatedSlug).trim();

    if (!title.trim()) {
      toast.error("Title wajib diisi.");
      return;
    }
    if (!finalSlug) {
      toast.error("Slug wajib diisi.");
      return;
    }

    const numericPrice = Number(price);
    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      toast.error("Price harus angka >= 0.");
      return;
    }

    if (allowGuestCheckout && !deliveryUrl.trim()) {
      toast.error("Isi Link Hasil / Delivery URL agar pembeli di /shop bisa menerima file.");
      return;
    }

    const payload: CreateProductPayload = {
      title: title.trim(),
      slug: finalSlug,
      thumbnail_url: thumbnailUrl.trim() || null,
      thumbnail_b2_file_id: thumbnailUrl.trim() ? thumbnailB2FileId : null,
      thumbnail_b2_file_name: thumbnailUrl.trim() ? thumbnailB2FileName : null,
      short_description: shortDescription.trim()
        ? shortDescription.trim()
        : undefined,
      price: numericPrice,
      status,
      access_scope: accessScope,
      duration_days:
        accessScope === "gallery_pass"
          ? Math.max(1, Number(durationDays) || 30)
          : null,
      allow_guest_checkout: allowGuestCheckout,
      delivery_url: deliveryUrl.trim() || null,
      categoryIds: selectedCategoryId ? [selectedCategoryId] : [],
    };

    setSubmitting(true);
    try {
      const apiBaseUrl =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
        "http://localhost:4000";

      const endpoint = isEditMode
        ? `${apiBaseUrl}/api/v1/products/${product?.id}`
        : `${apiBaseUrl}/api/v1/products`;

      const res = await fetch(endpoint, {
        method: isEditMode ? "PATCH" : "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "x-csrf-token": getCsrfToken(),
        },
        body: JSON.stringify(payload),
      });

      const json = (await res.json()) as
        | CreateProductResponse
        | UpdateProductResponse;

      if (!res.ok || !json.ok) {
        toast.error(
          json && "message" in json && json.message
            ? json.message
            : "Gagal membuat produk."
        );
        return;
      }

      toast.success(
        isEditMode ? "Produk berhasil diupdate." : "Produk berhasil dibuat."
      );
      onSuccess?.();
      resetForm();
      onClose();
    } catch (err) {
      console.error(err);
      toast.error(
        isEditMode
          ? "Terjadi error saat update product."
          : "Terjadi error saat create product."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="dashboard-shell fixed inset-0 z-50 flex items-center justify-center px-3 py-4"
      role="dialog"
      aria-modal="true"
    >
      <button
        type="button"
        aria-label="Close modal"
        className="absolute inset-0 bg-[#111111]/55 backdrop-blur-[2px]"
        onClick={handleClose}
      />

      <div className="relative max-h-[calc(100dvh-2rem)] w-full overflow-y-auto max-w-xl rounded-3xl border-2 border-[#111111] bg-white text-[#111111] shadow-[6px_6px_0px_#111111]">
        <div className="flex items-start justify-between border-b border-[#111111]/12 p-5">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#FF5C28]">
              PRODUCTS
            </p>
            <h3 className="mt-1 text-xl font-extrabold text-[#111111]">
              {isEditMode ? "Edit Product" : "Add New Product"}
            </h3>
            <p className="mt-1 text-xs text-[#6B6B63]">
              Isi data inti produk dulu, modul & lesson bisa diatur setelahnya.
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={submitting}
            className="rounded-full border border-[#111111]/15 px-3 py-1.5 text-xs font-bold text-[#111111] hover:border-[#111111] disabled:opacity-40"
          >
            Close
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5">
          <div className="grid gap-4">
            <label className="grid gap-1.5">
              <span className="text-xs font-bold text-[#52524C]">Title</span>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: AI Faceless Content Mastery"
                className="w-full rounded-xl border border-white/15 bg-[#0E0E13] px-4 py-2.5 text-sm text-[#F5F5F5] outline-none placeholder:text-[#71717A] focus:border-[#D7FF00]"
              />
            </label>

            <label className="grid gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#52524C]">Slug</span>
                <button
                  type="button"
                  onClick={() => setSlug(generatedSlug)}
                  className="text-xs font-bold text-[#FF5C28] hover:underline"
                >
                  Use auto-slug
                </button>
              </div>
              <input
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder={generatedSlug || "contoh-slug-produk"}
                className="w-full rounded-xl border border-white/15 bg-[#0E0E13] px-4 py-2.5 text-sm text-[#F5F5F5] outline-none placeholder:text-[#71717A] focus:border-[#D7FF00]"
              />
              <p className="text-[11px] text-[#6B6B63]">
                URL akan jadi:{" "}
                <span className="font-semibold text-[#111111]">
                  /products/{slug || generatedSlug || "..."}
                </span>
              </p>
            </label>

            <label className="grid gap-1.5">
              <span className="text-xs font-bold text-[#52524C]">
                Short description
              </span>
              <textarea
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="Ringkasan singkat untuk list."
                rows={3}
                className="w-full resize-none rounded-xl border border-[#111111]/20 bg-[#F7F6F2] px-4 py-2.5 text-sm text-[#111111] outline-none placeholder:text-[#85857D] focus:border-[#111111] focus:bg-white"
              />
            </label>

            <div className="grid gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#A1A1AA]">Thumbnail Produk</span>
                {/^https?:\/\//i.test(thumbnailUrl.trim()) ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (
                        thumbnailB2FileId &&
                        thumbnailB2FileName &&
                        thumbnailB2FileId !== product?.thumbnail_b2_file_id
                      ) {
                        const apiBaseUrl =
                          process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
                          "http://localhost:4000";
                        void fetch(`${apiBaseUrl}/api/v1/gallery/asset`, {
                          method: "DELETE",
                          credentials: "include",
                          headers: {
                            "Content-Type": "application/json",
                            "x-csrf-token": getCsrfToken(),
                          },
                          body: JSON.stringify({
                            file_id: thumbnailB2FileId,
                            file_name: thumbnailB2FileName,
                          }),
                        }).catch(() => {});
                      }
                      setThumbnailUrl("");
                      setThumbnailB2FileId(null);
                      setThumbnailB2FileName(null);
                    }}
                    className="text-xs font-bold text-red-400 hover:underline"
                  >
                    Hapus
                  </button>
                ) : null}
              </div>

              {/^https?:\/\//i.test(thumbnailUrl.trim()) ? (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-white/15 bg-[#0E0E13] p-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <img
                      key={thumbnailUrl.trim()}
                      src={thumbnailUrl.trim()}
                      alt="Preview thumbnail produk"
                      className="h-16 w-16 shrink-0 rounded-xl border border-white/15 bg-[#141418] object-cover"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white">Thumbnail aktif</p>
                      <p className="mt-0.5 truncate text-[11px] text-[#A1A1AA]">
                        Tersimpan di CDN Backblaze
                      </p>
                    </div>
                  </div>
                  <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[#D7FF00]/40 bg-[#D7FF00]/12 px-3 py-1.5 text-xs font-extrabold text-[#D7FF00] transition hover:bg-[#D7FF00]/20">
                    <Upload size={13} />
                    <span>{uploadingThumbnail ? "Mengupload..." : "Ganti Gambar"}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      disabled={uploadingThumbnail}
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) void handleUploadThumbnail(file);
                        event.target.value = "";
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
              ) : (
                <label className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-white/20 bg-[#0E0E13] px-4 py-5 text-center transition hover:border-[#D7FF00]/60 hover:bg-[#D7FF00]/5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D7FF00]/15 px-3 py-1 text-xs font-extrabold text-[#D7FF00]">
                    <Upload size={13} />
                    {uploadingThumbnail ? "Mengupload ke CDN..." : "Upload Gambar"}
                  </span>
                  <span className="text-[11px] text-[#A1A1AA]">
                    Format PNG, JPG, atau WebP (otomatis tersimpan ke CDN Backblaze)
                  </span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    disabled={uploadingThumbnail}
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) void handleUploadThumbnail(file);
                      event.target.value = "";
                    }}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <label className="grid gap-1.5">
                <span className="text-xs font-bold text-[#52524C]">
                  Price (IDR)
                </span>
                <input
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  inputMode="numeric"
                  placeholder="0"
                  className="w-full rounded-xl border border-white/15 bg-[#0E0E13] px-4 py-2.5 text-sm text-[#F5F5F5] outline-none placeholder:text-[#71717A] focus:border-[#D7FF00]"
                />
              </label>

              <label className="grid gap-1.5">
                <span className="text-xs font-bold text-[#52524C]">Status</span>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ProductStatus)}
                  className="w-full rounded-xl border border-[#111111]/20 bg-[#F7F6F2] px-4 py-2.5 text-sm text-[#111111] outline-none focus:border-[#111111] focus:bg-white"
                >
                  <option value="draft">draft</option>
                  <option value="active">active</option>
                  <option value="inactive">inactive</option>
                </select>
              </label>
            </div>

            {/* Unified Product Mode Selector (3 clear options) */}
            <div className="space-y-3">
              <span className="block text-xs font-bold text-[#A1A1AA]">
                Jenis &amp; Lokasi Jual Produk
              </span>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {[
                  {
                    mode: "course" as const,
                    badge: "Member Area",
                    title: "Kelas Video",
                    desc: "Course + Galeri Prompt selamanya di /user",
                    disabled: false,
                  },
                  {
                    mode: "gallery_pass" as const,
                    badge: "Member Area",
                    title: "Gallery Pass",
                    desc: hasOtherActiveGalleryPass
                      ? "Sudah ada Gallery Pass aktif"
                      : "Langganan Galeri Prompt (tanpa video)",
                    disabled: hasOtherActiveGalleryPass,
                  },
                  {
                    mode: "guest_shop" as const,
                    badge: "/shop • Tanpa Login",
                    title: "Skill / File Shop",
                    desc: "Bayar QRIS tanpa login, link kirim ke email",
                    disabled: false,
                  },
                ].map((opt) => {
                  const active = productMode === opt.mode;
                  return (
                    <button
                      key={opt.mode}
                      type="button"
                      disabled={opt.disabled}
                      onClick={() => handleSelectProductMode(opt.mode)}
                      className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition disabled:cursor-not-allowed disabled:opacity-45 ${
                        active
                          ? "border-[#D7FF00] bg-[#D7FF00]/10"
                          : "border-white/12 bg-[#0E0E13] hover:border-white/25"
                      }`}
                    >
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.1em] ${
                          active
                            ? "bg-[#D7FF00] text-[#101010]"
                            : "bg-white/10 text-[#A1A1AA]"
                        }`}
                      >
                        {opt.badge}
                      </span>
                      <span className="mt-2 text-sm font-extrabold text-white">
                        {opt.title}
                      </span>
                      <span className="mt-0.5 text-[11px] leading-snug text-[#A1A1AA]">
                        {opt.desc}
                      </span>
                    </button>
                  );
                })}
              </div>

              {productMode === "gallery_pass" ? (
                <label className="grid gap-1.5 rounded-2xl border border-white/10 bg-[#0E0E13] p-4">
                  <span className="text-xs font-bold text-[#D7FF00]">
                    Durasi Akses Gallery Pass (Hari)
                  </span>
                  <input
                    type="number"
                    min={1}
                    value={durationDays}
                    onChange={(e) => setDurationDays(e.target.value)}
                    placeholder="30"
                    className="w-full rounded-xl border border-white/15 bg-[#14141A] px-4 py-2.5 text-sm text-[#F5F5F5] outline-none focus:border-[#D7FF00]"
                  />
                </label>
              ) : productMode === "guest_shop" ? (
                <label className="grid gap-1.5 rounded-2xl border border-[#D7FF00]/30 bg-[#0E0E13] p-4">
                  <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#D7FF00]">
                    Link File / Hasil (Delivery URL — Rahasia di BE) *
                  </span>
                  <input
                    type="url"
                    value={deliveryUrl}
                    onChange={(e) => setDeliveryUrl(e.target.value)}
                    placeholder="https://drive.google.com/... atau link Backblaze / Notion"
                    className="w-full rounded-xl border border-white/15 bg-[#14141A] px-3.5 py-2.5 text-sm text-white outline-none placeholder:text-white/35 focus:border-[#D7FF00]"
                  />
                  <span className="text-[11px] leading-relaxed text-[#A1A1AA]">
                    Link ini disembunyikan dari publik. Setelah pembeli bayar QRIS di <strong className="text-white">/shop</strong>, backend otomatis mengirim link download aman (maks. 10x klik) ke email mereka.
                  </span>
                </label>
              ) : (
                <p className="rounded-xl border border-white/10 bg-[#0E0E13] px-3.5 py-2.5 text-xs text-[#A1A1AA]">
                  Setelah disimpan, buka detail produk ini untuk menghubungkannya ke <strong className="text-white">Course</strong> agar tampil di katalog Member Area (<strong className="text-white">/user</strong>).
                </p>
              )}
            </div>

            <div className="grid gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#52524C]">
                  Categories
                </span>
                <button
                  type="button"
                  onClick={() => setShowAddCategory((prev) => !prev)}
                  className="text-xs font-bold text-[#FF5C28] hover:underline"
                >
                  {showAddCategory ? "Tutup" : "+ Tambah Kategori"}
                </button>
              </div>

              {showAddCategory ? (
                <div className="flex items-center gap-2">
                  <input
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="Nama kategori baru (mis. Kelas Video)"
                    className="w-full rounded-xl border border-[#111111]/20 bg-[#F7F6F2] px-3.5 py-2 text-sm text-[#111111] outline-none placeholder:text-[#85857D] focus:border-[#111111] focus:bg-white"
                  />
                  <button
                    type="button"
                    disabled={creatingCategory}
                    onClick={() => void handleCreateCategory()}
                    className="shrink-0 rounded-xl border border-[#111111] bg-[#111111] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#FF5C28] hover:border-[#FF5C28] disabled:opacity-50"
                  >
                    {creatingCategory ? "..." : "Simpan"}
                  </button>
                </div>
              ) : null}

              <select
                value={selectedCategoryId}
                onChange={(event) =>
                  setSelectedCategoryId(
                    event.target.value ? Number(event.target.value) : ""
                  )
                }
                className="w-full rounded-xl border border-[#111111]/20 bg-[#F7F6F2] px-4 py-2.5 text-sm text-[#111111] outline-none focus:border-[#111111] focus:bg-white"
              >
                <option value="">No category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleClose}
              disabled={submitting}
              className="rounded-full border border-[#111111]/20 px-4 py-2 text-sm font-bold text-[#111111] hover:border-[#111111] disabled:opacity-40"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-full border-2 border-[#111111] bg-[#FF5C28] px-5 py-2 text-sm font-extrabold text-white shadow-[3px_3px_0px_#111111] transition hover:bg-[#E24A19] disabled:opacity-50"
            >
              {submitting
                ? "Saving..."
                : isEditMode
                  ? "Update Product"
                  : "Create Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
