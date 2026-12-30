"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  CreditCard,
  Lock,
  Menu,
  Play,
  X,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import SmartVideo from "../SmartVideo";

type LandingUser = {
  name: string;
  role: "user" | "admin";
};

type TeaserGalleryItem = {
  id: number;
  title: string;
  category: string;
  style_tag: string | null;
  media_type: "image" | "video";
  preview_url: string;
  poster_url?: string | null;
  prompt_text: string | null;
  is_preview: boolean;
  has_access: boolean;
};

const LandingUserContext = createContext<LandingUser | null>(null);

export function useLandingUser() {
  return useContext(LandingUserContext);
}

export function LandingSessionProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<LandingUser | null>(null);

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
          data?: LandingUser;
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

  return (
    <LandingUserContext.Provider value={currentUser}>
      {children}
    </LandingUserContext.Provider>
  );
}

export function LandingAuthLink({
  className,
  children,
  memberLabel,
  guestLabel,
  trailingIcon,
  guestHref = "#harga",
}: {
  className: string;
  children?: ReactNode;
  memberLabel?: string;
  guestLabel?: string;
  trailingIcon?: ReactNode;
  guestHref?: string;
}) {
  const currentUser = useLandingUser();
  const href = currentUser ? "/user" : guestHref;

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!href.startsWith("#")) return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    window.history.replaceState(null, "", href);
  };

  if (href.startsWith("#")) {
    return (
      <a href={href} onClick={handleClick} className={className}>
        {memberLabel && guestLabel ? (
          <>
            <span>{currentUser ? memberLabel : guestLabel}</span>
            {trailingIcon}
          </>
        ) : (
          children
        )}
      </a>
    );
  }

  return (
    <Link href={href} className={className}>
      {memberLabel && guestLabel ? (
        <>
          <span>{currentUser ? memberLabel : guestLabel}</span>
          {trailingIcon}
        </>
      ) : (
        children
      )}
    </Link>
  );
}

