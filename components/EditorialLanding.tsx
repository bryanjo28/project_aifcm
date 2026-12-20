"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Bot,
  Briefcase,
  Check,
  ChevronDown,
  Copy,
  Download,
  Film,
  FlaskConical,
  FolderArchive,
  GraduationCap,
  Layers,
  Lock,
  Menu,
  Play,
  Sparkles,
  Users,
  Video,
  X,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { HeroVideoDeck } from "./MotionVideoShowcase";
import SmartVideo from "./SmartVideo";

type TeaserGalleryItem = {
  id: number;
  title: string;
  category: string;
  style_tag: string | null;
  media_type: "image" | "video";
  preview_url: string;
  prompt_text: string | null;
  is_preview: boolean;
  has_access: boolean;
};

const STYLE_MARQUEE_ITEMS = [
  "AI Video Automation",
  "Animasi Stickman 2D",
  "Cerita Anime AI",
  "Konten Misteri 9:16",
  "Motion 3D Visual",
  "Skill Pack Claude & Codex",
  "Faceless Monetization",
  "Galeri Prompt Siap Salin",
];

const ECOSYSTEM_PILLARS = [
  {
    name: "NO FACE Academy",
    desc: "Kelas praktik step-by-step dari nol sampai video siap upload.",
    icon: GraduationCap,
    accent: "border-[#9B5CFF]/40 bg-[#9B5CFF]/15 text-[#E7D9FF]",
  },
  {
    name: "NO FACE Lab",
    desc: "Eksperimen AI tools, skill pack, prompt & workflow otomatis.",
    icon: FlaskConical,
    accent: "border-[#D7FF00]/40 bg-[#D7FF00]/12 text-[#D7FF00]",
  },
  {
    name: "NO FACE Studio",
    desc: "Template siap edit, efek suara, & aset produksi konten 9:16.",
    icon: Play,
    accent: "border-[#E7D9FF]/35 bg-[#E7D9FF]/12 text-[#E7D9FF]",
  },
  {
    name: "NO FACE Community",
    desc: "Tempat sharing kreator faceless, feedback karya, & update bareng.",
    icon: Users,
    accent: "border-[#D7FF00]/35 bg-[#D7FF00]/10 text-[#D7FF00]",
  },
  {
    name: "NO FACE Business",
    desc: "Monetisasi konten, digital product, & bangun aset digital.",
    icon: Briefcase,
    accent: "border-[#9B5CFF]/35 bg-[#9B5CFF]/12 text-[#E7D9FF]",
  },
];

const FAQ_ITEMS = [
  {
    q: "Pemula yang belum pernah bikin video AI / animasi apakah bisa ikut?",
    a: "Bisa banget! Kurikulum NO FACE LAB disusun berurutan dari nol: pengenalan agen AI, cara pakai folder skill siap pakai, workflow stickman/anime/misteri/3D, sampai export MP4 siap posting.",
  },
  {
    q: "Bayarnya sekali atau langganan tiap bulan?",
    a: "Fleksibel sesuai kebutuhan: Gallery Pass cukup Rp20.000 untuk akses 30 hari penuh ke semua prompt & file skill, atau ambil paket NO FACE Lab Pro (Rp159.000) cukup sekali bayar untuk akses kelas + galeri selamanya.",
  },
  {
    q: "Apa saja yang bisa di-download di dalam Member Area?",
    a: "Selain video praktik HD, kamu bisa langsung download file skill (.zip/.md), panduan PDF, workflow setup, serta menyalin prompt siap pakai dari Galeri Gaya.",
  },
  {
    q: "Setelah daftar, bagaimana cara membuka akses penuhnya?",
    a: "Buat akun gratis dulu di halaman Daftar untuk intip teaser & prompt gratis. Setelah memilih Gallery Pass atau NO FACE Lab Pro lewat QRIS, akses langsung otomatis terbuka ke akunmu.",
  },
];

