"use client";

import { useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Film,
  Volume2,
  VolumeX,
} from "lucide-react";

export type ShowcaseReel = {
  id: string;
  title: string;
  category: string;
  views: string;
  src: string;
  caption: string;
};

/**
 * Template daftar video showcase 9:16 — nanti cukup ganti/tambah URL video
 * (bisa dari /videos/showcase/... atau link Cloudflare/Backblaze CDN).
 */
export const SHOWCASE_REELS: ShowcaseReel[] = [
  {
    id: "enfield",
    title: "The Enfield Poltergeist",
    category: "Konten Misteri",
    views: "927K",
    src: "/videos/showcase/enfield-poltergeist.mp4",
    caption: "Storytelling misteri 9:16 dengan pacing dramatis & visual AI.",
  },
  {
    id: "bermuda",
    title: "Arsip Misteri: Segitiga Bermuda",
    category: "Konten Misteri",
    views: "540K",
    src: "/videos/showcase/segitiga-bermuda.mp4",
    caption: "Format narasi arsip misteri 9:16 yang langsung menahan retensi.",
  },
  {
    id: "conjuring",
    title: "Kisah Nyata The Conjuring",
    category: "Konten Misteri",
    views: "412K",
    src: "/videos/showcase/the-conjuring.mp4",
    caption: "Visual sinematik + transisi atmosfer horor faceless.",
  },
  {
    id: "anneliese",
    title: "Kasus Anneliese Michel (60s)",
    category: "Konten Misteri",
    views: "365K",
    src: "/videos/showcase/anneliese-michel.mp4",
    caption: "Pacing 60 detik padat, lighting moody & motion kamera halus.",
  },
];

function HeroDeckVideo({
  src,
  isFront,
  isMuted,
}: {
  src: string;
  isFront: boolean;
  isMuted: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (isFront) {
      el.play().catch(() => {
        // Ignore mobile autoplay restrictions if any
      });
    } else {
      el.pause();
    }
  }, [isFront]);

  return (
    <video
      ref={videoRef}
      src={src}
      loop
      muted={isMuted}
      playsInline
      preload={isFront ? "auto" : "metadata"}
      className="h-full w-full object-cover"
    />
  );
}