export function LandingNavbar() {
  const currentUser = useLandingUser();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!href.startsWith("#")) return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    setMobileMenuOpen(false);
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    window.history.replaceState(null, "", href);
  };

  return (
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
          onClick={(e) => {
            if (window.location.pathname === "/") {
              e.preventDefault();
              setMobileMenuOpen(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
              window.history.replaceState(null, "", "/");
            }
          }}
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
          <a
            href="#materi"
            onClick={(e) => scrollToSection(e, "#materi")}
            className="transition hover:text-[#D7FF00]"
          >
            Isi Kelas
          </a>
          <a
            href="#galeri"
            onClick={(e) => scrollToSection(e, "#galeri")}
            className="transition hover:text-[#D7FF00]"
          >
            Galeri Prompt
          </a>
          <a
            href="#testimoni"
            onClick={(e) => scrollToSection(e, "#testimoni")}
            className="transition hover:text-[#D7FF00]"
          >
            Testimoni
          </a>
          <a
            href="#harga"
            onClick={(e) => scrollToSection(e, "#harga")}
            className="transition hover:text-[#D7FF00]"
          >
            Paket
          </a>
          <Link href="/shop" className="font-bold text-[#D7FF00] transition hover:brightness-110">
            Shop
          </Link>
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
              <a
                href="#harga"
                onClick={(e) => scrollToSection(e, "#harga")}
                className="btn-neon-lime rounded-full bg-[#D7FF00] px-3.5 py-2 text-xs font-extrabold text-[#101010] sm:px-4"
              >
                Mulai Belajar
              </a>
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
                onClick={(e) => scrollToSection(e, item.href)}
                className="rounded-2xl px-3.5 py-2.5 transition hover:bg-white/8 hover:text-[#D7FF00]"
              >
                {item.label}
              </a>
            ))}
            <Link
              href="/shop"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-2xl px-3.5 py-2.5 text-[#D7FF00] transition hover:bg-white/8"
            >
              Skill Shop
            </Link>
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
              <a
                href="#harga"
                onClick={(e) => scrollToSection(e, "#harga")}
                className="flex-1 rounded-full bg-[#D7FF00] py-2.5 text-center text-xs font-extrabold text-[#101010]"
              >
                Ambil Akses
              </a>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

const STRIP_CARDS = [
  { label: "Konten Misteri", src: "/videos/showcase/enfield-preview.mp4", poster: "/videos/showcase/enfield-preview.webp", tilt: "-rotate-3 translate-y-3" },
  { label: "Motion 3D", src: "/videos/showcase/bukit-3d.mp4", poster: "/videos/showcase/bukit-3d.webp", tilt: "-rotate-1 translate-y-1" },
  { label: "Stickman 2D", src: "/videos/showcase/pulang.mp4", poster: "/videos/showcase/pulang.webp", tilt: "rotate-0 -translate-y-2 border-[#D7FF00]/45 shadow-[0_18px_45px_rgba(215,255,0,0.14)]" },
  { label: "AI Motion", src: "/videos/showcase/heyjasz-motion.mp4", poster: "/videos/showcase/heyjasz-motion.webp", tilt: "rotate-1 translate-y-1" },
  { label: "Animasi Cerita", src: "/videos/showcase/an-rumah-sakit.mp4", poster: "/videos/showcase/an-rumah-sakit.webp", tilt: "rotate-3 translate-y-3" },
];

export function HeroPreviewStrip() {
  return (
    <div className="mx-auto mt-12 max-w-6xl overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="flex min-w-max items-center justify-center gap-3.5 px-4 py-6 sm:gap-5">
        {STRIP_CARDS.map((card) => (
          <div
            key={card.label}
            className={`group relative h-[260px] w-[152px] shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-[#121218] shadow-[0_16px_40px_rgba(0,0,0,0.7)] transition-transform duration-300 hover:z-10 hover:rotate-0 hover:-translate-y-3 hover:border-[#D7FF00]/75 sm:h-[310px] sm:w-[186px] ${card.tilt}`}
          >
            <SmartVideo
              src={card.src}
              poster={card.poster}
              autoPlay
              muted
              loop
              playsInline
              className="h-full w-full object-cover"
            />
            <span className="absolute left-2.5 top-2.5 rounded-full border border-white/15 bg-black/85 px-2.5 py-0.5 text-[10px] font-extrabold text-[#D7FF00]">
              {card.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function LandingGalleryTeaser() {
  const currentUser = useLandingUser();
  const [galleryItems, setGalleryItems] = useState<TeaserGalleryItem[]>([]);
  const [copiedGalleryId, setCopiedGalleryId] = useState<number | null>(null);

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

  const visibleGallery = galleryItems.slice(0, 3);

  if (visibleGallery.length === 0) {
    return (
      <div className="mt-8 rounded-3xl border border-dashed border-white/15 bg-white/5 p-10 text-center text-sm font-semibold text-[#A1A1AA]">
        Koleksi gaya &amp; prompt akan segera tampil di sini.
      </div>
    );
  }

  return (
    <>
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleGallery.map((item) => {
          const isCopied = copiedGalleryId === item.id;
          return (
            <article
              key={item.id}
              className="noface-glass group flex flex-col overflow-hidden rounded-[24px] transition duration-300 hover:-translate-y-1.5 hover:border-[#D7FF00]/50 hover:shadow-[0_18px_40px_rgba(0,0,0,0.6)]"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-[#09090D]">
                {item.media_type === "video" ? (
                  <SmartVideo
                    src={item.preview_url}
                    poster={item.poster_url ?? undefined}
                    autoPlay={false}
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
                    className="h-full w-full object-contain transition duration-500 group-hover:scale-105"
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
                      {currentUser ? (
                        <Link
                          href="/user"
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-[#F5F5F5] transition hover:border-[#9B5CFF] hover:bg-[#9B5CFF] hover:text-white"
                        >
                          <Lock size={12} className="text-[#D7FF00]" />
                          Buka Akses Prompt
                        </Link>
                      ) : (
                        <a
                          href="#harga"
                          onClick={(e) => {
                            const target = document.querySelector("#harga");
                            if (!target) return;
                            e.preventDefault();
                            target.scrollIntoView({ behavior: "smooth", block: "start" });
                            window.history.replaceState(null, "", "#harga");
                          }}
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-[#F5F5F5] transition hover:border-[#9B5CFF] hover:bg-[#9B5CFF] hover:text-white"
                        >
                          <Lock size={12} className="text-[#D7FF00]" />
                          Buka Akses Prompt
                        </a>
                      )}
                    </div>
                  </>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}

export function LandingFaqAccordion({
  items,
}: {
  items: Array<{ q: string; a: string }>;
}) {
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  return (
    <div className="mt-8 space-y-3">
      {items.map((item, idx) => {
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
  );
}

export function LandingFloatingCta() {
  const currentUser = useLandingUser();
  const [showFloatingCta, setShowFloatingCta] = useState(false);
  const [ctaDismissed, setCtaDismissed] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowFloatingCta(window.scrollY > 520);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!showFloatingCta || ctaDismissed) return null;

  return (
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
          {currentUser ? (
            <Link
              href="/user"
              className="btn-neon-lime inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#D7FF00] px-4 py-2 text-xs font-extrabold text-[#101010]"
            >
              <span>Member Area</span>
              <ArrowRight size={13} className="shrink-0" />
            </Link>
          ) : (
            <a
              href="#harga"
              onClick={(e) => {
                const target = document.querySelector("#harga");
                if (!target) return;
                e.preventDefault();
                target.scrollIntoView({ behavior: "smooth", block: "start" });
                window.history.replaceState(null, "", "#harga");
              }}
              className="btn-neon-lime inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#D7FF00] px-4 py-2 text-xs font-extrabold text-[#101010]"
            >
              <span>Ambil Akses</span>
              <ArrowRight size={13} className="shrink-0" />
            </a>
          )}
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
  );
}

type PublicPricingProduct = {
  id: number;
  title: string;
  slug?: string;
  access_scope?: "course" | "gallery_pass" | "bundle";
  duration_days?: number | null;
  course_id: number | null;
  price: number;
};

export function LandingPricingCards() {
  const currentUser = useLandingUser();
  const [galleryPlan, setGalleryPlan] = useState({
    id: null as number | null,
    title: "NO FACE Club Gallery Pass",
    price: 20000,
    durationDays: 30,
  });
  const [proPlan, setProPlan] = useState({
    id: null as number | null,
    title: "NO FACE Lab PRO",
    price: 159000,
  });
  const [expressTarget, setExpressTarget] = useState<{
    id: number;
    title: string;
    price: number;
    subtitle: string;
  } | null>(null);
  const [buyerName, setBuyerName] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadPricing = async () => {
      try {
        const apiBaseUrl =
          process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
          "http://localhost:4000";
        const res = await fetch(`${apiBaseUrl}/api/v1/public/products`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const json = (await res.json()) as {
          ok: boolean;
          data?: PublicPricingProduct[];
        };
        const items = json.data ?? [];

        const pass =
          items.find((p) => p.access_scope === "gallery_pass") ??
          items.find(
            (p) =>
              p.course_id === null &&
              `${p.title} ${p.slug ?? ""}`.toLowerCase().includes("gallery")
          );
        if (pass && Number.isFinite(Number(pass.price)) && Number(pass.price) > 0) {
          setGalleryPlan({
            id: pass.id,
            title: pass.title || "NO FACE Club Gallery Pass",
            price: Number(pass.price),
            durationDays: Number(pass.duration_days ?? 30) || 30,
          });
        }

        const pro = items.find(
          (p) => p.id !== pass?.id && p.access_scope !== "gallery_pass" && p.course_id !== null
        );
        if (pro && Number.isFinite(Number(pro.price)) && Number(pro.price) > 0) {
          setProPlan({
            id: pro.id,
            title: pro.title || "NO FACE Lab PRO",
            price: Number(pro.price),
          });
        }
      } catch {
        // Keep default fallback pricing
      }
    };

    void loadPricing();
  }, []);

  const handleExpressCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expressTarget || submitting) return;

    if (buyerName.trim().length < 2) {
      toast.error("Masukkan nama lengkap kamu (minimal 2 karakter).");
      return;
    }
    if (!buyerEmail.trim() || !buyerEmail.includes("@")) {
      toast.error("Masukkan alamat email yang valid.");
      return;
    }

    setSubmitting(true);
    try {
      const apiBaseUrl =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
        "http://localhost:4000";

      const res = await fetch(`${apiBaseUrl}/api/v1/orders/express-checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: expressTarget.id,
          buyer_name: buyerName.trim(),
          buyer_email: buyerEmail.trim(),
          payment_method_type_code: "QRIS",
        }),
      });

      const json = (await res.json().catch(() => ({ ok: false }))) as {
        ok?: boolean;
        message?: string;
        data?: { payment_url?: string | null };
      };

      if (!res.ok || !json.ok || !json.data?.payment_url) {
        toast.error(json?.message ?? "Gagal membuat pembayaran QRIS. Coba lagi.");
        return;
      }

      toast.success("Transaksi dibuat! Mengarahkan ke halaman pembayaran QRIS...");
      window.location.assign(json.data.payment_url);
    } catch {
      toast.error("Terjadi error saat memproses checkout.");
    } finally {
      setSubmitting(false);
    }
  };

  const galleryPriceStr = `Rp${galleryPlan.price.toLocaleString("id-ID")}`;
  const proPriceStr = `Rp${proPlan.price.toLocaleString("id-ID")}`;

  return (
    <>
    <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
      {/* Gallery Pass */}
      <article className="noface-glass flex flex-col rounded-[32px] p-8">
        <span className="inline-flex w-fit rounded-full border border-[#E7D9FF]/30 bg-[#E7D9FF]/10 px-3 py-1 text-xs font-extrabold text-[#E7D9FF]">
          {galleryPlan.title}
        </span>
        <div className="mt-4 flex items-baseline gap-2">
          <span className="font-display text-4xl font-extrabold text-[#F5F5F5]">
            {galleryPriceStr}
          </span>
          <span className="text-xs font-semibold text-[#A1A1AA]">
            / {galleryPlan.durationDays} hari
          </span>
        </div>
        <p className="mt-2 text-sm text-[#A1A1AA]">
          Cocok buat kamu yang cuma butuh akses penuh ke seluruh koleksi Prompt &amp; Style Library siap salin tanpa kelas video.
        </p>

        <ul className="mt-6 space-y-3 text-sm text-[#D4D4D8]">
          {[
            "Buka 100% koleksi Galeri Gaya & Prompt siap salin",
            "Update gaya & prompt AI baru setiap minggu",
            `Aktif penuh ${galleryPlan.durationDays} hari & bisa diperpanjang kapan saja`,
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
          {!currentUser ? (
            <button
              type="button"
              onClick={() => {
                if (!galleryPlan.id) {
                  toast.info("Sedang memuat paket, coba klik lagi sebentar...");
                  return;
                }
                setExpressTarget({
                  id: galleryPlan.id,
                  title: galleryPlan.title,
                  price: galleryPlan.price,
                  subtitle: `Gallery Pass • ${galleryPlan.durationDays} Hari`,
                });
              }}
              className="inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#9B5CFF] px-6 py-3.5 text-sm font-extrabold text-white shadow-[0_12px_30px_rgba(155,92,255,0.35)] transition hover:-translate-y-0.5 hover:bg-[#8B46FF] hover:shadow-[0_16px_36px_rgba(155,92,255,0.48)]"
            >
              <span>Ambil Gallery Pass • {galleryPriceStr}</span>
              <ArrowRight size={15} className="shrink-0" />
            </button>
          ) : (
            <Link
              href="/user"
              className="inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#9B5CFF] px-6 py-3.5 text-sm font-extrabold text-white shadow-[0_12px_30px_rgba(155,92,255,0.35)] transition hover:-translate-y-0.5 hover:bg-[#8B46FF] hover:shadow-[0_16px_36px_rgba(155,92,255,0.48)]"
            >
              <span>Ambil Gallery Pass • {galleryPriceStr}</span>
              <ArrowRight size={15} className="shrink-0" />
            </Link>
          )}
        </div>
      </article>

      {/* Pro Flagship */}
      <article className="relative flex flex-col rounded-[32px] border-2 border-[#D7FF00]/75 bg-gradient-to-b from-[#1D182E] via-[#15151E] to-[#101015] p-8 shadow-[0_24px_65px_rgba(215,255,0,0.14)]">
        <span className="absolute -top-3.5 right-6 rounded-full bg-[#D7FF00] px-3.5 py-1 text-[11px] font-black uppercase tracking-[0.14em] text-[#101010] shadow-[0_0_20px_rgba(215,255,0,0.45)]">
          PALING LENGKAP
        </span>
        <span className="inline-flex w-fit rounded-full border border-[#9B5CFF]/50 bg-[#9B5CFF]/20 px-3 py-1 text-xs font-extrabold text-[#E7D9FF]">
          {proPlan.title}
        </span>
        <div className="mt-4 flex items-baseline gap-2">
          <span className="font-display text-4xl font-extrabold text-[#D7FF00]">
            {proPriceStr}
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
          {!currentUser ? (
            <button
              type="button"
              onClick={() => {
                if (!proPlan.id) {
                  toast.info("Sedang memuat paket, coba klik lagi sebentar...");
                  return;
                }
                setExpressTarget({
                  id: proPlan.id,
                  title: proPlan.title,
                  price: proPlan.price,
                  subtitle: "Kelas Video + Galeri Prompt Selamanya",
                });
              }}
              className="btn-neon-lime inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#D7FF00] px-6 py-3.5 text-sm font-extrabold text-[#101010]"
            >
              <span>Ambil Pro • {proPriceStr}</span>
              <ArrowRight size={15} className="shrink-0" />
            </button>
          ) : (
            <Link
              href="/user"
              className="btn-neon-lime inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#D7FF00] px-6 py-3.5 text-sm font-extrabold text-[#101010]"
            >
              <span>Ambil Pro • {proPriceStr}</span>
              <ArrowRight size={15} className="shrink-0" />
            </Link>
          )}
        </div>
      </article>
    </div>

    {/* Express Checkout Modal (Name + Email -> Direct QRIS) */}
    {expressTarget ? (
      <div
        role="dialog"
        aria-modal="true"
        onClick={() => !submitting && setExpressTarget(null)}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md rounded-3xl border border-white/15 bg-[#14141A] p-6 text-white shadow-2xl"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex rounded-full bg-[#D7FF00]/15 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#D7FF00]">
                Express Checkout • QRIS
              </span>
              <h3 className="mt-2 text-lg font-extrabold text-white">
                {expressTarget.title}
              </h3>
              <p className="text-xs text-[#A1A1AA]">{expressTarget.subtitle}</p>
              <p className="mt-1 text-lg font-black text-[#D7FF00]">
                Rp {expressTarget.price.toLocaleString("id-ID")}
              </p>
            </div>
            <button
              type="button"
              disabled={submitting}
              onClick={() => setExpressTarget(null)}
              aria-label="Tutup modal"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/75 hover:border-[#D7FF00] hover:text-[#D7FF00]"
            >
              <X size={15} />
            </button>
          </div>

          <form onSubmit={handleExpressCheckout} className="mt-5 space-y-3.5">
            <label className="grid gap-1">
              <span className="text-xs font-bold text-white/80">Nama Lengkap *</span>
              <input
                type="text"
                required
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                placeholder="Contoh: Budi Santoso"
                className="w-full rounded-xl border border-white/15 bg-[#0E0E13] px-3.5 py-2.5 text-sm text-white outline-none placeholder:text-white/35 focus:border-[#D7FF00]"
              />
            </label>

            <label className="grid gap-1">
              <span className="text-xs font-bold text-white/80">
                Email Aktif (Untuk Akses Kelas &amp; Invoice) *
              </span>
              <input
                type="email"
                required
                value={buyerEmail}
                onChange={(e) => setBuyerEmail(e.target.value)}
                placeholder="nama@gmail.com"
                className="w-full rounded-xl border border-white/15 bg-[#0E0E13] px-3.5 py-2.5 text-sm text-white outline-none placeholder:text-white/35 focus:border-[#D7FF00]"
              />
            </label>

            <p className="rounded-xl border border-white/10 bg-[#0E0E13] px-3.5 py-2.5 text-[11px] leading-relaxed text-[#A1A1AA]">
              Tidak perlu bikin password. Setelah pembayaran QRIS lunas, akun &amp; akses materi kamu otomatis aktif dan invoice + petunjuk masuk dikirim ke email ini.
            </p>

            <button
              type="submit"
              disabled={submitting}
              className="btn-neon-lime inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#D7FF00] px-5 py-3 text-xs font-extrabold text-[#101010] disabled:cursor-wait disabled:opacity-60"
            >
              <CreditCard size={14} />
              {submitting ? "Membuat Pembayaran QRIS..." : "Lanjut Bayar QRIS →"}
            </button>
          </form>
        </div>
      </div>
    ) : null}
    </>
  );
}
