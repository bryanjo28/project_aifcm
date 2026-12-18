"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Film,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import SmartVideo from "./SmartVideo";

export type ShowcaseReel = {
  id: string;
  title: string;
  category: string;
  views: string;
  src: string;
  caption: string;
  isHero?: boolean;
};

export const SHOWCASE_REELS: ShowcaseReel[] = [
  // 1. Konten Misteri
  {
    id: "enfield",
    title: "The Enfield Poltergeist",
    category: "Konten Misteri",
    views: "927K",
    src: "/videos/showcase/enfield-preview.mp4",
    caption: "Storytelling misteri 9:16 dengan pacing dramatis & visual AI.",
    isHero: true,
  },
  {
    id: "bermuda",
    title: "Arsip Misteri: Segitiga Bermuda",
    category: "Konten Misteri",
    views: "540K",
    src: "/videos/showcase/bermuda-preview.mp4",
    caption: "Format narasi arsip misteri 9:16 yang langsung menahan retensi.",
  },
  {
    id: "conjuring",
    title: "Kisah Nyata The Conjuring",
    category: "Konten Misteri",
    views: "412K",
    src: "/videos/showcase/conjuring-preview.mp4",
    caption: "Visual sinematik + transisi atmosfer horor faceless.",
  },
  {
    id: "anneliese",
    title: "Kasus Anneliese Michel (60s)",
    category: "Konten Misteri",
    views: "365K",
    src: "/videos/showcase/anneliese-preview.mp4",
    caption: "Pacing 60 detik padat, lighting moody & motion kamera halus.",
  },

  // 2. Animasi Stickman 2D
  {
    id: "pulang",
    title: "Kirim Uang vs Pulang",
    category: "Animasi Stickman",
    views: "927K",
    src: "/videos/showcase/pulang.mp4",
    caption: "Satu karakter, dua pilihan hidup — format viral 2D stickman AI.",
    isHero: true,
  },
  {
    id: "nikah",
    title: "Siapa yang Siap Pas Mau Nikah?",
    category: "Animasi Stickman",
    views: "394K",
    src: "/videos/showcase/nikah.mp4",
    caption: "Perbandingan visual split-screen otomatis dari 1 prompt teks.",
  },
  {
    id: "gerobak",
    title: "Sama-Sama Mau Jualan",
    category: "Animasi Stickman",
    views: "344K",
    src: "/videos/showcase/gerobak.mp4",
    caption: "Overthinker vs Doer — resep animasi edukasi finansial 9:16.",
  },
  {
    id: "satu-pipa",
    title: "Gaji Cuma Satu Pipa",
    category: "Animasi Stickman",
    views: "208K",
    src: "/videos/showcase/satu-pipa.mp4",
    caption: "Analogi visual tajam yang gampang bikin penonton save & share.",
  },

  // 3. Cerita Anime AI
  {
    id: "an-pintu",
    title: "Pintu di Ujung Gang",
    category: "Cerita Anime AI",
    views: "480K",
    src: "/videos/showcase/an-pintu.mp4",
    caption: "Cerita misteri gaya anime — gambar hingga gerakannya dibuat AI.",
    isHero: true,
  },
  {
    id: "an-bilik-foto",
    title: "Bilik Foto Mal",
    category: "Cerita Anime AI",
    views: "310K",
    src: "/videos/showcase/an-bilik-foto.mp4",
    caption: "Karakter konsisten tiap adegan dengan atmosfer thriller harian.",
  },
  {
    id: "an-rumah-sakit",
    title: "Lorong Rumah Sakit",
    category: "Cerita Anime AI",
    views: "275K",
    src: "/videos/showcase/an-rumah-sakit.mp4",
    caption: "Storytelling horor psikologis dengan subtitle & pacing otomatis.",
  },

  // 4. Animasi 3D
  {
    id: "tanjakan-3d",
    title: "Tanjakan 3D Visual",
    category: "Animasi 3D",
    views: "290K",
    src: "/videos/showcase/tanjakan-3d.mp4",
    caption: "Visual 3D metafora perjalanan & progres yang langsung eye-catching.",
  },
  {
    id: "bukit-3d",
    title: "Bukit 3D + Data Lari",
    category: "Animasi 3D",
    views: "230K",
    src: "/videos/showcase/bukit-3d.mp4",
    caption: "Kombinasi terrain 3D & data overlay untuk konten edukasi modern.",
  },

  // 5. AI Motion & Edit
  {
    id: "heyjasz-motion",
    title: "AI Motion Graphics Workflow",
    category: "AI Motion & Edit",
    views: "320K",
    src: "/videos/showcase/heyjasz-motion.mp4",
    caption: "Motion graphics modern & transisi dinamis dibantu agen AI.",
  },
  {
    id: "heyjasz-ai-edit",
    title: "Auto-Edit Video AI",
    category: "AI Motion & Edit",
    views: "260K",
    src: "/videos/showcase/heyjasz-ai-edit.mp4",
    caption: "Potong pacing, b-roll, dan efek visual jauh lebih cepat dengan skill AI.",
  },
  {
    id: "heyjasz-skill",
    title: "Resep Skill Pack AI",
    category: "AI Motion & Edit",
    views: "195K",
    src: "/videos/showcase/heyjasz-skill.mp4",
    caption: "Tinggal panggil folder skill, agen AI bantu susun sampai render.",
  },
];

