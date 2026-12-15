"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Box,
  Check,
  ChevronDown,
  Copy,
  Download,
  Film,
  FolderArchive,
  Layers,
  Lock,
  Menu,
  Play,
  Sparkles,
  Video,
  X,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import MotionVideoShowcase, { HeroVideoDeck } from "./MotionVideoShowcase";
import PromptPlaygroundSection from "./PromptPlaygroundSection";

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
  "Isometric 3D Room",
  "Clay Render Explainer",
  "Kinetic Typography",
  "Product Turntable 3D",
  "Camera Flythrough",
  "Blender Workflow",
  "Loop Reels 9:16",
  "Lighting Studio 3D",
];

const FAQ_ITEMS = [
  {
    q: "Pemula banget yang belum pernah bikin 3D apakah bisa ikut?",
    a: "Bisa banget! Kurikulum disusun berurutan dari nol: pengenalan tools, setup scene dasar, animasi kamera, sampai export video pertamamu siap upload.",
  },
  {
    q: "Bayarnya sekali atau langganan tiap bulan?",
    a: "Cukup sekali bayar untuk akses selamanya, termasuk update materi video baru, file skill pack, dan tambahan gaya di Galeri Prompt.",
  },
  {
    q: "Apa saja yang bisa di-download di dalam Member Area?",
    a: "Selain video praktik HD, kamu bisa langsung download file .zip, project .blend, template, panduan PDF, serta menyalin prompt dari Galeri Gaya.",
  },
  {
    q: "Setelah daftar, bagaimana cara membuka akses penuh kelas?",
    a: "Buat akun gratis dulu di halaman Daftar untuk intip preview & teaser gratis. Begitu kamu ambil paket Basic atau Plus, akses penuh langsung dibuka ke akunmu.",
  },
];

