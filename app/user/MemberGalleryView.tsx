"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Copy, Download, Film, Image as ImageIcon, Lock, Search } from "lucide-react";
import { toast } from "sonner";

type PublicGalleryItem = {
  id: number;
  course_id: number | null;
  title: string;
  slug: string;
  category: string;
  style_tag: string | null;
  media_type: "image" | "video";
  preview_url: string;
  attachment_url?: string | null;
  attachment_name?: string | null;
  prompt_text: string | null;
  notes: string | null;
  is_preview: boolean;
  has_access: boolean;
};

type GallerySubscriptionInfo = {
  active: boolean;
  expires_at: string | null;
  days_left: number;
};

export default function MemberGalleryView() {
  const [items, setItems] = useState<PublicGalleryItem[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [subscription, setSubscription] =
    useState<GallerySubscriptionInfo | null>(null);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const loadGallery = useCallback(async () => {
    setLoading(true);
    try {
      const apiBaseUrl =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
        "http://localhost:4000";

      const params = new URLSearchParams({ page: "1", limit: "48" });
      if (selectedCategory) params.set("category", selectedCategory);
      if (search.trim()) params.set("search", search.trim());

      const res = await fetch(
        `${apiBaseUrl}/api/v1/public/gallery?${params.toString()}`,
        {
          credentials: "include",
          cache: "no-store",
        }
      );

      const json = (await res.json()) as {
        ok: boolean;
        data?: PublicGalleryItem[];
        categories?: string[];
        subscription?: GallerySubscriptionInfo;
      };

      if (res.ok && json.ok) {
        setItems(json.data ?? []);
        setCategories(json.categories ?? []);
        setSubscription(json.subscription ?? null);
      }
    } catch (error) {
      console.error(error);
      toast.error("Gagal memuat Galeri Prompt.");
    } finally {
      setLoading(false);
    }
  }, [search, selectedCategory]);

  useEffect(() => {
    void loadGallery();
  }, [loadGallery]);

  const handleCopy = async (id: number, promptText: string) => {
    try {
      await navigator.clipboard.writeText(promptText);
      setCopiedId(id);
      toast.success("Prompt berhasil disalin!");
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2000);
    } catch {
      toast.error("Gagal menyalin prompt.");
    }
  };

  return (
    <div className="space-y-5">
      {subscription?.active && subscription.days_left > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#D7FF00]/40 bg-[#D7FF00]/10 px-4 py-3 text-xs text-[#F5F5F5]">
          <span className="font-extrabold text-[#D7FF00]">
            ⚡ Gallery Pass Aktif • Sisa {subscription.days_left} hari
          </span>
          <span className="text-[#A1A1AA]">
            Seluruh koleksi Prompt Gallery terbuka penuh untuk akunmu.
          </span>
        </div>
      ) : null}

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("")}
            className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
              selectedCategory === ""
                ? "border-[#D7FF00]/50 bg-[#D7FF00]/15 text-[#D7FF00]"
                : "border-white/10 bg-[#141418] text-white/65 hover:border-white/25 hover:text-white"
            }`}
          >
            Semua Gaya
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                selectedCategory === cat
                  ? "border-[#D7FF00]/50 bg-[#D7FF00]/15 text-[#D7FF00]"
                  : "border-white/10 bg-[#141418] text-white/65 hover:border-white/25 hover:text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full max-w-xs">
          <Search
            size={15}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-white/45"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari gaya atau tag..."
            className="w-full rounded-xl border border-white/15 bg-[#141418] py-2 pl-9 pr-3.5 text-xs text-white outline-none placeholder:text-white/40 focus:border-[#D7FF00]"
          />
        </div>
      </div>

      {loading ? (
        <div className="dashboard-card-grid grid gap-5">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-80 animate-pulse rounded-2xl border border-[#E4E9E0] bg-white"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D3DEC9] bg-white p-12 text-center text-sm font-bold text-[#6E7872]">
          Belum ada item galeri yang cocok.
        </div>
      ) : (
        <div className="dashboard-card-grid grid gap-5">
          {items.map((item) => {
            const isCopied = copiedId === item.id;
            return (
              <article key={item.id} className="catalog-card overflow-hidden">
                <div className="relative h-48 w-full overflow-hidden bg-[#0E0E12]">
                  {item.media_type === "video" ? (
                    <video
                      src={item.preview_url}
                      controls
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <img
                      src={item.preview_url}
                      alt={item.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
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
                      <span className="rounded-full bg-[#FF6935] px-2.5 py-0.5 text-[10px] font-bold text-white">
                        Gratis
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-base font-extrabold text-[#19241F]">
                    {item.title}
                  </h3>
                  {item.style_tag ? (
                    <p className="mt-0.5 text-xs font-medium text-[#727874]">
                      {item.style_tag}
                    </p>
                  ) : null}

                  {item.has_access && item.prompt_text ? (
                    <>
                      <pre className="mt-3 max-h-36 overflow-y-auto whitespace-pre-wrap rounded-xl border border-[#E4E9E0] bg-[#F6F7F5] p-3 font-mono text-[11px] leading-relaxed text-[#263D2E]">
                        {item.prompt_text}
                      </pre>
                      {item.notes ? (
                        <p className="mt-2.5 text-xs text-[#6E7872]">
                          <span className="font-bold text-[#19241F]">Tips:</span>{" "}
                          {item.notes}
                        </p>
                      ) : null}
                      <div className="mt-auto space-y-2 pt-4">
                        {item.attachment_url ? (
                          <a
                            href={item.attachment_url}
                            target="_blank"
                            rel="noreferrer"
                            download={item.attachment_name || undefined}
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#9B5CFF]/45 bg-[#9B5CFF]/15 px-4 py-2 text-xs font-bold text-[#E7D9FF] transition hover:bg-[#9B5CFF] hover:text-white"
                          >
                            <Download size={13} />
                            <span className="truncate">
                              Download {item.attachment_name || "File Lampiran"}
                            </span>
                          </a>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => void handleCopy(item.id, item.prompt_text!)}
                          className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                            isCopied
                              ? "bg-[#15803D] text-white"
                              : "bg-[#19241F] text-white hover:bg-[#FF6935]"
                          }`}
                        >
                          {isCopied ? <Check size={14} /> : <Copy size={13} />}
                          {isCopied ? "Tersalin ke Clipboard!" : "Salin Prompt"}
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="mt-3 flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[#D3DEC9] bg-[#F6F7F5] p-4 text-center">
                      <Lock size={17} className="text-[#FF6935]" />
                      <p className="mt-2 text-xs font-bold text-[#19241F]">
                        Prompt khusus member berakses
                      </p>
                      <p className="mt-1 text-[11px] text-[#727874]">
                        Buka akses kelas di menu Kelas & Paket untuk menyalin prompt ini.
                      </p>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