const SHOWCASE_CATEGORIES = [
  "Semua",
  "Konten Misteri",
  "Animasi Stickman",
  "Cerita Anime AI",
  "Animasi 3D",
  "AI Motion & Edit",
] as const;

export function HeroVideoDeck() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [unmutedId, setUnmutedId] = useState<string | null>(null);
  const deckRef = useRef<HTMLDivElement>(null);
  const isHoveredRef = useRef(false);
  const isVisibleRef = useRef(true);
  const deckItems = useMemo(
    () => SHOWCASE_REELS.filter((item) => item.isHero),
    []
  );

  // Track visibility so auto-advance pauses when hero scrolls out of view
  useEffect(() => {
    const el = deckRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = Boolean(entries[0]?.isIntersecting);
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Auto-advance hero deck every 4.5s (pauses on hover, unmute, offscreen, hidden tab, or reduced motion)
  useEffect(() => {
    if (deckItems.length <= 1) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      if (
        isHoveredRef.current ||
        !isVisibleRef.current ||
        document.hidden ||
        unmutedId !== null
      ) {
        return;
      }
      setActiveIndex((prev) => (prev + 1) % deckItems.length);
    }, 4500);

    return () => window.clearInterval(timer);
  }, [activeIndex, deckItems.length, unmutedId]);

  return (
    <div
      ref={deckRef}
      onMouseEnter={() => {
        isHoveredRef.current = true;
      }}
      onMouseLeave={() => {
        isHoveredRef.current = false;
      }}
      className="relative mx-auto flex h-[395px] w-full max-w-[330px] items-center justify-center sm:h-[470px] sm:max-w-[420px]"
    >
      {/* Lightweight radial glow behind fanned cards (zero GPU blur filter) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-full"
        style={{
          background:
            "radial-gradient(circle at 50% 45%, rgba(155,92,255,0.28) 0%, rgba(215,255,0,0.12) 42%, rgba(16,16,16,0) 72%)",
        }}
      />

      {deckItems.map((reel, idx) => {
        const offset = (idx - activeIndex + deckItems.length) % deckItems.length;
        const isFront = offset === 0;
        const isRight = offset === 1;

        const positionClasses = isFront
          ? "z-30 translate-x-0 translate-y-0 rotate-0 scale-100 opacity-100 border-[#D7FF00]/75 shadow-[0_28px_70px_-15px_rgba(215,255,0,0.22),0_0_0_1px_rgba(215,255,0,0.35)]"
          : isRight
            ? "z-20 translate-x-9 translate-y-3 rotate-[6deg] scale-[0.86] opacity-85 border-white/15 sm:translate-x-14 sm:rotate-[7deg] sm:scale-[0.88] hover:translate-x-11 sm:hover:translate-x-16 hover:rotate-[9deg] hover:border-[#9B5CFF]/60 cursor-pointer shadow-[0_18px_36px_-15px_rgba(0,0,0,0.7)]"
            : "z-10 -translate-x-9 translate-y-3 -rotate-[6deg] scale-[0.86] opacity-85 border-white/15 sm:-translate-x-14 sm:-rotate-[7deg] sm:scale-[0.88] hover:-translate-x-11 sm:hover:-translate-x-16 hover:-rotate-[9deg] hover:border-[#9B5CFF]/60 cursor-pointer shadow-[0_18px_36px_-15px_rgba(0,0,0,0.7)]";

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
            className={`absolute aspect-[9/16] w-[205px] overflow-hidden rounded-[26px] border-2 bg-[#101010] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:w-[248px] sm:rounded-[28px] ${positionClasses}`}
          >
            <SmartVideo
              src={reel.src}
              poster={reel.src.replace(/\.mp4$/, ".webp")}
              autoPlay
              active={isFront}
              priority={isFront}
              muted={isMuted}
              className="h-full w-full object-cover"
            />

            {/* Top gradient & Mute button */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/70 to-transparent" />
            <div className="absolute left-3 top-3 rounded-full border border-white/15 bg-black/80 px-2.5 py-1 text-[10px] font-bold text-[#E7D9FF]">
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
                className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/80 text-[#F5F5F5] transition hover:scale-110 hover:border-[#D7FF00] hover:bg-[#D7FF00] hover:text-[#101010]"
              >
                {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
              </button>
            ) : null}

            {/* Bottom info overlay */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent p-3.5 text-left text-[#F5F5F5]">
              <span className="inline-flex items-center gap-1 rounded-full bg-black/75 px-2 py-0.5 text-[10px] font-bold">
                <Eye size={11} className="text-[#D7FF00]" />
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
      <div className="absolute -bottom-2 z-40 flex items-center gap-2 rounded-full border border-white/15 bg-[#16161C]/95 px-3.5 py-1.5 shadow-lg">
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
                ? "w-6 bg-[#D7FF00] shadow-[0_0_10px_rgba(215,255,0,0.6)]"
                : "w-2 bg-white/25 hover:bg-white/50"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export default function MotionVideoShowcase() {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const firstSetRef = useRef<HTMLDivElement>(null);
  const isHoveredRef = useRef(false);
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartScrollRef = useRef(0);
  const autoScrollAccRef = useRef(0);
  const [selectedCategory, setSelectedCategory] = useState<string>("Semua");
  const [unmutedKey, setUnmutedKey] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const filtered = useMemo(
    () =>
      selectedCategory === "Semua"
        ? SHOWCASE_REELS
        : SHOWCASE_REELS.filter((r) => r.category === selectedCategory),
    [selectedCategory]
  );

  // Repeat short categories so one loop set is always wider than the desktop viewport
  const baseReels = useMemo(() => {
    const minItemsPerSet = 6;
    const repeatCount = Math.max(1, Math.ceil(minItemsPerSet / filtered.length));
    const list: ShowcaseReel[] = [];
    for (let i = 0; i < repeatCount; i += 1) {
      list.push(...filtered);
    }
    return list;
  }, [filtered]);

  const normalizeScroll = useCallback(() => {
    const el = scrollerRef.current;
    const setEl = firstSetRef.current;
    if (!el || !setEl) return;
    const setWidth = setEl.offsetWidth;
    if (setWidth <= 0) return;

    if (el.scrollLeft >= setWidth + 2) {
      el.scrollLeft -= setWidth;
    } else if (el.scrollLeft <= 2) {
      el.scrollLeft += setWidth;
    }
  }, []);

  // Position at the start of the second copy so users can immediately scroll left or right
  useEffect(() => {
    const resetPosition = () => {
      const el = scrollerRef.current;
      const setEl = firstSetRef.current;
      if (!el || !setEl) return;
      const setWidth = setEl.offsetWidth;
      if (setWidth > 0) {
        el.scrollLeft = setWidth;
      }
    };

    const rafId = requestAnimationFrame(resetPosition);
    window.addEventListener("resize", resetPosition);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resetPosition);
    };
  }, [baseReels]);

  const sectionRef = useRef<HTMLElement>(null);
  const isSectionVisibleRef = useRef(true);

  // Only run rAF auto-scroll while the showcase section is actually in viewport
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === "undefined") {
      isSectionVisibleRef.current = true;
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        isSectionVisibleRef.current = Boolean(entries[0]?.isIntersecting);
      },
      { threshold: 0.05 }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  // Smooth continuous auto-scroll; pauses on offscreen, hidden tab, hover, drag, unmute, or reduced motion
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let rafId = 0;
    let lastTime = performance.now();
    const speedPxPerSec = 36;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const el = scrollerRef.current;
      if (
        el &&
        isSectionVisibleRef.current &&
        !document.hidden &&
        !isHoveredRef.current &&
        !isDraggingRef.current &&
        unmutedKey === null
      ) {
        autoScrollAccRef.current += speedPxPerSec * dt;
        const step = Math.floor(autoScrollAccRef.current);
        if (step >= 1) {
          el.scrollLeft += step;
          autoScrollAccRef.current -= step;
          normalizeScroll();
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [normalizeScroll, unmutedKey]);

  const scrollByCards = (direction: -1 | 1) => {
    const el = scrollerRef.current;
    const setEl = firstSetRef.current;
    if (!el || !setEl) return;
    const setWidth = setEl.offsetWidth;
    if (setWidth <= 0) return;

    // Pre-shift away from edges so smooth scrollBy never hits a boundary
    if (direction === -1 && el.scrollLeft < 320) {
      el.scrollLeft += setWidth;
    } else if (direction === 1 && el.scrollLeft > setWidth * 1.5) {
      el.scrollLeft -= setWidth;
    }

    el.scrollBy({ left: direction * 290, behavior: "smooth" });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const el = scrollerRef.current;
    if (!el) return;
    isDraggingRef.current = true;
    setIsDragging(true);
    dragStartXRef.current = e.clientX;
    dragStartScrollRef.current = el.scrollLeft;
    el.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const el = scrollerRef.current;
    if (!el) return;
    const dx = e.clientX - dragStartXRef.current;
    el.scrollLeft = dragStartScrollRef.current - dx;
    normalizeScroll();
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="contoh-video"
      className="relative scroll-mt-24 px-4 py-12 md:px-6 md:py-20"
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#9B5CFF]/40 bg-[#9B5CFF]/15 px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.14em] text-[#E7D9FF]">
              <Film size={13} className="text-[#D7FF00]" />
              AI Video Lab Showcase
            </span>
            <h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-[#F5F5F5] md:text-5xl">
              5 format video AI yang{" "}
              <span className="text-[#D7FF00]">siap kamu salin.</span>
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#A1A1AA]">
              Mulai dari konten misteri, stickman 2D, cerita anime AI, animasi 3D, sampai AI motion edit — semua resep &amp; skill pack-nya tersedia di dalam kelas.
            </p>
          </div>

          <div className="hidden items-center gap-2 self-end md:flex">
            <button
              type="button"
              aria-label="Geser kiri"
              onClick={() => scrollByCards(-1)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#17171D] text-[#F5F5F5] transition hover:border-[#D7FF00] hover:bg-[#D7FF00] hover:text-[#101010]"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              aria-label="Geser kanan"
              onClick={() => scrollByCards(1)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#17171D] text-[#F5F5F5] transition hover:border-[#D7FF00] hover:bg-[#D7FF00] hover:text-[#101010]"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Category Filter Tabs (1-row horizontal swipe on mobile, wrap on sm+) */}
        <div className="-mx-4 mt-5 flex flex-nowrap gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:mt-6 sm:flex-wrap sm:overflow-visible sm:px-0">
          {SHOWCASE_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setUnmutedKey(null);
                  autoScrollAccRef.current = 0;
                }}
                className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-xs font-extrabold transition ${
                  active
                    ? "border-[#D7FF00] bg-[#D7FF00] text-[#101010] shadow-[0_0_20px_rgba(215,255,0,0.3)]"
                    : "border-white/12 bg-[#17171D]/90 text-[#A1A1AA] hover:border-[#9B5CFF]/60 hover:text-[#F5F5F5]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Infinite Horizontal 9:16 Reels Carousel */}
        <div
          ref={scrollerRef}
          onScroll={normalizeScroll}
          onMouseEnter={() => {
            isHoveredRef.current = true;
          }}
          onMouseLeave={() => {
            isHoveredRef.current = false;
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          className={`mt-4 flex select-none overflow-x-auto pb-5 pt-3 touch-pan-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
            isDragging ? "cursor-grabbing" : "cursor-grab"
          }`}
        >
          {[0, 1].map((copyIdx) => (
            <div
              key={`${selectedCategory}-copy-${copyIdx}`}
              ref={copyIdx === 0 ? firstSetRef : undefined}
              className="flex shrink-0 gap-3.5 pr-3.5 sm:gap-4 sm:pr-4"
            >
              {baseReels.map((reel, idx) => {
                const instanceKey = `${selectedCategory}-${copyIdx}-${idx}-${reel.id}`;
                const isMuted = unmutedKey !== instanceKey;
                return (
                  <article
                    key={instanceKey}
                    className="group w-[215px] shrink-0 sm:w-[258px]"
                  >
                    <div className="relative aspect-[9/16] w-full overflow-hidden rounded-[26px] border border-white/12 bg-[#17171D] shadow-[0_14px_34px_rgba(0,0,0,0.5)] transition duration-300 group-hover:-translate-y-1.5 group-hover:border-[#D7FF00]/70 group-hover:shadow-[0_22px_48px_rgba(215,255,0,0.14)]">
                      <SmartVideo
                        src={reel.src}
                        autoPlay
                        loop
                        muted={isMuted}
                        playsInline
                        draggable={false}
                        className="pointer-events-none h-full w-full object-cover"
                      />

                      <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/70 to-transparent" />
                      <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-black/80 px-2.5 py-1 text-[10px] font-bold text-[#E7D9FF]">
                        {reel.category}
                      </span>

                      <button
                        type="button"
                        aria-label={isMuted ? "Nyalakan suara" : "Matikan suara"}
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={() => setUnmutedKey(isMuted ? instanceKey : null)}
                        className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border transition hover:scale-110 ${
                          isMuted
                            ? "border-white/15 bg-black/80 text-[#F5F5F5] hover:border-[#D7FF00] hover:bg-[#D7FF00] hover:text-[#101010]"
                            : "border-[#D7FF00] bg-[#D7FF00] text-[#101010]"
                        }`}
                      >
                        {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                      </button>

                      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-3.5 text-white">
                        <span className="inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-0.5 text-[11px] font-bold">
                          <Eye size={11} className="text-[#D7FF00]" />
                          {reel.views}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 px-1">
                      <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-[#F5F5F5]">
                        <Sparkles size={12} className="shrink-0 text-[#9B5CFF]" />
                        <span className="line-clamp-1">{reel.title}</span>
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#A1A1AA]">
                        {reel.caption}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