export default function EditorialLanding() {
  const [galleryItems, setGalleryItems] = useState<TeaserGalleryItem[]>([]);
  const [galleryCategories, setGalleryCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [copiedGalleryId, setCopiedGalleryId] = useState<number | null>(null);
  const [currentUser, setCurrentUser] = useState<{
    name: string;
    role: "user" | "admin";
  } | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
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
          `${apiBaseUrl}/api/v1/public/gallery?page=1&limit=12`,
          { cache: "no-store" }
        );

        const json = (await res.json()) as {
          ok: boolean;
          data?: TeaserGalleryItem[];
          categories?: string[];
        };

        if (res.ok && json.ok && json.data) {
          setGalleryItems(json.data);
          setGalleryCategories(json.categories ?? []);
        }
      } catch {
        // Keep landing resilient even if backend is offline
      }
    };

    void loadTeaserGallery();
  }, []);

  const visibleGallery = useMemo(() => {
    const filtered = selectedCategory
      ? galleryItems.filter((item) => item.category === selectedCategory)
      : galleryItems;
    return filtered.slice(0, 6);
  }, [galleryItems, selectedCategory]);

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
    <div className="bg-dot-cream min-h-screen text-[#13202E]">
      {/* Fixed Frosted-Glass Floating Navbar (morphs on scroll) */}
      <div
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled ? "px-3 pt-3 md:px-6" : "px-3 pt-4 md:px-6"
        }`}
      >
        <header
          className={`mx-auto flex items-center justify-between gap-3 rounded-full border backdrop-blur-xl transition-all duration-300 ${
            scrolled
              ? "max-w-4xl border-[#13202E]/12 bg-white/80 px-4 py-2 shadow-[0_12px_36px_rgba(19,32,46,0.12)] sm:px-5"
              : "max-w-6xl border-[#13202E]/10 bg-white/65 px-5 py-3 shadow-[0_6px_24px_rgba(19,32,46,0.06)] sm:px-6"
          }`}
        >
          <Link
            href="/"
            className="inline-flex shrink-0 items-center gap-2 text-[11px] font-extrabold tracking-[0.14em] text-[#13202E] sm:text-xs sm:tracking-[0.16em]"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FF5C28] text-white shadow-xs">
              <Box size={14} />
            </span>
            <span>NEXT LEVEL</span>
          </Link>

          <nav className="hidden items-center gap-7 text-xs font-semibold text-[#48596B] md:flex">
            <a href="#contoh-video" className="transition hover:text-[#13202E]">
              Contoh Video
            </a>
            <a href="#materi" className="transition hover:text-[#13202E]">
              Isi Kelas
            </a>
            <a href="#galeri" className="transition hover:text-[#13202E]">
              Galeri Prompt
            </a>
            <a href="#harga" className="transition hover:text-[#13202E]">
              Paket
            </a>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {currentUser ? (
              <Link
                href={currentUser.role === "admin" ? "/admin?tab=overview" : "/user"}
                className="rounded-full bg-[#13202E] px-3.5 py-2 text-xs font-extrabold text-white transition hover:bg-[#FF5C28] sm:px-4"
              >
                Dashboard ({currentUser.name.split(" ")[0]})
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden rounded-full px-3.5 py-2 text-xs font-bold text-[#13202E]/80 transition hover:bg-[#13202E]/6 hover:text-[#13202E] sm:inline-flex"
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  className="rounded-full bg-[#FF5C28] px-3.5 py-2 text-xs font-extrabold text-white shadow-[0_6px_18px_rgba(255,92,40,0.28)] transition hover:bg-[#E84D1B] sm:px-4"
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
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#13202E]/10 bg-white/80 text-[#13202E] transition hover:bg-[#13202E]/5 md:hidden"
            >
              {mobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </header>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen ? (
          <div className="mx-auto mt-2 max-w-4xl rounded-3xl border border-[#13202E]/10 bg-white/95 p-4 shadow-[0_18px_40px_rgba(19,32,46,0.14)] backdrop-blur-xl md:hidden">
            <nav className="flex flex-col gap-1 text-sm font-bold text-[#13202E]">
              {[
                { href: "#contoh-video", label: "Contoh Video 9:16" },
                { href: "#materi", label: "Isi Kelas" },
                { href: "#galeri", label: "Galeri Prompt" },
                { href: "#harga", label: "Paket & Harga" },
                { href: "#faq", label: "FAQ" },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-2xl px-3.5 py-2.5 transition hover:bg-[#FFF0EB] hover:text-[#FF5C28]"
                >
                  {item.label}
                </a>
              ))}
            </nav>
            {!currentUser ? (
              <div className="mt-3 flex gap-2 border-t border-[#13202E]/10 pt-3">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 rounded-full border border-[#13202E]/15 py-2.5 text-center text-xs font-bold text-[#13202E]"
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 rounded-full bg-[#FF5C28] py-2.5 text-center text-xs font-extrabold text-white"
                >
                  Daftar Gratis
                </Link>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Hero Section: Split Editorial Copy + Interactive 9:16 Fanned Video Deck */}
      <section className="relative overflow-hidden px-4 pb-16 pt-28 md:px-6 md:pb-24 md:pt-32">
        <div className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[46rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-[#FF5C28]/15 via-[#FFD84D]/22 to-[#14B8A6]/16 blur-3xl" />

        <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          <div className="text-center lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#13202E]/10 bg-white/95 px-4 py-1.5 text-xs font-bold text-[#13202E] shadow-[0_6px_20px_rgba(19,32,46,0.06)]">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#E0F7F4] text-[#0D9488]">
                <Zap size={12} />
              </span>
              Next Level • Faceless Creator
            </div>

            <h1 className="font-display mt-7 text-4xl font-extrabold leading-[1.08] tracking-[-0.03em] text-[#13202E] sm:text-5xl md:text-[58px]">
              Bikin Video{" "}
              {/* Animata Interactive Hover Word 1 */}
              <span className="group relative inline-block cursor-pointer text-[#FF5C28] underline decoration-[#FFD84D] decoration-[6px] underline-offset-4 transition">
                Motion 3D
                <span className="pointer-events-none absolute -left-8 -top-12 hidden rotate-[-6deg] scale-75 items-center gap-1.5 whitespace-nowrap rounded-2xl bg-[#13202E] px-3.5 py-2 text-xs font-bold tracking-normal text-white opacity-0 shadow-[0_14px_30px_rgba(19,32,46,0.28)] transition-all duration-300 group-hover:-translate-y-1.5 group-hover:rotate-[-3deg] group-hover:scale-100 group-hover:opacity-100 sm:inline-flex">
                  <Film size={13} className="text-[#FFD84D]" />
                  Clay &amp; Isometric 3D
                </span>
                <span className="pointer-events-none absolute -right-10 -top-11 hidden rotate-[6deg] scale-75 items-center gap-1.5 whitespace-nowrap rounded-2xl bg-[#FFD84D] px-3.5 py-2 text-xs font-extrabold tracking-normal text-[#13202E] opacity-0 shadow-[0_14px_30px_rgba(19,32,46,0.14)] transition-all duration-300 delay-75 group-hover:-translate-y-2 group-hover:rotate-[4deg] group-hover:scale-100 group-hover:opacity-100 sm:inline-flex">
                  <Sparkles size={13} className="text-[#FF5C28]" />
                  Blender &amp; AI
                </span>
              </span>{" "}
              &amp;{" "}
              {/* Animata Interactive Hover Word 2 */}
              <span className="group relative inline-block cursor-pointer rounded-[20px] bg-[#E0F7F4] px-3.5 py-0.5 text-[#0F766E] transition-colors duration-200 hover:bg-[#14B8A6] hover:text-white">
                Konten Faceless
                <span className="pointer-events-none absolute -left-4 -bottom-11 hidden rotate-[-4deg] scale-75 items-center gap-1.5 whitespace-nowrap rounded-2xl bg-white px-3.5 py-2 text-xs font-bold tracking-normal text-[#13202E] opacity-0 shadow-[0_14px_28px_rgba(19,32,46,0.14)] transition-all duration-300 group-hover:translate-y-1 group-hover:scale-100 group-hover:opacity-100 sm:inline-flex">
                  <Video size={13} className="text-[#FF5C28]" />
                  20 Lesson Step-by-Step
                </span>
                <span className="pointer-events-none absolute -right-6 -bottom-11 hidden rotate-[4deg] scale-75 items-center gap-1.5 whitespace-nowrap rounded-2xl bg-[#FF5C28] px-3.5 py-2 text-xs font-bold tracking-normal text-white opacity-0 shadow-[0_14px_28px_rgba(255,92,40,0.3)] transition-all duration-300 delay-75 group-hover:translate-y-1 group-hover:scale-100 group-hover:opacity-100 sm:inline-flex">
                  <Download size={13} />
                  File Project .zip
                </span>
              </span>{" "}
              Siap Viral.
            </h1>

            <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-[#48596B] lg:mx-0 md:text-lg">
              Resep lengkap di balik konten misteri &amp; Motion 3D faceless — video praktik ringkas, file template siap download, dan galeri prompt tinggal salin dalam satu dashboard member.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
              <Link
                href={currentUser ? "/user" : "/register"}
                className="btn-alive inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-br from-[#FF7643] via-[#FF5C28] to-[#EC4B1A] px-7 py-4 text-sm font-extrabold text-white shadow-[0_12px_28px_rgba(255,92,40,0.34)]"
              >
                <span>{currentUser ? "Buka Member Area" : "Daftar & Intip Preview Gratis"}</span>
                <ArrowRight size={16} className="shrink-0" />
              </Link>
              <a
                href="#contoh-video"
                className="inline-flex items-center gap-2 rounded-full border border-[#13202E]/12 bg-white px-7 py-4 text-sm font-bold text-[#13202E] shadow-[0_8px_24px_rgba(19,32,46,0.06)] transition hover:-translate-y-0.5 hover:border-[#13202E]/30"
              >
                <Play size={15} className="text-[#0D9488]" />
                Lihat Contoh Video
              </a>
            </div>
          </div>

          <HeroVideoDeck />
        </div>

        {/* Playful Marquee Strip */}
        <div className="mx-auto mt-16 max-w-6xl overflow-hidden rounded-full border border-[#13202E]/10 bg-white/85 py-3 shadow-[0_6px_24px_rgba(19,32,46,0.04)] backdrop-blur-sm">
          <div className="animate-marquee flex items-center gap-3">
            {[...STYLE_MARQUEE_ITEMS, ...STYLE_MARQUEE_ITEMS].map(
              (label, idx) => (
                <span
                  key={`${label}-${idx}`}
                  className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#FAF8F2] px-4 py-1.5 text-xs font-bold text-[#13202E]"
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      idx % 3 === 0
                        ? "bg-[#FF5C28]"
                        : idx % 3 === 1
                          ? "bg-[#14B8A6]"
                          : "bg-[#FFD84D]"
                    }`}
                  />
                  {label}
                </span>
              )
            )}
          </div>
        </div>
      </section>

      {/* 9:16 Motion & Mystery Video Showcase Carousel */}
      <MotionVideoShowcase />

      {/* Interactive Live Prompt Playground */}
      <PromptPlaygroundSection />

      {/* Asymmetric Playful Bento Grid — Isi Kelas */}
      <section id="materi" className="px-4 py-12 md:px-6 md:py-16">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E0F7F4] px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.14em] text-[#0F766E]">
                <Layers size={13} />
                Yang Kamu Dapatkan
              </span>
              <h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-[#13202E] md:text-5xl">
                Belajar cepat, aset lengkap.
              </h2>
            </div>
            <p className="max-w-md text-sm text-[#48596B]">
              Tidak ada teori bertele-tele. Langsung buka dashboard member, tonton video pendek, download file skill, dan praktik hari ini juga.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            {/* Hero Bento Card — Sunburst Yellow */}
            <article className="bg-dot-ink relative overflow-hidden rounded-[32px] bg-[#FFD84D] p-7 text-[#13202E] md:col-span-7 md:p-9">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#13202E] px-3.5 py-1 text-xs font-bold text-white">
                <Video size={13} className="text-[#FFD84D]" />
                Kurikulum Terstruktur
              </div>
              <h3 className="font-display mt-4 text-2xl font-extrabold leading-tight md:text-3xl">
                Video Praktik Motion 3D dari Nol Sampai Render Jadi
              </h3>
              <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-[#13202E]/80">
                Tiap materi dipecah jadi lesson singkat 5–10 menit biar mudah diikuti dan tidak bikin pusing.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {[
                  { step: "01", title: "Setup Scene", desc: "Modeling & komposisi dasar" },
                  { step: "02", title: "Motion & Light", desc: "Kamera, shader & gerakan halus" },
                  { step: "03", title: "Export Siap Upload", desc: "Setting render tajam & cepat" },
                ].map((s) => (
                  <div
                    key={s.step}
                    className="rounded-2xl bg-white/90 p-3.5 shadow-[0_6px_16px_rgba(19,32,46,0.06)]"
                  >
                    <span className="text-xs font-extrabold text-[#FF5C28]">
                      STEP {s.step}
                    </span>
                    <p className="mt-1 text-sm font-extrabold text-[#13202E]">
                      {s.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[#48596B]">{s.desc}</p>
                  </div>
                ))}
              </div>
            </article>

            {/* Right Column Top — Deep Slate Card */}
            <article className="flex flex-col justify-between rounded-[32px] bg-[#13202E] p-7 text-white md:col-span-5 md:p-8">
              <div>
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FF5C28] text-white">
                  <FolderArchive size={20} />
                </span>
                <h3 className="font-display mt-4 text-2xl font-extrabold">
                  File Skill & Project Siap Download
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/75">
                  Download langsung file `.zip`, `.blend`, preset shader, dan checklist PDF langsung dari dalam tiap lesson.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                {[".zip Skill Pack", ".blend Scene", "Panduan PDF", "Template Siap Pakai"].map(
                  (tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/90"
                    >
                      {tag}
                    </span>
                  )
                )}
              </div>
            </article>

            {/* Bottom Left — Mint Card */}
            <article className="rounded-[32px] bg-[#E0F7F4] p-7 text-[#13202E] md:col-span-5">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#14B8A6] text-white">
                <Sparkles size={18} />
              </span>
              <h3 className="font-display mt-4 text-xl font-extrabold">
                Galeri Gaya & Prompt 1-Klik Salin
              </h3>
              <p className="mt-2 text-sm text-[#13202E]/75">
                Lagi buntu ide visual? Buka Galeri Prompt di dashboard member, pilih kategori gaya, klik Salin, langsung pakai!
              </p>
            </article>

            {/* Bottom Right — Crisp White Card */}
            <article className="flex flex-col justify-between rounded-[32px] border border-[#13202E]/10 bg-white p-7 shadow-[0_12px_32px_rgba(19,32,46,0.05)] md:col-span-7 sm:flex-row sm:items-center sm:gap-6">
              <div>
                <span className="inline-flex rounded-full bg-[#FFF0EB] px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#FF5C28]">
                  Akses Member Area
                </span>
                <h3 className="font-display mt-3 text-xl font-extrabold text-[#13202E]">
                  Sekali Bayar, Gratis Update Gaya & Materi Baru
                </h3>
                <p className="mt-1.5 text-sm text-[#48596B]">
                  Semua video & file tersimpan rapi di server cepat — tidak perlu pusing cari link Drive yang hilang.
                </p>
              </div>
              <Link
                href="/register"
                className="mt-4 inline-flex shrink-0 items-center gap-2 rounded-full bg-[#13202E] px-5 py-3 text-xs font-extrabold text-white transition hover:bg-[#FF5C28] sm:mt-0"
              >
                Coba Gratis
                <ArrowRight size={14} />
              </Link>
            </article>
          </div>
        </div>
      </section>

      {/* Reworked Soft Editorial Panel — Koleksi Gaya & Prompt */}
      <section id="galeri" className="px-4 py-12 md:px-6 md:py-16">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[36px] border border-[#E4E9E0] bg-gradient-to-br from-[#FFF5F0] via-[#FAF9F5] to-[#EEF4EB] px-5 py-12 shadow-[0_20px_50px_rgba(19,32,46,0.05)] md:rounded-[44px] md:px-10 md:py-16">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#FF5C28]/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#14B8A6]/10 blur-3xl" />

          <div className="relative">
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD4C6] bg-white/90 px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.14em] text-[#FF5C28] shadow-xs">
                  <Sparkles size={13} />
                  Koleksi Gaya &amp; Prompt
                </span>
                <h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-[#13202E] md:text-5xl">
                  Pilih gaya, salin prompt, langsung jadi.
                </h2>
                <p className="mt-2 max-w-xl text-sm text-[#48596B]">
                  Coba salin beberapa prompt gratis di bawah ini. Seluruh koleksi lengkap &amp; update gaya baru terbuka di Member Area.
                </p>
              </div>

              <Link
                href={currentUser ? "/user" : "/register"}
                className="btn-alive inline-flex w-fit items-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-br from-[#FF7643] via-[#FF5C28] to-[#EC4B1A] px-5 py-3 text-xs font-extrabold text-white"
              >
                <span>Buka Semua di Member Area</span>
                <ArrowRight size={14} className="shrink-0" />
              </Link>
            </div>

            {/* Category filter pills */}
            {galleryCategories.length > 0 ? (
              <div className="mt-7 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCategory("")}
                  className={`rounded-full border px-4 py-2 text-xs font-bold transition ${
                    selectedCategory === ""
                      ? "border-[#13202E] bg-[#13202E] text-white shadow-xs"
                      : "border-[#13202E]/10 bg-white/90 text-[#48596B] hover:border-[#13202E]/30 hover:text-[#13202E]"
                  }`}
                >
                  Semua Gaya
                </button>
                {galleryCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-full border px-4 py-2 text-xs font-bold transition ${
                      selectedCategory === cat
                        ? "border-[#FF5C28] bg-[#FF5C28] text-white shadow-[0_6px_16px_rgba(255,92,40,0.25)]"
                        : "border-[#13202E]/10 bg-white/90 text-[#48596B] hover:border-[#13202E]/30 hover:text-[#13202E]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            ) : null}

            {visibleGallery.length === 0 ? (
              <div className="mt-8 rounded-3xl border border-dashed border-[#13202E]/15 bg-white/80 p-10 text-center text-sm font-semibold text-[#64748B]">
                Koleksi gaya &amp; prompt akan segera tampil di sini.
              </div>
            ) : (
              <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {visibleGallery.map((item) => {
                  const isCopied = copiedGalleryId === item.id;
                  return (
                    <article
                      key={item.id}
                      className="group flex flex-col overflow-hidden rounded-[24px] border border-[#E4E9E0] bg-white text-[#13202E] shadow-[0_8px_28px_rgba(19,32,46,0.05)] transition duration-300 hover:-translate-y-1.5 hover:border-[#BFCDB5] hover:shadow-[0_18px_40px_rgba(19,32,46,0.1)]"
                    >
                      <div className="relative aspect-video w-full overflow-hidden bg-[#13202E]">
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
                            loading="lazy"
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                        )}
                        <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/45 to-transparent" />
                        <span className="absolute left-3 top-3 rounded-full bg-[#13202E]/80 px-2.5 py-1 text-[10px] font-bold uppercase text-white backdrop-blur-md">
                          {item.category}
                        </span>
                        {item.is_preview ? (
                          <span className="absolute right-3 top-3 rounded-full bg-[#FFD84D] px-2.5 py-1 text-[10px] font-extrabold text-[#13202E] shadow-xs">
                            Gratis Dicoba
                          </span>
                        ) : null}
                      </div>

                      <div className="flex flex-1 flex-col p-5">
                        <h3 className="font-display text-base font-extrabold text-[#13202E]">
                          {item.title}
                        </h3>
                        {item.style_tag ? (
                          <p className="mt-0.5 text-xs font-medium text-[#64748B]">
                            {item.style_tag}
                          </p>
                        ) : null}

                        {item.prompt_text ? (
                          <>
                            <p className="mt-3 line-clamp-3 rounded-2xl border border-[#E4E9E0] bg-[#FAF9F5] p-3 font-mono text-[11px] leading-relaxed text-[#48596B]">
                              {item.prompt_text}
                            </p>
                            <div className="mt-auto pt-4">
                              <button
                                type="button"
                                onClick={() =>
                                  void handleCopyPrompt(item.id, item.prompt_text!)
                                }
                                className={`inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold text-white transition ${
                                  isCopied
                                    ? "bg-[#15803D]"
                                    : "bg-[#13202E] hover:bg-[#FF5C28]"
                                }`}
                              >
                                {isCopied ? <Check size={13} /> : <Copy size={12} />}
                                {isCopied ? "Tersalin ke Clipboard!" : "Salin Prompt Gratis"}
                              </button>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="relative mt-3 overflow-hidden rounded-2xl border border-[#E4E9E0] bg-[#FAF9F5] p-3">
                              <p
                                aria-hidden="true"
                                className="line-clamp-3 select-none font-mono text-[11px] leading-relaxed text-[#48596B] blur-[4px]"
                              >
                                Vertical 9:16 stylized cinematic lighting with smooth camera orbit, moody rim light, high retention pacing and clean visual storytelling.
                              </p>
                              <div className="absolute inset-0 flex items-center justify-center bg-white/40 backdrop-blur-[1px]">
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E4E9E0] bg-white/95 px-3 py-1 text-[11px] font-bold text-[#13202E] shadow-xs">
                                  <Lock size={11} className="text-[#FF5C28]" />
                                  Khusus Member
                                </span>
                              </div>
                            </div>
                            <div className="mt-auto pt-4">
                              <Link
                                href={currentUser ? "/user" : "/register"}
                                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#E4E9E0] bg-[#F6F7F5] px-4 py-2.5 text-xs font-bold text-[#13202E] transition hover:border-[#13202E] hover:bg-[#13202E] hover:text-white"
                              >
                                <Lock size={12} className="text-[#FF5C28]" />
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
            )}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="harga" className="px-4 py-16 md:px-6 md:py-24">
        <div className="mx-auto max-w-5xl">
          <div className="text-center">
            <span className="inline-flex rounded-full bg-[#FFD84D] px-4 py-1 text-xs font-extrabold uppercase tracking-[0.14em] text-[#13202E]">
              Sekali Bayar • Akses Selamanya
            </span>
            <h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-[#13202E] md:text-5xl">
              Pilih paket yang pas buat kamu.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Basic */}
            <article className="flex flex-col rounded-[32px] border border-[#13202E]/10 bg-white p-8 shadow-[0_14px_36px_rgba(19,32,46,0.06)]">
              <span className="inline-flex w-fit rounded-full bg-[#E0F7F4] px-3 py-1 text-xs font-extrabold text-[#0F766E]">
                Motion 3D Basic
              </span>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="font-display text-4xl font-extrabold text-[#13202E]">
                  Rp159.000
                </span>
                <span className="text-xs font-semibold text-[#64748B]">
                  sekali bayar
                </span>
              </div>
              <p className="mt-2 text-sm text-[#48596B]">
                Cukup kalau kamu mau langsung mulai bikin video Motion 3D pertamamu dengan rapi.
              </p>

              <ul className="mt-6 space-y-3 text-sm text-[#13202E]">
                {[
                  "Kelas video praktik Motion 3D step-by-step",
                  "Dashboard member + Galeri Gaya & Prompt",
                  "File skill & template siap download",
                  "Update materi & gaya baru gratis",
                ].map((feat) => (
                  <li key={feat} className="flex items-center gap-3">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#14B8A6] text-white">
                      <Check size={12} />
                    </span>
                    <span className="font-medium">{feat}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-8">
                <Link
                  href={currentUser ? "/user" : "/register"}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#13202E]/15 bg-[#FAF8F2] px-5 py-3.5 text-sm font-extrabold text-[#13202E] transition hover:bg-[#13202E] hover:text-white"
                >
                  Ambil Basic • Rp159.000
                  <ArrowRight size={15} />
                </Link>
              </div>
            </article>

            {/* Plus */}
            <article className="relative flex flex-col rounded-[32px] bg-[#13202E] p-8 text-white shadow-[0_24px_50px_-14px_rgba(19,32,46,0.4)]">
              <span className="absolute -top-3.5 right-7 rounded-full bg-[#FFD84D] px-4 py-1 text-xs font-extrabold uppercase tracking-[0.12em] text-[#13202E] shadow-md">
                Paling Lengkap
              </span>

              <span className="inline-flex w-fit rounded-full bg-[#FF5C28]/20 px-3 py-1 text-xs font-extrabold text-[#FF8A4C]">
                Motion 3D Plus
              </span>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="font-display text-4xl font-extrabold text-white">
                  Rp199.000
                </span>
                <span className="text-xs font-semibold text-white/60">
                  sekali bayar
                </span>
              </div>
              <p className="mt-2 text-sm text-white/75">
                Semua isi Basic ditambah bonus scene sinematik, file Blender lengkap, & komunitas member.
              </p>

              <ul className="mt-6 space-y-3 text-sm text-white">
                {[
                  "Semua materi & file di Motion 3D Basic",
                  "Bonus Skill Pack 3D & scene Blender sinematik",
                  "Akses penuh seluruh Galeri Prompt 3D",
                  "Grup komunitas Discord / WhatsApp member",
                ].map((feat) => (
                  <li key={feat} className="flex items-center gap-3">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FFD84D] text-[#13202E]">
                      <Check size={12} />
                    </span>
                    <span className="font-medium">{feat}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-8">
                <Link
                  href={currentUser ? "/user" : "/register"}
                  className="btn-alive inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-br from-[#FF7643] via-[#FF5C28] to-[#EC4B1A] px-5 py-3.5 text-sm font-extrabold text-white shadow-[0_12px_28px_rgba(255,92,40,0.34)]"
                >
                  <span>Ambil Plus • Rp199.000</span>
                  <ArrowRight size={15} className="shrink-0" />
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Interactive FAQ Accordion */}
      <section id="faq" className="px-4 pb-20 pt-4 md:px-6">
        <div className="mx-auto max-w-3xl">
          <div className="text-center">
            <h2 className="font-display text-2xl font-extrabold text-[#13202E] md:text-4xl">
              Pertanyaan yang Sering Ditanya
            </h2>
          </div>

          <div className="mt-8 space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-2xl border border-[#13202E]/10 bg-white shadow-[0_6px_20px_rgba(19,32,46,0.04)]"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-extrabold text-[#13202E]"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      size={16}
                      className={`shrink-0 text-[#FF5C28] transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen ? (
                    <div className="border-t border-[#13202E]/8 px-5 py-4 text-sm leading-relaxed text-[#48596B]">
                      {item.a}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#13202E]/10 bg-white/80 px-4 py-8 text-center text-xs font-semibold text-[#64748B]">
        © {new Date().getFullYear()} Next Level — Faceless Creator. All rights reserved.
      </footer>
    </div>
  );
}
