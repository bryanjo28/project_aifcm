"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Copy, Film, Image as ImageIcon, Pencil, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { getCsrfToken } from "@/lib/csrf";
import type { GalleryItem } from "./types";

type Props = {
  search: string;
  refreshSignal: number;
  onEdit: (item: GalleryItem) => void;
};

export default function GalleryPanel({ search, refreshSignal, onEdit }: Props) {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [page, setPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const ITEMS_PER_PAGE = 6;
  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));

  useEffect(() => {
    setPage(1);
  }, [search, selectedCategory]);

  const fetchGallery = useCallback(async () => {
    setLoading(true);
    try {
      const apiBaseUrl =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
        "http://localhost:4000";

      const params = new URLSearchParams({
        page: String(page),
        limit: String(ITEMS_PER_PAGE),
      });
      if (selectedCategory) params.set("category", selectedCategory);
      if (search.trim()) params.set("search", search.trim());

      const res = await fetch(`${apiBaseUrl}/api/v1/gallery?${params.toString()}`, {
        credentials: "include",
        cache: "no-store",
      });

      const json = (await res.json()) as {
        ok: boolean;
        data?: GalleryItem[];
        categories?: string[];
        meta?: { page: number; limit: number; total: number };
      };

      if (res.ok && json.ok) {
        setItems(json.data ?? []);
        setCategories(json.categories ?? []);
        setTotalItems(json.meta?.total ?? (json.data?.length ?? 0));
      }
    } catch (error) {
      console.error(error);
      toast.error("Gagal memuat galeri prompt.");
    } finally {
      setLoading(false);
    }
  }, [page, search, selectedCategory]);

  useEffect(() => {
    void fetchGallery();
  }, [fetchGallery, refreshSignal]);

  const handleCopy = async (id: number, promptText: string) => {
    try {
      await navigator.clipboard.writeText(promptText);
      setCopiedId(id);
      toast.success("Prompt disalin ke clipboard.");
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2000);
    } catch {
      toast.error("Gagal menyalin prompt.");
    }
  };

  const handleDelete = async (item: GalleryItem) => {
    if (!window.confirm(`Hapus item galeri "${item.title}"?`)) return;

    try {
      const apiBaseUrl =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
        "http://localhost:4000";

      const res = await fetch(`${apiBaseUrl}/api/v1/gallery/${item.id}`, {
        method: "DELETE",
        credentials: "include",
        headers: {
          "x-csrf-token": getCsrfToken(),
        },
      });

      const json = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !json.ok) {
        toast.error(json?.message ?? "Gagal menghapus item galeri.");
        return;
      }

      toast.success("Item galeri berhasil dihapus.");
      void fetchGallery();
    } catch (error) {
      console.error(error);
      toast.error("Terjadi error saat menghapus item galeri.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("")}
            className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
              selectedCategory === ""
                ? "border-[#19241F] bg-[#19241F] text-white"
                : "border-[#E4E9E0] bg-[#F6F7F5] text-[#4C5C52] hover:border-[#BFCDB5] hover:bg-[#EEF4EB]"
            }`}
          >
            Semua ({items.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                selectedCategory === cat
                  ? "border-[#FF6935] bg-[#FF6935] text-white"
                  : "border-[#E4E9E0] bg-[#F6F7F5] text-[#4C5C52] hover:border-[#BFCDB5] hover:bg-[#EEF4EB]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => void fetchGallery()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E9E0] bg-[#F6F7F5] px-3 py-1.5 text-xs font-bold text-[#19241F] transition hover:border-[#BFCDB5] hover:bg-[#EEF4EB]"
        >
          <RefreshCw size={12} />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="dashboard-card-grid grid gap-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-72 animate-pulse rounded-2xl bg-[#F6F7F5]" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D3DEC9] bg-[#F6F7F5] p-10 text-center">
          <p className="text-sm font-bold text-[#19241F]">
            Belum ada item di Galeri Prompt.
          </p>
          <p className="mt-1 text-xs text-[#6E7872]">
            Klik tombol &quot;+ Tambah Gaya&quot; di kanan atas untuk mulai mengisi contoh gaya & prompt siap salin.
          </p>
        </div>
      ) : (
        <>
        <div className="dashboard-card-grid grid gap-4">
          {items.map((item) => {
            const isCopied = copiedId === item.id;
            return (
              <article
                key={item.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#E4E9E0] bg-[#F6F7F5] transition hover:border-[#BFCDB5]"
              >
                <div className="relative flex h-56 w-full items-center justify-center overflow-hidden bg-[#09090D]">
                  {item.media_type === "video" ? (
                    <video
                      src={item.preview_url}
                      poster={item.poster_url ?? undefined}
                      preload="metadata"
                      muted
                      loop
                      playsInline
                      controls
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <img
                      src={item.preview_url}
                      alt={item.title}
                      loading="lazy"
                      className="h-full w-full object-contain"
                    />
                  )}
                  <div className="absolute left-3 top-3 flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#19241F]/80 px-2.5 py-0.5 text-[10px] font-bold uppercase text-white backdrop-blur-sm">
                      {item.media_type === "video" ? (
                        <Film size={11} />
                      ) : (
                        <ImageIcon size={11} />
                      )}
                      {item.category}
                    </span>
                    {item.is_preview ? (
                      <span className="rounded-full bg-[#FF6935] px-2 py-0.5 text-[10px] font-bold text-white">
                        Teaser
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-extrabold text-[#19241F]">
                        {item.title}
                      </h3>
                      {item.style_tag ? (
                        <p className="mt-0.5 text-[11px] font-medium text-[#727874]">
                          {item.style_tag}
                        </p>
                      ) : null}
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        item.is_published
                          ? "bg-[#ECFDF3] text-[#15803D]"
                          : "bg-[#FEF9C3] text-[#A16207]"
                      }`}
                    >
                      {item.is_published ? "Live" : "Draft"}
                    </span>
                  </div>

                  <p className="mt-3 line-clamp-3 rounded-xl border border-[#E4E9E0] bg-white p-2.5 font-mono text-[11px] text-[#4C5C52]">
                    {item.prompt_text}
                  </p>

                  <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                    <button
                      type="button"
                      onClick={() => void handleCopy(item.id, item.prompt_text)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-white transition ${
                        isCopied
                          ? "bg-[#15803D]"
                          : "bg-[#19241F] hover:bg-[#FF6935]"
                      }`}
                    >
                      {isCopied ? <Check size={12} /> : <Copy size={12} />}
                      {isCopied ? "Tersalin!" : "Salin Prompt"}
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEdit(item)}
                        className="rounded-xl border border-[#E4E9E0] bg-white p-1.5 text-[#4C5C52] transition hover:border-[#19241F] hover:bg-[#19241F] hover:text-white"
                        title="Edit"
                        aria-label={`Edit ${item.title}`}
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(item)}
                        className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-1.5 text-[#B91C1C] transition hover:bg-[#B91C1C] hover:text-white"
                        title="Hapus"
                        aria-label={`Hapus ${item.title}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {totalPages > 1 ? (
          <nav
            aria-label="Navigasi halaman galeri admin"
            className="mt-6 flex flex-wrap items-center justify-center gap-1.5"
          >
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => {
                setPage((p) => Math.max(1, p - 1));
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              aria-label="Halaman sebelumnya"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-[#14141A] text-white/75 transition hover:border-[#D7FF00] hover:text-[#D7FF00] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronLeft size={15} />
            </button>

            {Array.from({ length: totalPages }, (_, idx) => idx + 1)
              .filter(
                (p) =>
                  p === 1 ||
                  p === totalPages ||
                  Math.abs(p - page) <= 1
              )
              .reduce<Array<number | "...">>((acc, p, idx, arr) => {
                if (idx > 0 && p - (arr[idx - 1] as number) > 1) {
                  acc.push("...");
                }
                acc.push(p);
                return acc;
              }, [])
              .map((entry, idx) =>
                entry === "..." ? (
                  <span
                    key={`ellipsis-${idx}`}
                    className="px-2 text-xs font-bold text-white/40"
                  >
                    ...
                  </span>
                ) : (
                  <button
                    key={entry}
                    type="button"
                    onClick={() => {
                      setPage(entry);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    aria-current={page === entry ? "page" : undefined}
                    className={`flex h-9 min-w-[36px] items-center justify-center rounded-xl border px-2.5 text-xs font-extrabold transition ${
                      page === entry
                        ? "border-[#D7FF00] bg-[#D7FF00] text-[#101010]"
                        : "border-white/15 bg-[#14141A] text-white/75 hover:border-white/35 hover:text-white"
                    }`}
                  >
                    {entry}
                  </button>
                )
              )}

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => {
                setPage((p) => Math.min(totalPages, p + 1));
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              aria-label="Halaman berikutnya"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-[#14141A] text-white/75 transition hover:border-[#D7FF00] hover:text-[#D7FF00] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronRight size={15} />
            </button>
          </nav>
        ) : null}
        </>
      )}
    </div>
  );
}