export function HeroVideoDeck() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [unmutedId, setUnmutedId] = useState<string | null>(null);
  const deckItems = SHOWCASE_REELS.slice(0, 3);

  return (
    <div className="relative mx-auto flex h-[395px] w-full max-w-[330px] items-center justify-center sm:h-[470px] sm:max-w-[420px]">
      {/* Soft warm glow behind fanned cards */}
      <div className="pointer-events-none absolute inset-6 rounded-full bg-gradient-to-tr from-[#FF5C28]/25 via-[#FFD84D]/30 to-[#14B8A6]/20 blur-2xl" />

      {deckItems.map((reel, idx) => {
        const offset = (idx - activeIndex + deckItems.length) % deckItems.length;
        // 0 = front center, 1 = right back, 2 = left back
        const isFront = offset === 0;
        const isRight = offset === 1;

        const positionClasses = isFront
          ? "z-30 translate-x-0 translate-y-0 rotate-0 scale-100 opacity-100 shadow-[0_28px_60px_-15px_rgba(19,32,46,0.45)]"
          : isRight
            ? "z-20 translate-x-9 translate-y-3 rotate-[6deg] scale-[0.86] opacity-90 sm:translate-x-14 sm:rotate-[7deg] sm:scale-[0.88] hover:translate-x-11 sm:hover:translate-x-16 hover:rotate-[9deg] cursor-pointer shadow-[0_18px_36px_-15px_rgba(19,32,46,0.3)]"
            : "z-10 -translate-x-9 translate-y-3 -rotate-[6deg] scale-[0.86] opacity-90 sm:-translate-x-14 sm:-rotate-[7deg] sm:scale-[0.88] hover:-translate-x-11 sm:hover:-translate-x-16 hover:-rotate-[9deg] cursor-pointer shadow-[0_18px_36px_-15px_rgba(19,32,46,0.3)]";

        const isMuted = unmutedId !== reel.id || !isFront;

        return (
          <div
            key={reel.id}
            onClick={() => {
              if (!isFront) {
                setActiveIndex(idx);
                setUnmutedId(null);
              }
            }}
            className={`absolute aspect-[9/16] w-[205px] overflow-hidden rounded-[26px] border-2 border-white/80 bg-[#13202E] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:w-[248px] sm:rounded-[28px] ${positionClasses}`}
          >
            <HeroDeckVideo src={reel.src} isFront={isFront} isMuted={isMuted} />

            {/* Top gradient & Mute button */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/55 to-transparent" />
            <div className="absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-md">
              {reel.category}
            </div>

            {isFront ? (
              <button
                type="button"
                aria-label={isMuted ? "Nyalakan suara" : "Matikan suara"}
                onClick={(e) => {
                  e.stopPropagation();
                  setUnmutedId(isMuted ? reel.id : null);
                }}
                className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md transition hover:scale-110 hover:bg-[#FF5C28]"
              >
                {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
              </button>
            ) : null}

            {/* Bottom info overlay */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-3.5 text-left text-white">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold backdrop-blur-md">
                <Eye size={11} className="text-[#FFD84D]" />
                {reel.views}
              </span>
              <p className="mt-1.5 line-clamp-1 text-xs font-extrabold">
                {reel.title}
              </p>
            </div>
          </div>
        );
      })}

      {/* Deck dots selector */}
      <div className="absolute -bottom-2 z-40 flex items-center gap-2 rounded-full border border-[#13202E]/10 bg-white/90 px-3 py-1.5 shadow-sm backdrop-blur-sm">
        {deckItems.map((reel, idx) => (
          <button
            key={reel.id}
            type="button"
            aria-label={`Lihat ${reel.title}`}
            onClick={() => {
              setActiveIndex(idx);
              setUnmutedId(null);
            }}
            className={`h-2 rounded-full transition-all ${
              idx === activeIndex
                ? "w-6 bg-[#FF5C28]"
                : "w-2 bg-[#13202E]/25 hover:bg-[#13202E]/50"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export default function MotionVideoShowcase() {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("Konten Misteri");
  const [unmutedId, setUnmutedId] = useState<string | null>(null);

  const categories = ["Konten Misteri"];
  const filtered = SHOWCASE_REELS.filter((r) => r.category === selectedCategory);

  const scrollByCards = (direction: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * 290, behavior: "smooth" });
  };

  return (
    <section id="contoh-video" className="px-4 py-14 md:px-6 md:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0EB] px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.14em] text-[#FF5C28]">
              <Film size={13} />
              Cuplikan Hasil Konten
            </span>
            <h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-[#13202E] md:text-5xl">
              Format video yang bisa kamu bikin.
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#48596B]">
              Semua resep, workflow, dan aset di balik video 9:16 di bawah ini ada di dalam kelas. Tap ikon suara untuk dengar audionya.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full border px-4 py-2 text-xs font-bold transition ${
                  selectedCategory === cat
                    ? "border-[#13202E] bg-[#13202E] text-white"
                    : "border-[#13202E]/12 bg-white text-[#48596B] hover:border-[#13202E]/35"
                }`}
              >
                {cat}
              </button>
            ))}

            <div className="ml-1 hidden items-center gap-1.5 sm:flex">
              <button
                type="button"
                aria-label="Geser kiri"
                onClick={() => scrollByCards(-1)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#13202E]/12 bg-white text-[#13202E] shadow-xs transition hover:border-[#13202E] hover:bg-[#13202E] hover:text-white"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                aria-label="Geser kanan"
                onClick={() => scrollByCards(1)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#13202E]/12 bg-white text-[#13202E] shadow-xs transition hover:border-[#13202E] hover:bg-[#13202E] hover:text-white"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal 9:16 Reels Strip */}
        <div
          ref={scrollerRef}
          className="mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {filtered.map((reel) => {
            const isMuted = unmutedId !== reel.id;
            return (
              <article
                key={reel.id}
                className="group w-[245px] shrink-0 snap-start sm:w-[265px]"
              >
                <div className="relative aspect-[9/16] overflow-hidden rounded-[26px] border border-[#13202E]/12 bg-[#13202E] shadow-[0_14px_34px_-14px_rgba(19,32,46,0.28)] transition duration-300 group-hover:-translate-y-1.5 group-hover:shadow-[0_22px_44px_-14px_rgba(19,32,46,0.38)]">
                  <video
                    src={reel.src}
                    autoPlay
                    loop
                    muted={isMuted}
                    playsInline
                    preload="metadata"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                  />

                  <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/50 to-transparent" />
                  <span className="absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-md">
                    {reel.category}
                  </span>

                  <button
                    type="button"
                    aria-label={isMuted ? "Nyalakan suara" : "Matikan suara"}
                    onClick={() => setUnmutedId(isMuted ? reel.id : null)}
                    className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-md transition hover:scale-110 hover:bg-[#FF5C28]"
                  >
                    {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
                  </button>

                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent p-3.5 text-white">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold backdrop-blur-md">
                      <Eye size={12} className="text-[#FFD84D]" />
                      {reel.views}
                    </span>
                  </div>
                </div>

                <h3 className="mt-3 text-sm font-extrabold text-[#13202E]">
                  {reel.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#48596B]">
                  {reel.caption}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
