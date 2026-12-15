"use client";

import { useCallback, useEffect, useState } from "react";
import { Copy, Film, Image as ImageIcon, Lock, Search } from "lucide-react";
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
  prompt_text: string | null;
  notes: string | null;
  is_preview: boolean;
  has_access: boolean;
};

export default function MemberGalleryView() {
  const [items, setItems] = useState<PublicGalleryItem[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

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
      };

      if (res.ok && json.ok) {
        setItems(json.data ?? []);
        setCategories(json.categories ?? []);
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

  const handleCopy = async (promptText: string) => {
    try {
      await navigator.clipboard.writeText(promptText);
      toast.success("Prompt berhasil disalin!");
    } catch {
      toast.error("Gagal menyalin prompt.");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategory("")}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
              selectedCategory === ""
                ? "border-[#111111] bg-[#111111] text-white"
                : "border-[#111111]/15 bg-white text-[#111111] hover:border-[#111111]"
            }`}
          >
            Semua Gaya
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                selectedCategory === cat
                  ? "border-[#111111] bg-[#FF5C28] text-white"
                  : "border-[#111111]/15 bg-white text-[#111111] hover:border-[#111111]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <label className="flex w-full sm:max-w-xs items-center gap-2 rounded-full border border-[#111111]/15 bg-white px-4 py-2 focus-within:border-[#111111]">
          <Search size={15} className="text-[#85857D]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari gaya atau tag..."
            className="w-full bg-transparent text-base sm:text-sm text-[#111111] outline-none placeholder:text-[#85857D]"
          />
        </label>
      </div>

      {loading ? (
        <p className="text-sm text-[#6B6B63]">Memuat Galeri Prompt...</p>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#111111]/20 bg-white px-4 py-8 text-center text-sm font-bold text-[#6B6B63]">
          Belum ada item galeri yang cocok.
        </div>
      ) : (
        <div className="dashboard-card-grid grid gap-4">
          {items.map((item) => (
            <article
              key={item.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-[#111111]/15 bg-white transition hover:border-[#111111]"
            >
              <div className="relative aspect-video w-full bg-[#111111]">
                {item.media_type === "video" ? (
                  <video
                    src={item.preview_url}
                    controls
                    muted
                    loop
                    playsInline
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
                      Gratis
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="flex min-w-0 flex-1 flex-col p-4">
                <h3 className="text-base font-extrabold text-[#111111]">
                  {item.title}
                </h3>
                {item.style_tag ? (
                  <p className="mt-0.5 text-xs font-semibold text-[#6B6B63]">
                    {item.style_tag}
                  </p>
                ) : null}

                {item.has_access && item.prompt_text ? (
                  <>
                    <pre className="mt-3 max-h-36 overflow-y-auto whitespace-pre-wrap [overflow-wrap:anywhere] rounded-2xl border border-[#111111]/10 bg-[#F7F6F2] p-3 font-mono text-[11px] text-[#111111]">
                      {item.prompt_text}
                    </pre>
                    {item.notes ? (
                      <p className="mt-2 text-xs text-[#6B6B63]">
                        Tips: {item.notes}
                      </p>
                    ) : null}
                    <div className="mt-auto pt-4">
                      <button
                        type="button"
                        onClick={() => void handleCopy(item.prompt_text!)}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-[#111111] bg-[#111111] px-4 py-2.5 text-xs font-extrabold text-white transition hover:border-[#FF5C28] hover:bg-[#FF5C28]"
                      >
                        <Copy size={13} />
                        Salin Prompt
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="mt-3 flex flex-1 flex-col justify-between rounded-2xl border border-dashed border-[#111111]/20 bg-[#F7F6F2] p-4 text-center">
                    <div>
                      <Lock size={18} className="mx-auto text-[#FF5C28]" />
                      <p className="mt-2 text-xs font-bold text-[#111111]">
                        Prompt khusus member berakses
                      </p>
                      <p className="mt-1 text-[11px] text-[#6B6B63]">
                        Dapatkan akses kelas untuk membuka dan menyalin prompt ini.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
