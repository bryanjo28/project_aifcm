"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronLeft, ChevronRight, Copy, Download, Film, FolderArchive, Image as ImageIcon, Lock, Maximize2, Search, SlidersHorizontal, X } from "lucide-react";
import { toast } from "sonner";
import SmartVideo from "@/components/SmartVideo";

type PublicGalleryItem = {
  id: number;
  course_id: number | null;
  title: string;
  slug: string;
  category: string;
  style_tag: string | null;
  media_type: "image" | "video";
  preview_url: string;
  poster_url?: string | null;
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
  const [mediaFilter, setMediaFilter] = useState<"all" | "video" | "image" | "attachment">("all");
  const [filterOpen, setFilterOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [zoomedItem, setZoomedItem] = useState<PublicGalleryItem | null>(null);

  useEffect(() => {
    if (!zoomedItem) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomedItem(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [zoomedItem]);
  const ITEMS_PER_PAGE = 6;

  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, selectedCategory, mediaFilter]);

  const loadGallery = useCallback(async () => {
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
      if (debouncedSearch) params.set("search", debouncedSearch);
      if (mediaFilter === "video" || mediaFilter === "image") {
        params.set("media_type", mediaFilter);
      } else if (mediaFilter === "attachment") {
        params.set("has_attachment", "true");
      }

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
        meta?: { page: number; limit: number; total: number };
      };

      if (res.ok && json.ok) {
        setItems(json.data ?? []);
        setCategories(json.categories ?? []);
        setSubscription(json.subscription ?? null);
        setTotalItems(json.meta?.total ?? (json.data?.length ?? 0));
      }
    } catch (error) {
      console.error(error);
      toast.error("Gagal memuat Galeri Prompt.");
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, selectedCategory, mediaFilter]);

  useEffect(() => {
    if (!zoomedItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomedItem(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [zoomedItem]);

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
            {subscription.expires_at
              ? ` (s.d. ${new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" }).format(new Date(subscription.expires_at))})`
              : ""}
          </span>
          <span className="text-[#A1A1AA]">
            Seluruh koleksi Prompt Gallery terbuka penuh untuk akunmu.
          </span>
        </div>
      ) : null}

      {/* Compact Search Bar + Filter Trigger Button */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              size={15}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/45"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari gaya atau tag..."
              className="w-full rounded-full border border-white/15 !bg-[#14141A] py-2.5 pl-10 pr-4 text-xs !text-white outline-none placeholder:!text-white/40 focus:border-[#D7FF00]"
            />
          </div>

          <button
            type="button"
            onClick={() => setFilterOpen((prev) => !prev)}
            aria-label="Filter kategori"
            aria-expanded={filterOpen}
            className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition ${
              filterOpen || selectedCategory
                ? "border-[#D7FF00]/60 bg-[#D7FF00]/15 text-[#D7FF00]"
                : "border-white/15 bg-[#14141A] text-white/75 hover:border-white/30 hover:text-white"
            }`}
          >
            <SlidersHorizontal size={15} />
            {selectedCategory ? (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#D7FF00]" />
            ) : null}
          </button>
        </div>

        {/* Quick Media & Skill File Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {[
            { key: "all" as const, label: "Semua", icon: null },
            { key: "video" as const, label: "Video", icon: Film },
            { key: "image" as const, label: "Gambar", icon: ImageIcon },
            { key: "attachment" as const, label: "File Skill", icon: FolderArchive },
          ].map(({ key, label, icon: Icon }) => {
            const active = mediaFilter === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setMediaFilter(key)}
                className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1.5 text-[11px] font-bold transition sm:px-3 ${
                  active
                    ? "border-[#D7FF00]/65 bg-[#D7FF00]/15 text-[#D7FF00]"
                    : "border-white/12 bg-[#14141A] text-white/65 hover:border-white/25 hover:text-white"
                }`}
              >
                {Icon ? <Icon size={12} /> : null}
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Active filter chip */}
        {selectedCategory && !filterOpen ? (
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D7FF00]/40 bg-[#D7FF00]/10 px-3 py-1 text-[11px] font-bold text-[#D7FF00]">
              {selectedCategory}
              <button
                type="button"
                onClick={() => setSelectedCategory("")}
                aria-label="Hapus filter"
                className="rounded-full p-0.5 hover:bg-[#D7FF00]/20"
              >
                <X size={11} />
              </button>
            </span>
          </div>
        ) : null}

        {/* Collapsible Filter Panel */}
        {filterOpen ? (
          <div className="rounded-2xl border border-white/10 bg-[#14141A] p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-white/50">
                Filter Kategori
              </span>
              {selectedCategory ? (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("");
                    setFilterOpen(false);
                  }}
                  className="text-[11px] font-bold text-[#D7FF00] hover:underline"
                >
                  Reset
                </button>
              ) : null}
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("");
                  setFilterOpen(false);
                }}
                className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                  selectedCategory === ""
                    ? "border-[#D7FF00]/60 bg-[#D7FF00]/15 text-[#D7FF00]"
                    : "border-white/10 bg-[#0E0E13] text-white/65 hover:border-white/25 hover:text-white"
                }`}
              >
                Semua Gaya
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    setFilterOpen(false);
                  }}
                  className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                    selectedCategory === cat
                      ? "border-[#D7FF00]/60 bg-[#D7FF00]/15 text-[#D7FF00]"
                      : "border-white/10 bg-[#0E0E13] text-white/65 hover:border-white/25 hover:text-white"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        ) : null}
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
        <>
        <div className="dashboard-card-grid grid gap-5">
          {items.map((item) => {
            const isCopied = copiedId === item.id;
            return (
              <article key={item.id} className="catalog-card overflow-hidden">
                <div className="group relative flex h-64 w-full items-center justify-center overflow-hidden bg-[#09090D]">
                  {item.media_type === "video" ? (
                    <SmartVideo
                      src={item.preview_url}
                      poster={item.poster_url ?? undefined}
                      autoPlay={false}
                      controls
                      muted
                      loop
                      playsInline
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setZoomedItem(item)}
                      aria-label={`Lihat detail ${item.title}`}
                      className="relative flex h-full w-full cursor-zoom-in items-center justify-center"
                    >
                      <img
                        src={item.preview_url}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-contain transition duration-300 group-hover:scale-[1.02]"
                      />
                    </button>
                  )}
                  <div className="pointer-events-none absolute left-2.5 top-2.5 flex items-center gap-1">
                    <span className="inline-flex items-center gap-1 rounded-full bg-black/75 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white/90">
                      {item.media_type === "video" ? (
                        <Film size={10} />
                      ) : (
                        <ImageIcon size={10} />
                      )}
                      {item.category}
                    </span>
                    {item.is_preview ? (
                      <span className="rounded-full bg-[#D7FF00] px-2 py-0.5 text-[9px] font-extrabold text-[#101010]">
                        Gratis
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="line-clamp-1 text-sm font-extrabold text-[#19241F]">
                        {item.title}
                      </h3>
                      {item.style_tag ? (
                        <p className="mt-0.5 truncate text-[11px] font-medium text-[#727874]">
                          {item.style_tag}
                        </p>
                      ) : null}
                    </div>
                    {item.has_access ? (
                      <button
                        type="button"
                        onClick={() => setZoomedItem(item)}
                        title="Lihat detail, prompt lengkap & tips"
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/12 bg-white/[0.04] px-2 py-1 text-[10px] font-bold text-white/75 transition hover:border-[#D7FF00]/60 hover:text-[#D7FF00]"
                      >
                        <Maximize2 size={10} />
                        Detail
                      </button>
                    ) : null}
                  </div>

                  {item.has_access && item.prompt_text ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setZoomedItem(item)}
                        title="Klik untuk lihat prompt lengkap & tips"
                        className="mt-2.5 block w-full rounded-xl border border-[#E4E9E0] bg-[#F6F7F5] px-2.5 py-2 text-left transition hover:border-[#D7FF00]/50"
                      >
                        <p className="line-clamp-2 font-mono text-[11px] leading-relaxed text-[#263D2E]">
                          {item.prompt_text}
                        </p>
                      </button>

                      <div className="mt-auto flex items-center gap-2 pt-3">
                        <button
                          type="button"
                          onClick={() => void handleCopy(item.id, item.prompt_text!)}
                          className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                            isCopied
                              ? "bg-[#15803D] text-white"
                              : "bg-[#19241F] text-white hover:bg-[#FF6935]"
                          }`}
                        >
                          {isCopied ? <Check size={13} /> : <Copy size={13} />}
                          {isCopied ? "Tersalin!" : "Salin Prompt"}
                        </button>
                        {item.attachment_url ? (
                          <a
                            href={item.attachment_url}
                            target="_blank"
                            rel="noreferrer"
                            download={item.attachment_name || undefined}
                            title={`Download ${item.attachment_name || "File Lampiran"}`}
                            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#9B5CFF]/45 bg-[#9B5CFF]/15 px-3 py-2 text-xs font-bold text-[#E7D9FF] transition hover:bg-[#9B5CFF] hover:text-white"
                          >
                            <Download size={13} />
                            <span>File</span>
                          </a>
                        ) : null}
                      </div>
                    </>
                  ) : (
                    <div className="mt-3 flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[#D3DEC9] bg-[#F6F7F5] p-3.5 text-center">
                      <Lock size={16} className="text-[#FF6935]" />
                      <p className="mt-1.5 text-xs font-bold text-[#19241F]">
                        Prompt khusus member berakses
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#727874]">
                        Buka akses di menu Kelas &amp; Paket untuk menyalin prompt ini.
                      </p>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* Pagination Bar (< 1 2 3 ... >) */}
        {totalPages > 1 ? (
          <nav
            aria-label="Navigasi halaman galeri"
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

      {/* Full Detail & Media Preview Modal (Portaled to body so it always centers on viewport) */}
      {zoomedItem && typeof document !== "undefined"
        ? createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-label={zoomedItem.title}
              onClick={() => setZoomedItem(null)}
              className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-3 sm:p-4"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="relative flex max-h-[88dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#121218] text-white shadow-2xl"
              >
                <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold text-white">
                      {zoomedItem.title}
                    </p>
                    {zoomedItem.style_tag ? (
                      <p className="truncate text-[11px] text-white/55">
                        {zoomedItem.style_tag}
                      </p>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => setZoomedItem(null)}
                    aria-label="Tutup detail"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 transition hover:border-[#D7FF00] hover:text-[#D7FF00]"
                  >
                    <X size={15} />
                  </button>
                </div>

                <div className="grid max-h-[calc(88dvh-56px)] grid-cols-1 overflow-y-auto overscroll-contain md:grid-cols-2">
                  <div className="flex items-center justify-center bg-[#09090D] p-3">
                    {zoomedItem.media_type === "video" ? (
                      <video
                        src={zoomedItem.preview_url}
                        poster={zoomedItem.poster_url ?? undefined}
                        controls
                        playsInline
                        className="max-h-[45dvh] w-full rounded-lg object-contain md:max-h-[65dvh]"
                      />
                    ) : (
                      <img
                        src={zoomedItem.preview_url}
                        alt={zoomedItem.title}
                        className="max-h-[45dvh] w-auto max-w-full rounded-lg object-contain md:max-h-[65dvh]"
                      />
                    )}
                  </div>

                  <div className="flex flex-col gap-3 p-4">
                    {zoomedItem.has_access && zoomedItem.prompt_text ? (
                      <>
                        <div>
                          <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#D7FF00]">
                            Prompt Siap Salin
                          </p>
                          <pre className="mt-1.5 max-h-48 overflow-y-auto whitespace-pre-wrap rounded-xl border border-white/10 bg-[#0B0B10] p-3 font-mono text-xs leading-relaxed text-[#E4E4E7]">
                            {zoomedItem.prompt_text}
                          </pre>
                        </div>

                        {zoomedItem.notes ? (
                          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-xs leading-relaxed text-white/75">
                            <span className="font-bold text-white">Tips: </span>
                            {zoomedItem.notes}
                          </div>
                        ) : null}

                        <div className="mt-auto flex flex-col gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() =>
                              void handleCopy(zoomedItem.id, zoomedItem.prompt_text!)
                            }
                            className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
                              copiedId === zoomedItem.id
                                ? "bg-[#15803D] text-white"
                                : "bg-[#D7FF00] text-[#101010] hover:brightness-110"
                            }`}
                          >
                            {copiedId === zoomedItem.id ? (
                              <Check size={14} />
                            ) : (
                              <Copy size={13} />
                            )}
                            {copiedId === zoomedItem.id
                              ? "Tersalin ke Clipboard!"
                              : "Salin Prompt"}
                          </button>

                          {zoomedItem.attachment_url ? (
                            <a
                              href={zoomedItem.attachment_url}
                              target="_blank"
                              rel="noreferrer"
                              download={zoomedItem.attachment_name || undefined}
                              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#9B5CFF]/45 bg-[#9B5CFF]/15 px-4 py-2 text-xs font-bold text-[#E7D9FF] transition hover:bg-[#9B5CFF] hover:text-white"
                            >
                              <Download size={13} />
                              <span className="truncate">
                                Download {zoomedItem.attachment_name || "File Lampiran"}
                              </span>
                            </a>
                          ) : null}
                        </div>
                      </>
                    ) : (
                      <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-white/[0.03] p-5 text-center">
                        <Lock size={18} className="text-[#D7FF00]" />
                        <p className="mt-2 text-xs font-bold text-white">
                          Prompt khusus member berakses
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>,
            document.body
          )
        : null}
    </div>
  );
}