export default function EditorialLanding() {
  const [galleryItems, setGalleryItems] = useState<TeaserGalleryItem[]>([]);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [scrolled, setScrolled] = useState(false);
  const [showFloatingCta, setShowFloatingCta] = useState(false);
  const [ctaDismissed, setCtaDismissed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [copiedGalleryId, setCopiedGalleryId] = useState<number | null>(null);
  const [activeStripIdx, setActiveStripIdx] = useState<number | null>(null);
  const [currentUser, setCurrentUser] = useState<{
    name: string;
    role: "user" | "admin";
  } | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      setShowFloatingCta(window.scrollY > 520);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const apiBaseUrl =
          process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
          "http://localhost:4000";
        const res = await fetch(`${apiBaseUrl}/api/v1/user/me`, {
          credentials: "include",
          cache: "no-store",
        });
        if (!res.ok) return;
        const json = (await res.json()) as {
          ok: boolean;
          data?: { name: string; role: "user" | "admin" };
        };
        if (json.ok && json.data) {
          setCurrentUser(json.data);
        }
      } catch {
        // Guest visitor
      }
    };

    void checkSession();
  }, []);

  useEffect(() => {
    const loadTeaserGallery = async () => {
      try {
        const apiBaseUrl =
          process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
          "http://localhost:4000";

        const res = await fetch(
          `${apiBaseUrl}/api/v1/public/gallery?page=1&limit=3`,
          { cache: "no-store" }
        );

        const json = (await res.json()) as {
          ok: boolean;
          data?: TeaserGalleryItem[];
        };

        if (res.ok && json.ok && json.data) {
          setGalleryItems(json.data);
        }
      } catch {
        // Keep landing resilient even if backend is offline
      }
    };

    void loadTeaserGallery();
  }, []);

  const visibleGallery = galleryItems.slice(0, 3);

  const handleCopyPrompt = async (id: number, prompt: string) => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopiedGalleryId(id);
      toast.success("Prompt gratis berhasil disalin!");
      window.setTimeout(() => {
        setCopiedGalleryId((prev) => (prev === id ? null : prev));
      }, 2000);
    } catch {
      toast.error("Gagal menyalin prompt.");
    }
  };

  return (
    <div className="bg-noface-grid min-h-screen bg-[#101010] text-[#F5F5F5]">
      {/* Fixed Futuristic Frosted-Dark Floating Navbar */}
      <div
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled ? "px-3 pt-3 md:px-6" : "px-3 pt-4 md:px-6"
        }`}
      >
        <header
          className={`mx-auto flex items-center justify-between gap-3 rounded-full border backdrop-blur-xl transition-all duration-300 ${
            scrolled
              ? "max-w-4xl border-white/15 bg-[#121218]/85 px-3.5 py-2 shadow-[0_14px_40px_rgba(0,0,0,0.6)] sm:px-5"
              : "max-w-6xl border-white/10 bg-[#121218]/70 px-4 py-2.5 shadow-[0_8px_28px_rgba(0,0,0,0.4)] sm:px-6"
          }`}
        >
          <Link
            href="/"
            className="inline-flex shrink-0 items-center gap-2.5 text-xs font-extrabold tracking-[0.14em] text-[#F5F5F5]"
          >
            <img
              src="/brand/nofacelab-mascot.webp"
              alt="NO FACE LAB"
              className="h-8 w-8 rounded-full border border-[#D7FF00]/60 bg-[#101010] object-cover shadow-[0_0_14px_rgba(215,255,0,0.3)]"
            />
            <span className="flex items-center gap-1">
              <span>NO FACE</span>
              <span className="rounded bg-[#D7FF00] px-1.5 py-0.5 text-[10px] font-black text-[#101010]">
                LAB
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-7 text-xs font-semibold text-[#A1A1AA] md:flex">
            <a href="#materi" className="transition hover:text-[#D7FF00]">
              Isi Kelas
            </a>
            <a href="#galeri" className="transition hover:text-[#D7FF00]">
              Galeri Prompt
            </a>
            <a href="#testimoni" className="transition hover:text-[#D7FF00]">
              Testimoni
            </a>
            <a href="#harga" className="transition hover:text-[#D7FF00]">
              Paket
            </a>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {currentUser ? (
              <Link
                href={currentUser.role === "admin" ? "/admin?tab=overview" : "/user"}
                className="btn-neon-lime rounded-full bg-[#D7FF00] px-3.5 py-2 text-xs font-extrabold text-[#101010] sm:px-4"
              >
                Dashboard ({currentUser.name.split(" ")[0]})
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden rounded-full px-3.5 py-2 text-xs font-bold text-[#D4D4D8] transition hover:bg-white/10 hover:text-white sm:inline-flex"
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  className="btn-neon-lime rounded-full bg-[#D7FF00] px-3.5 py-2 text-xs font-extrabold text-[#101010] sm:px-4"
                >
                  Mulai Belajar
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? "Tutup menu" : "Buka menu"}
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#F5F5F5] transition hover:border-[#D7FF00] hover:text-[#D7FF00] md:hidden"
            >
              {mobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </header>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen ? (
          <div className="mx-auto mt-2 max-w-4xl rounded-3xl border border-white/15 bg-[#14141B]/95 p-4 shadow-[0_20px_50px_rgba(0,0,0,0.75)] backdrop-blur-xl md:hidden">
            <nav className="flex flex-col gap-1 text-sm font-bold text-[#F5F5F5]">
              {[
                { href: "#materi", label: "Isi Kelas & Ecosystem" },
                { href: "#galeri", label: "Galeri Prompt" },
                { href: "#testimoni", label: "Testimoni Member" },
                { href: "#harga", label: "Paket & Harga" },
                { href: "#faq", label: "FAQ" },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-2xl px-3.5 py-2.5 transition hover:bg-white/8 hover:text-[#D7FF00]"
                >
                  {item.label}
                </a>
              ))}
            </nav>
            {!currentUser ? (
              <div className="mt-3 flex gap-2 border-t border-white/10 pt-3">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 rounded-full border border-white/15 py-2.5 text-center text-xs font-bold text-[#F5F5F5]"
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 rounded-full bg-[#D7FF00] py-2.5 text-center text-xs font-extrabold text-[#101010]"
                >
                  Daftar Gratis
                </Link>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Hero Section: Futuristic Neon Cyber-Lab Split + 9:16 Fanned Video Deck */}
      <section className="relative overflow-hidden px-4 pb-16 pt-28 md:px-6 md:pb-24 md:pt-32">
        {/* Ambient Cyber Glows (zero-blur radial gradients for smooth scrolling) */}
        <div className="pointer-events-none absolute -left-32 top-10 h-[380px] w-[380px] rounded-full bg-[radial-gradient(circle,rgba(155,92,255,0.22)_0%,transparent_70%)]" />
        <div className="pointer-events-none absolute -right-24 top-24 h-[340px] w-[340px] rounded-full bg-[radial-gradient(circle,rgba(215,255,0,0.14)_0%,transparent_70%)]" />

        {/* Floating Real AI Logos in Hero Top (Desktop — 4 clean balanced badges) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-24 mx-auto hidden h-[360px] max-w-6xl xl:block"
        >
          <div className="absolute -left-14 top-4 flex h-12 w-12 -rotate-12 items-center justify-center rounded-2xl border border-white/15 bg-[#15151E] p-2.5 shadow-[0_12px_30px_rgba(0,0,0,0.65)]">
            <img src="/brand/ai-logos/claude.webp" alt="Claude" className="h-full w-full object-contain" />
          </div>
          <div className="absolute left-[45%] -top-4 flex h-11 w-11 rotate-6 items-center justify-center rounded-2xl border border-white/20 bg-white p-1.5 shadow-[0_12px_30px_rgba(0,0,0,0.65)]">
            <img src="/brand/ai-logos/chatgpt.webp" alt="ChatGPT" className="h-full w-full object-contain" />
          </div>
          <div className="absolute -right-10 top-6 flex h-12 w-12 rotate-12 items-center justify-center rounded-2xl border border-white/15 bg-[#15151E] p-2 shadow-[0_12px_30px_rgba(0,0,0,0.65)]">
            <img src="/brand/ai-logos/blender.webp" alt="Blender" className="h-full w-full object-contain" />
          </div>
          <div className="absolute -right-12 top-60 flex h-12 w-12 -rotate-12 items-center justify-center rounded-2xl border border-white/15 bg-[#15151E] p-2 shadow-[0_12px_30px_rgba(0,0,0,0.65)]">
            <img src="/brand/ai-logos/roblox-studio.webp" alt="Roblox Studio" className="h-full w-full object-contain" />
          </div>
        </div>

        <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          <div className="text-center lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#9B5CFF]/40 bg-[#9B5CFF]/12 px-4 py-1.5 text-xs font-bold text-[#E7D9FF] backdrop-blur-md">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#D7FF00] text-[#101010]">
                <Zap size={11} />
              </span>
              NO FACE LAB • AI × Tools × Automation
            </div>

            <h1 className="font-display mt-6 text-4xl font-extrabold leading-[1.08] tracking-[-0.03em] text-[#F5F5F5] sm:text-5xl md:text-[58px]">
              Your Skills.{" "}
              <span className="inline-block text-[#D7FF00] transition duration-300 hover:drop-shadow-[0_0_24px_rgba(215,255,0,0.45)]">
                Your Digital
              </span>{" "}
              <span className="inline-block rounded-2xl border border-[#9B5CFF]/45 bg-[#9B5CFF]/20 px-3.5 py-0.5 text-[#E7D9FF]">
                Faceless Empire.
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[#A1A1AA] md:text-lg lg:mx-0">
              Bangun mesin konten faceless tanpa tampil di depan kamera — lengkap dengan{" "}
              <strong className="font-semibold text-[#F5F5F5]">
                5 format video AI (Misteri, Stickman 2D, Anime AI, 3D, &amp; Motion)
              </strong>
              , file skill siap pakai, dan galeri prompt tinggal salin.
            </p>

            {/* Primary CTA Buttons */}
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
              <Link
                href={currentUser ? "/user" : "/register"}
                className="btn-neon-lime inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#D7FF00] px-7 py-3.5 text-sm font-extrabold text-[#101010]"
              >
                <span>
                  {currentUser ? "Buka Member Area" : "Daftar & Intip Preview Gratis"}
                </span>
                <ArrowRight size={16} className="shrink-0" />
              </Link>
              <a
                href="#materi"
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-bold text-[#F5F5F5] backdrop-blur-md transition hover:border-[#9B5CFF] hover:bg-[#9B5CFF]/15"
              >
                <Play size={15} className="text-[#D7FF00]" />
                Lihat Isi Kelas
              </a>
            </div>

            {/* Trust Pills */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2 lg:justify-start">
              {["Beli sekali", "Pakai berkali-kali", "Bisa dari HP"].map((pill) => (
                <span
                  key={pill}
                  className="rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs font-bold text-[#E4E4E7]"
                >
                  {pill}
                </span>
              ))}
            </div>

            {/* Quick Proof Stats */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-semibold text-[#A1A1AA] lg:justify-start">
              <span className="inline-flex items-center gap-1.5">
                <Bot size={14} className="text-[#D7FF00]" />
                Claude • Codex • Antigravity
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FolderArchive size={14} className="text-[#9B5CFF]" />
                File Skill .ZIP Siap Pakai
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check size={14} className="text-[#D7FF00]" />
                Sekali Bayar • Akses Selamanya
              </span>
            </div>
          </div>

          {/* Right Column: Interactive 9:16 Fanned Video Deck */}
          <div className="flex flex-col items-center">
            <HeroVideoDeck />
          </div>
        </div>

        {/* Ultra-Lightweight 5-Card Tilted Strip (WebP Posters at idle, 1 active video on hover/tap) */}
        <div className="mx-auto mt-12 max-w-6xl overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="flex min-w-max items-center justify-center gap-3.5 px-4 py-6 sm:gap-5">
            {[
              { label: "Konten Misteri", src: "/videos/showcase/enfield-preview.mp4", poster: "/videos/showcase/enfield-preview.webp", tilt: "-rotate-3 translate-y-3" },
              { label: "Motion 3D", src: "/videos/showcase/bukit-3d.mp4", poster: "/videos/showcase/bukit-3d.webp", tilt: "-rotate-1 translate-y-1" },
              { label: "Stickman 2D", src: "/videos/showcase/pulang.mp4", poster: "/videos/showcase/pulang.webp", tilt: "rotate-0 -translate-y-2 border-[#D7FF00]/45 shadow-[0_18px_45px_rgba(215,255,0,0.14)]" },
              { label: "AI Motion", src: "/videos/showcase/heyjasz-motion.mp4", poster: "/videos/showcase/heyjasz-motion.webp", tilt: "rotate-1 translate-y-1" },
              { label: "Animasi Cerita", src: "/videos/showcase/an-rumah-sakit.mp4", poster: "/videos/showcase/an-rumah-sakit.webp", tilt: "rotate-3 translate-y-3" },
            ].map((card, idx) => {
              const isActive = activeStripIdx === idx;
              return (
                <div
                  key={card.label}
                  onMouseEnter={() => setActiveStripIdx(idx)}
                  onMouseLeave={() => setActiveStripIdx((prev) => (prev === idx ? null : prev))}
                  onClick={() => setActiveStripIdx((prev) => (prev === idx ? null : idx))}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveStripIdx((prev) => (prev === idx ? null : idx));
                    }
                  }}
                  aria-label={`Putar preview ${card.label}`}
                  className={`group relative h-[260px] w-[152px] shrink-0 cursor-pointer overflow-hidden rounded-2xl border border-white/15 bg-[#121218] shadow-[0_16px_40px_rgba(0,0,0,0.7)] transition-transform duration-300 hover:z-10 hover:rotate-0 hover:-translate-y-3 hover:border-[#D7FF00]/75 sm:h-[310px] sm:w-[186px] ${card.tilt}`}
                >
                  {isActive ? (
                    <video
                      src={card.src}
                      poster={card.poster}
                      autoPlay
                      muted
                      loop
                      playsInline
                      preload="auto"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <img
                      src={card.poster}
                      alt={card.label}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  )}
                  <span className="absolute left-2.5 top-2.5 rounded-full border border-white/15 bg-black/85 px-2.5 py-0.5 text-[10px] font-extrabold text-[#D7FF00]">
                    {card.label}
                  </span>
                  {!isActive && (
                    <span className="pointer-events-none absolute bottom-2.5 right-2.5 inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-black/75 text-[#D7FF00] transition group-hover:scale-110">
                      <Play size={11} className="ml-0.5 fill-current" />
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Full-Width Edge-to-Edge Futuristic Neon Marquee Ribbon */}
      <div className="relative w-full overflow-hidden border-y border-white/10 bg-[#14141B] py-3.5">
        <div className="animate-marquee flex items-center gap-8 px-4">
          {[
            ...STYLE_MARQUEE_ITEMS,
            ...STYLE_MARQUEE_ITEMS,
            ...STYLE_MARQUEE_ITEMS,
          ].map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex items-center gap-3 whitespace-nowrap text-xs font-extrabold uppercase tracking-[0.12em] text-[#E4E4E7]"
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  idx % 2 === 0
                    ? "bg-[#D7FF00] shadow-[0_0_8px_rgba(215,255,0,0.7)]"
                    : "bg-[#9B5CFF] shadow-[0_0_8px_rgba(155,92,255,0.7)]"
                }`}
              />
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* NO FACE Ecosystem & What You Get Bento */}
      <section id="materi" className="scroll-mt-24 px-4 py-12 md:px-6 md:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D7FF00]/35 bg-[#D7FF00]/10 px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.14em] text-[#D7FF00]">
                <Layers size={13} />
                NO FACE Ecosystem
              </span>
              <h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-[#F5F5F5] md:text-5xl">
                Semua yang kamu butuhkan dalam{" "}
                <span className="text-[#D7FF00]">1 Member Area.</span>
              </h2>
            </div>
            <p className="max-w-sm text-sm text-[#A1A1AA]">
              Create Without Being Seen — satu ekosistem terpadu untuk belajar AI, otomasi konten, sampai monetisasi.
            </p>
          </div>

          {/* 5 Ecosystem Cards from Brand System */}
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {ECOSYSTEM_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <article
                  key={pillar.name}
                  className="noface-glass group flex flex-col rounded-3xl p-5 transition duration-300 hover:-translate-y-1 hover:border-[#D7FF00]/45"
                >
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-2xl border ${pillar.accent}`}
                  >
                    <Icon size={18} />
                  </span>
                  <h3 className="mt-4 text-sm font-extrabold text-[#F5F5F5]">
                    {pillar.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">
                    {pillar.desc}
                  </p>
                </article>
              );
            })}
          </div>

          {/* Bento Highlights */}
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-12">
            {/* Hero Dark Glass Card */}
            <article className="relative overflow-hidden rounded-[32px] border border-[#9B5CFF]/35 bg-gradient-to-br from-[#1B162A] via-[#15151C] to-[#121218] p-7 md:col-span-7">
              <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(155,92,255,0.25)_0%,transparent_70%)]" />
              <div className="relative flex h-full flex-col justify-between">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D7FF00]/35 bg-[#D7FF00]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#D7FF00]">
                    <Video size={13} />
                    Video Praktik HD + CDN Cepat
                  </span>
                  <h3 className="font-display mt-4 text-2xl font-extrabold leading-tight text-[#F5F5F5] md:text-3xl">
                    Belajar step-by-step tanpa muter-muter teori.
                  </h3>
                  <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#A1A1AA]">
                    Setiap modul langsung praktik: setup agen AI, bedah 5 format video viral, manajemen aset, sampai render HD siap upload.
                  </p>
                </div>
                <div className="mt-6 flex flex-wrap gap-2">
                  {[
                    "Setup Agen AI",
                    "Stickman 9 Format",
                    "Cerita Anime AI",
                    "Arsip Misteri & 3D",
                  ].map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/12 bg-white/5 px-3 py-1 text-xs font-semibold text-[#E7D9FF]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </article>

            {/* Neon Lime Accent Card */}
            <article className="flex flex-col justify-between rounded-[32px] bg-[#D7FF00] p-7 text-[#101010] shadow-[0_18px_45px_rgba(215,255,0,0.18)] md:col-span-5">
              <div>
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#101010] text-[#D7FF00]">
                  <FolderArchive size={20} />
                </span>
                <h3 className="font-display mt-4 text-2xl font-extrabold leading-tight">
                  File Skill &amp; Template Siap Download
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#101010]/80">
                  Unduh paket skill `.zip`, preset scene, efek suara, dan panduan PDF langsung dari dalam Member Area.
                </p>
              </div>
              <div className="mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-[#101010] px-4 py-2 text-xs font-extrabold text-[#D7FF00]">
                <Download size={13} />
                Siap Pakai &amp; Update Berkala
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Futuristic Dark Glass Panel — Koleksi Gaya & Prompt */}
      <section id="galeri" className="scroll-mt-24 px-4 py-8 md:px-6 md:py-10">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[30px] border border-white/10 bg-gradient-to-br from-[#191526] via-[#13131A] to-[#111514] px-5 py-8 shadow-[0_24px_60px_rgba(0,0,0,0.65)] md:rounded-[36px] md:px-8 md:py-10">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(155,92,255,0.2)_0%,transparent_70%)]" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(215,255,0,0.12)_0%,transparent_70%)]" />

          <div className="relative">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D7FF00]/35 bg-[#D7FF00]/10 px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.14em] text-[#D7FF00]">
                  <Sparkles size={13} />
                  Koleksi Gaya &amp; Prompt
                </span>
                <h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-[#F5F5F5] md:text-4xl">
                  Pilih gaya. Salin prompt.
                </h2>
                <p className="mt-1.5 max-w-xl text-sm text-[#A1A1AA]">
                  Coba prompt gratis. Koleksi lengkap ada di Member Area.
                </p>
              </div>

              <Link
                href={currentUser ? "/user" : "/register"}
                className="btn-neon-lime inline-flex w-fit items-center gap-2 whitespace-nowrap rounded-full bg-[#D7FF00] px-4 py-2.5 text-xs font-extrabold text-[#101010]"
              >
                <span>Lihat Semua Prompt</span>
                <ArrowRight size={14} className="shrink-0" />
              </Link>
            </div>

            {visibleGallery.length === 0 ? (
              <div className="mt-8 rounded-3xl border border-dashed border-white/15 bg-white/5 p-10 text-center text-sm font-semibold text-[#A1A1AA]">
                Koleksi gaya &amp; prompt akan segera tampil di sini.
              </div>
            ) : (
              <>
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {visibleGallery.slice(0, 3).map((item) => {
                  const isCopied = copiedGalleryId === item.id;
                  return (
                    <article
                      key={item.id}
                      className="noface-glass group flex flex-col overflow-hidden rounded-[24px] transition duration-300 hover:-translate-y-1.5 hover:border-[#D7FF00]/50 hover:shadow-[0_18px_40px_rgba(0,0,0,0.6)]"
                    >
                      <div className="relative aspect-video w-full overflow-hidden bg-[#101010]">
                        {item.media_type === "video" ? (
                          <SmartVideo
                            src={item.preview_url}
                            autoPlay={false}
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
                            loading="lazy"
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                        )}
                        <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/65 to-transparent" />
                        <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-black/80 px-2.5 py-1 text-[10px] font-bold uppercase text-[#E7D9FF]">
                          {item.category}
                        </span>
                        {item.is_preview ? (
                          <span className="absolute right-3 top-3 rounded-full bg-[#D7FF00] px-2.5 py-1 text-[10px] font-extrabold text-[#101010] shadow-xs">
                            Gratis Dicoba
                          </span>
                        ) : null}
                      </div>

                      <div className="flex flex-1 flex-col p-4">
                        <h3 className="font-display text-base font-extrabold text-[#F5F5F5]">
                          {item.title}
                        </h3>
                        {item.style_tag ? (
                          <p className="mt-0.5 text-xs font-medium text-[#A1A1AA]">
                            {item.style_tag}
                          </p>
                        ) : null}

                        {item.prompt_text ? (
                          <>
                            <p className="mt-3 line-clamp-3 rounded-2xl border border-white/10 bg-[#0D0D11] p-3 font-mono text-[11px] leading-relaxed text-[#D4D4D8]">
                              {item.prompt_text}
                            </p>
                            <div className="mt-auto pt-4">
                              <button
                                type="button"
                                onClick={() =>
                                  void handleCopyPrompt(item.id, item.prompt_text!)
                                }
                                className={`inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
                                  isCopied
                                    ? "bg-[#22C55E] text-[#101010]"
                                    : "bg-[#D7FF00] text-[#101010] hover:bg-[#E5FF52]"
                                }`}
                              >
                                {isCopied ? <Check size={13} /> : <Copy size={12} />}
                                {isCopied ? "Tersalin ke Clipboard!" : "Salin Prompt Gratis"}
                              </button>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="relative mt-3 overflow-hidden rounded-2xl border border-white/10 bg-[#0D0D11] p-3">
                              <p
                                aria-hidden="true"
                                className="line-clamp-3 select-none font-mono text-[11px] leading-relaxed text-[#A1A1AA] blur-[4px]"
                              >
                                Vertical 9:16 stylized cinematic lighting with smooth camera orbit, moody neon rim light, high retention pacing and clean visual storytelling.
                              </p>
                              <div className="absolute inset-0 flex items-center justify-center bg-[#101010]/45 backdrop-blur-[1px]">
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#9B5CFF]/50 bg-[#17171F]/95 px-3 py-1 text-[11px] font-bold text-[#E7D9FF]">
                                  <Lock size={11} className="text-[#D7FF00]" />
                                  Khusus Member
                                </span>
                              </div>
                            </div>
                            <div className="mt-auto pt-4">
                              <Link
                                href={currentUser ? "/user" : "/register"}
                                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-[#F5F5F5] transition hover:border-[#9B5CFF] hover:bg-[#9B5CFF] hover:text-white"
                              >
                                <Lock size={12} className="text-[#D7FF00]" />
                                Buka Akses Prompt
                              </Link>
                            </div>
                          </>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
              {galleryItems.length > 3 ? (
                <div className="mt-4 flex flex-wrap items-center justify-center gap-x-1.5 text-xs text-[#A1A1AA]">
                  <span><strong className="text-[#D7FF00]">100+ gaya &amp; prompt</strong> tersedia di Member Area.</span>
                  <Link
                    href={currentUser ? "/user" : "/register"}
                    className="inline-flex items-center gap-1 font-bold text-[#F5F5F5] underline decoration-[#D7FF00]/60 underline-offset-4 transition hover:text-[#D7FF00]"
                  >
                    <span>Lihat semua</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              ) : null}
              </>
            )}
          </div>
        </div>
      </section>

      {/* Member Results / Testimoni Section */}
      <section id="testimoni" className="relative scroll-mt-24 overflow-hidden px-4 py-14 md:px-6 md:py-20">
        {/* Subtle Ambient AI Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[360px] w-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(155,92,255,0.14)_0%,rgba(215,255,0,0.06)_45%,transparent_72%)]"
        />

        <div className="mx-auto max-w-5xl">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#9B5CFF]/40 bg-[#9B5CFF]/15 px-4 py-1 text-xs font-extrabold uppercase tracking-[0.14em] text-[#E7D9FF]">
              <span className="text-[#D7FF00]">✦</span>
              Hasil Nyata Member
            </span>
            <h2 className="font-display mt-3 text-2xl font-extrabold tracking-tight text-[#F5F5F5] md:text-4xl">
              Dari nol sampai tembus ratusan ribu views.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              {
                initials: "RP",
                avatarGrad: "from-[#9B5CFF] to-[#D7FF00]",
                metric: "148K Views",
                niche: "Konten Misteri 9:16",
                quote:
                  "Baru 4 hari pakai template arsip misteri & prompt dari Galeri, video ke-3 langsung tembus 148K views di Reels tanpa pernah tampil muka.",
                author: "Raka P.",
                role: "Kreator Faceless • Jakarta",
                featured: false,
              },
              {
                initials: "DA",
                avatarGrad: "from-[#D7FF00] to-[#22C55E]",
                metric: "30 Menit / Video",
                niche: "Animasi Stickman 2D",
                quote:
                  "Tadinya edit 1 video butuh seharian. Sekarang tinggal salin prompt + pakai file skill dari kelas, 30 menit kelar dari HP.",
                author: "Dina A.",
                role: "Part-time Creator • Bandung",
                featured: true,
              },
              {
                initials: "FM",
                avatarGrad: "from-[#9B5CFF] to-[#38BDF8]",
                metric: "312K Views",
                niche: "AI Motion & 3D",
                quote:
                  "Yang paling kepake itu Galeri Prompt-nya. Setiap bingung mau bikin gaya visual apa, tinggal pilih, salin, langsung render.",
                author: "Fajar M.",
                role: "Digital Freelancer • Surabaya",
                featured: false,
              },
            ].map((item) => (
              <article
                key={item.author}
                className={`noface-glass relative flex flex-col justify-between overflow-hidden rounded-[26px] p-6 transition duration-300 hover:-translate-y-1.5 ${
                  item.featured
                    ? "border-[#D7FF00]/45 shadow-[0_18px_50px_rgba(215,255,0,0.08)]"
                    : "hover:border-[#9B5CFF]/50"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-4 top-2 font-serif text-6xl font-black leading-none text-white/[0.04]"
                >
                  &ldquo;
                </span>
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#D7FF00]/15 px-3 py-1 text-xs font-black text-[#D7FF00]">
                      {item.metric}
                    </span>
                    <span className="text-[11px] font-bold text-[#E7D9FF]">
                      {item.niche}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center gap-0.5 text-xs text-[#D7FF00]" aria-label="5 bintang">
                    ★★★★★
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#D4D4D8]">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>
                <div className="mt-5 flex items-center gap-3 border-t border-white/10 pt-3.5">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${item.avatarGrad} text-xs font-black text-[#101010]`}
                  >
                    {item.initials}
                  </span>
                  <div>
                    <p className="text-xs font-extrabold text-white">{item.author}</p>
                    <p className="text-[11px] text-[#A1A1AA]">{item.role}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="harga" className="scroll-mt-24 px-4 py-14 md:px-6 md:py-24">
        <div className="mx-auto max-w-5xl">
          <div className="text-center">
            <span className="inline-flex rounded-full border border-[#D7FF00]/40 bg-[#D7FF00]/12 px-4 py-1 text-xs font-extrabold uppercase tracking-[0.14em] text-[#D7FF00]">
              Sekali Bayar • Akses Selamanya
            </span>
            <h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-[#F5F5F5] md:text-5xl">
              Pilih paket yang pas buat kamu.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Gallery Pass — Rp20.000 / 30 hari */}
            <article className="noface-glass flex flex-col rounded-[32px] p-8">
              <span className="inline-flex w-fit rounded-full border border-[#E7D9FF]/30 bg-[#E7D9FF]/10 px-3 py-1 text-xs font-extrabold text-[#E7D9FF]">
                NO FACE Club Gallery Pass
              </span>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="font-display text-4xl font-extrabold text-[#F5F5F5]">
                  Rp20.000
                </span>
                <span className="text-xs font-semibold text-[#A1A1AA]">
                  / 30 hari
                </span>
              </div>
              <p className="mt-2 text-sm text-[#A1A1AA]">
                Cocok buat kamu yang cuma butuh akses penuh ke seluruh koleksi Prompt &amp; Style Library siap salin tanpa kelas video.
              </p>

              <ul className="mt-6 space-y-3 text-sm text-[#D4D4D8]">
                {[
                  "Buka 100% koleksi Galeri Gaya & Prompt siap salin",
                  "Update gaya & prompt AI baru setiap minggu",
                  "Aktif penuh 30 hari & bisa diperpanjang kapan saja",
                  "Akses instan otomatis setelah bayar QRIS",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#9B5CFF]/25 text-[#E7D9FF]">
                      <Check size={12} />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-8">
                <Link
                  href={currentUser ? "/user" : "/register"}
                  className="inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-full border border-white/15 bg-white/8 px-6 py-3.5 text-sm font-extrabold text-[#F5F5F5] transition hover:border-[#D7FF00] hover:bg-[#D7FF00] hover:text-[#101010]"
                >
                  <span>Ambil Gallery Pass • Rp20.000</span>
                  <ArrowRight size={15} className="shrink-0" />
                </Link>
              </div>
            </article>

            {/* Plus — Highlighted Flagship Rp199.000 */}
            <article className="relative flex flex-col rounded-[32px] border-2 border-[#D7FF00]/75 bg-gradient-to-b from-[#1D182E] via-[#15151E] to-[#101015] p-8 shadow-[0_24px_65px_rgba(215,255,0,0.14)]">
              <span className="absolute -top-3.5 right-6 rounded-full bg-[#D7FF00] px-3.5 py-1 text-[11px] font-black uppercase tracking-[0.14em] text-[#101010] shadow-[0_0_20px_rgba(215,255,0,0.45)]">
                PALING LENGKAP
              </span>
              <span className="inline-flex w-fit rounded-full border border-[#9B5CFF]/50 bg-[#9B5CFF]/20 px-3 py-1 text-xs font-extrabold text-[#E7D9FF]">
                NO FACE Lab PRO
              </span>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="font-display text-4xl font-extrabold text-[#D7FF00]">
                  Rp159.000
                </span>
                <span className="text-xs font-semibold text-[#A1A1AA]">
                  sekali bayar
                </span>
              </div>
              <p className="mt-2 text-sm text-[#D4D4D8]">
                Semua isi Basic ditambah bonus 5 format skill pack AI lengkap, scene sinematik, &amp; akses komunitas member.
              </p>

              <ul className="mt-6 space-y-3 text-sm text-[#F5F5F5]">
                {[
                  "Semua materi & file di NO FACE Lab Basic",
                  "Bonus Skill Pack 5 Format (Stickman, Anime, Misteri, 3D, Motion)",
                  "Akses penuh seluruh Galeri Prompt & Update 1 Tahun",
                  "Grup komunitas Discord / WhatsApp member",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#D7FF00] text-[#101010]">
                      <Check size={12} />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-8">
                <Link
                  href={currentUser ? "/user" : "/register"}
                  className="btn-neon-lime inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#D7FF00] px-6 py-3.5 text-sm font-extrabold text-[#101010]"
                >
                  <span>Ambil Pro • Rp159.000</span>
                  <ArrowRight size={15} className="shrink-0" />
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="scroll-mt-24 px-4 pb-20 pt-4 md:px-6 md:pb-24">
        <div className="mx-auto max-w-3xl">
          <div className="text-center">
            <span className="inline-flex rounded-full border border-[#9B5CFF]/40 bg-[#9B5CFF]/15 px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.14em] text-[#E7D9FF]">
              Pertanyaan Umum
            </span>
            <h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-[#F5F5F5] md:text-4xl">
              Masih ada yang bikin ragu?
            </h2>
          </div>

          <div className="mt-8 space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={item.q}
                  className={`overflow-hidden rounded-2xl border transition ${
                    isOpen
                      ? "border-[#D7FF00]/50 bg-[#17171F]"
                      : "border-white/10 bg-[#131319] hover:border-white/20"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-extrabold text-[#F5F5F5]"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      size={18}
                      className={`shrink-0 text-[#D7FF00] transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen ? (
                    <div className="border-t border-white/8 px-5 py-4 text-sm leading-relaxed text-[#A1A1AA]">
                      {item.a}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Closing CTA Banner with NO FACE LAB Mascot */}
      <section className="px-4 pb-16 pt-2 md:px-6 md:pb-20">
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[36px] border border-[#9B5CFF]/40 bg-gradient-to-br from-[#1B162C] via-[#14141C] to-[#101312] p-7 shadow-[0_24px_70px_rgba(0,0,0,0.65)] md:p-10">
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(215,255,0,0.16)_0%,transparent_70%)]" />
          <div className="pointer-events-none absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(155,92,255,0.22)_0%,transparent_70%)]" />

          <div className="relative flex flex-col items-center justify-between gap-7 text-center md:flex-row md:text-left">
            <div className="flex flex-col items-center gap-5 sm:flex-row">
              <img
                src="/brand/nofacelab-mascot.webp"
                alt="NO FACE LAB Mascot"
                className="h-20 w-20 shrink-0 rounded-3xl border-2 border-[#D7FF00]/65 bg-[#101010] object-cover shadow-[0_0_30px_rgba(215,255,0,0.22)]"
              />
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D7FF00]/35 bg-[#D7FF00]/10 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#D7FF00]">
                  <Zap size={11} />
                  Sekali Bayar • Akses Selamanya
                </span>
                <h2 className="font-display mt-2.5 text-2xl font-extrabold tracking-tight text-[#F5F5F5] sm:text-3xl">
                  Siap bangun Digital Faceless Empire-mu?
                </h2>
                <p className="mt-1.5 max-w-lg text-sm text-[#A1A1AA]">
                  Daftar akun dalam 30 detik, intip preview gratis, lalu buka akses penuh 5 format video AI + skill pack lewat QRIS.
                </p>
              </div>
            </div>

            <Link
              href={currentUser ? "/user" : "/register"}
              className="btn-neon-lime inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#D7FF00] px-7 py-3.5 text-sm font-extrabold text-[#101010]"
            >
              <span>{currentUser ? "Buka Member Area" : "Daftar & Ambil Akses"}</span>
              <ArrowRight size={16} className="shrink-0" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer with NO FACE LAB Neon Emblem */}
      <footer className="border-t border-white/10 bg-[#0C0C10] px-4 pb-24 pt-12 md:px-6 md:pb-24">
        <div className="mx-auto max-w-6xl">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:gap-10">
            {/* Brand Column */}
            <div className="md:col-span-5">
              <img
                src="/brand/nofacelab-emblem.webp"
                alt="NO FACE LAB — AI × Tools × Experiments × Automation"
                className="h-12 w-auto object-contain"
              />
              <p className="mt-3 max-w-xs text-xs leading-relaxed text-[#A1A1AA]">
                Your Skills. Your Digital Empire. Platform belajar video AI faceless, skill pack siap pakai, &amp; galeri prompt Indonesia.
              </p>
              <p className="mt-2 font-mono text-[11px] text-[#71717A]">
                nofacelab.ai.id
              </p>
            </div>

            {/* Links Columns */}
            <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:col-span-7">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-white/50">
                  Jelajahi
                </p>
                <ul className="mt-3 space-y-2.5 text-xs font-semibold text-[#A1A1AA]">
                  <li>
                    <a href="#materi" className="transition hover:text-[#D7FF00]">
                      Isi Kelas
                    </a>
                  </li>
                  <li>
                    <a href="#galeri" className="transition hover:text-[#D7FF00]">
                      Galeri Prompt
                    </a>
                  </li>
                  <li>
                    <a href="#testimoni" className="transition hover:text-[#D7FF00]">
                      Testimoni
                    </a>
                  </li>
                  <li>
                    <a href="#harga" className="transition hover:text-[#D7FF00]">
                      Paket &amp; Harga
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-white/50">
                  Member &amp; Bantuan
                </p>
                <ul className="mt-3 space-y-2.5 text-xs font-semibold text-[#A1A1AA]">
                  <li>
                    <Link href="/login" className="transition hover:text-[#D7FF00]">
                      Masuk Member
                    </Link>
                  </li>
                  <li>
                    <Link href="/register" className="transition hover:text-[#D7FF00]">
                      Daftar Akun
                    </Link>
                  </li>
                  <li>
                    <a
                      href={
                        process.env.NEXT_PUBLIC_SUPPORT_URL ||
                        "https://wa.me/6285172136908?text=Halo%20Admin%20NO%20FACE%20LAB%2C%20saya%20mau%20tanya"
                      }
                      target="_blank"
                      rel="noreferrer"
                      className="transition hover:text-[#D7FF00]"
                    >
                      Hubungi Admin
                    </a>
                  </li>
                </ul>
              </div>

              <div className="col-span-2 sm:col-span-1">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-white/50">
                  Kebijakan
                </p>
                <ul className="mt-3 space-y-2.5 text-xs font-semibold text-[#A1A1AA]">
                  <li>
                    <Link href="/terms" className="transition hover:text-[#D7FF00]">
                      Syarat &amp; Ketentuan
                    </Link>
                  </li>
                  <li>
                    <Link href="/privacy" className="transition hover:text-[#D7FF00]">
                      Kebijakan Privasi
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Bottom Legal & Version Bar */}
          <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-5 text-[11px] text-[#71717A] sm:flex-row sm:items-center">
            <p>
              &copy; 2026 NO FACE LAB. All rights reserved.
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              <span>Produk digital &amp; akses instan (non-refundable)</span>
              <span>•</span>
              <span className="rounded-full border border-white/12 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#D7FF00]">
                v1.0.0
              </span>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Slim CTA Pill (appears smoothly after scrolling past Hero) */}
      {showFloatingCta && !ctaDismissed ? (
        <div className="fixed bottom-4 left-1/2 z-40 w-[calc(100%-1.5rem)] max-w-xl -translate-x-1/2">
          <div className="flex items-center justify-between gap-2.5 rounded-full border border-white/15 bg-[#121219]/92 py-2 pl-4 pr-2 shadow-[0_18px_50px_rgba(0,0,0,0.75)] backdrop-blur-xl sm:gap-4 sm:pl-5">
            <div className="flex min-w-0 items-center gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#D7FF00]/15 text-[#D7FF00]">
                <Zap size={13} />
              </span>
              <p className="truncate text-xs font-bold text-[#F5F5F5]">
                <span className="hidden sm:inline">100+ Galeri Prompt &amp; Skill AI • </span>
                <span className="text-[#D7FF00]">Mulai Rp20rb</span>
                <span className="hidden text-[#A1A1AA] sm:inline"> via QRIS</span>
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <Link
                href={currentUser ? "/user" : "/register"}
                className="btn-neon-lime inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#D7FF00] px-4 py-2 text-xs font-extrabold text-[#101010]"
              >
                <span>{currentUser ? "Member Area" : "Ambil Akses"}</span>
                <ArrowRight size={13} className="shrink-0" />
              </Link>
              <button
                type="button"
                onClick={() => setCtaDismissed(true)}
                aria-label="Tutup banner"
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#A1A1AA] transition hover:bg-white/10 hover:text-white"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
