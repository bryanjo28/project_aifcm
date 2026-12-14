"use client";

import { useCallback, useEffect, useState } from "react";
import { Copy, Film, Image as ImageIcon, Pencil, RefreshCw, Trash2 } from "lucide-react";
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
  const [loading, setLoading] = useState(true);

  const fetchGallery = useCallback(async () => {
    setLoading(true);
    try {
      const apiBaseUrl =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
        "http://localhost:4000";

      const params = new URLSearchParams({ page: "1", limit: "48" });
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
      };

      if (res.ok && json.ok) {
        setItems(json.data ?? []);
        setCategories(json.categories ?? []);
      }
    } catch (error) {
      console.error(error);
      toast.error("Gagal memuat galeri prompt.");
    } finally {
      setLoading(false);
    }
  }, [search, selectedCategory]);

  useEffect(() => {
    void fetchGallery();
  }, [fetchGallery, refreshSignal]);

  const handleCopy = async (promptText: string) => {
    try {
      await navigator.clipboard.writeText(promptText);
      toast.success("Prompt disalin ke clipboard.");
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
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategory("")}
            className={`rounded-full border px-3 py-1 text-xs font-bold transition ${
              selectedCategory === ""
                ? "border-[#111111] bg-[#111111] text-white"
                : "border-[#111111]/15 bg-[#F7F6F2] text-[#111111] hover:border-[#111111]"
            }`}
          >
            Semua ({items.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full border px-3 py-1 text-xs font-bold transition ${
                selectedCategory === cat
                  ? "border-[#111111] bg-[#FF5C28] text-white"
                  : "border-[#111111]/15 bg-[#F7F6F2] text-[#111111] hover:border-[#111111]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => void fetchGallery()}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#111111]/15 bg-[#F7F6F2] px-3 py-1.5 text-xs font-bold text-[#111111] transition hover:border-[#111111] hover:bg-[#111111] hover:text-white"
        >
          <RefreshCw size={12} />
          Refresh
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-[#6B6B63]">Memuat galeri prompt...</p>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#111111]/20 bg-[#F7F6F2] p-10 text-center">
          <p className="text-sm font-bold text-[#111111]">
            Belum ada item di Galeri Prompt.
          </p>
          <p className="mt-1 text-xs text-[#6B6B63]">
            Klik tombol &quot;+ Tambah Gaya&quot; di kanan atas untuk mulai mengisi contoh gaya & prompt siap salin.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <article
              key={item.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-[#111111]/15 bg-[#F7F6F2] transition hover:border-[#111111]"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-[#111111]">
                {item.media_type === "video" ? (
                  <video
                    src={item.preview_url}
                    muted
                    loop
                    playsInline
                    controls
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <img
                    src={item.preview_url}
                    alt={item.title}
                    className="h-full w-full object-cover"
                  />
                )}
                <div className="absolute left-3 top-3 flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#111111]/85 px-2.5 py-0.5 text-[10px] font-bold uppercase text-white">
                    {item.media_type === "video" ? (
                      <Film size={11} />
                    ) : (
                      <ImageIcon size={11} />
                    )}
                    {item.category}
                  </span>
                  {item.is_preview ? (
                    <span className="rounded-full bg-[#FF5C28] px-2 py-0.5 text-[10px] font-bold text-white">
                      Teaser
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-extrabold text-[#111111]">
                      {item.title}
                    </h3>
                    {item.style_tag ? (
                      <p className="mt-0.5 text-[11px] font-semibold text-[#6B6B63]">
                        {item.style_tag}
                      </p>
                    ) : null}
                  </div>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                      item.is_published
                        ? "border-[#BBF7D0] bg-[#ECFDF3] text-[#15803D]"
                        : "border-[#FDE047] bg-[#FEF9C3] text-[#A16207]"
                    }`}
                  >
                    {item.is_published ? "Live" : "Draft"}
                  </span>
                </div>

                <p className="mt-3 line-clamp-3 rounded-xl border border-[#111111]/10 bg-white p-2.5 font-mono text-[11px] text-[#52524C]">
                  {item.prompt_text}
                </p>

                <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                  <button
                    type="button"
                    onClick={() => void handleCopy(item.prompt_text)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#111111] bg-[#111111] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#FF5C28] hover:border-[#FF5C28]"
                  >
                    <Copy size={12} />
                    Salin Prompt
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEdit(item)}
                      className="rounded-xl border border-[#111111]/15 bg-white p-1.5 text-[#111111] transition hover:border-[#111111] hover:bg-[#111111] hover:text-white"
                      title="Edit"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(item)}
                      className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-1.5 text-[#B91C1C] transition hover:bg-[#B91C1C] hover:text-white"
                      title="Hapus"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
