import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Briefcase,
  Check,
  Download,
  Film,
  FlaskConical,
  FolderArchive,
  GraduationCap,
  Layers,
  Play,
  Sparkles,
  Users,
  Video,
  Zap,
} from "lucide-react";
import { HeroVideoDeck } from "./MotionVideoShowcase";
import {
  HeroPreviewStrip,
  LandingAuthLink,
  LandingFaqAccordion,
  LandingFloatingCta,
  LandingGalleryTeaser,
  LandingNavbar,
  LandingPricingCards,
  LandingSessionProvider,
} from "./landing/LandingClientIslands";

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
  return (
    <LandingSessionProvider>
    <div className="bg-noface-grid min-h-screen bg-[#101010] text-[#F5F5F5]">
      <LandingNavbar />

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
              <LandingAuthLink
                className="btn-neon-lime inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#D7FF00] px-7 py-3.5 text-sm font-extrabold text-[#101010]"
                memberLabel="Buka Member Area"
                guestLabel="Daftar & Intip Preview Gratis"
                trailingIcon={<ArrowRight size={16} className="shrink-0" />}
              />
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

        <HeroPreviewStrip />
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

              <LandingAuthLink className="btn-neon-lime inline-flex w-fit items-center gap-2 whitespace-nowrap rounded-full bg-[#D7FF00] px-4 py-2.5 text-xs font-extrabold text-[#101010]">
                <span>Lihat Semua Prompt</span>
                <ArrowRight size={14} className="shrink-0" />
              </LandingAuthLink>
            </div>

            <LandingGalleryTeaser />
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

          <div className="relative mt-10 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_7%,black_93%,transparent)]">
            <div className="animate-marquee-slow gap-5 py-2 pr-5">
              {(() => {
                const testimonials = [
                  {
                    initials: "R*",
                    avatarGrad: "from-[#9B5CFF] to-[#D7FF00]",
                    metric: "148K Views",
                    niche: "Konten Misteri 9:16",
                    quote:
                      "Baru 4 hari pakai template arsip misteri & prompt dari Galeri, video ke-3 langsung tembus 148K views di Reels tanpa pernah tampil muka.",
                    author: "R*** P.",
                    role: "Kreator Faceless • Jakarta",
                    featured: false,
                  },
                  {
                    initials: "D*",
                    avatarGrad: "from-[#D7FF00] to-[#22C55E]",
                    metric: "30 Menit / Video",
                    niche: "Animasi Stickman 2D",
                    quote:
                      "Tadinya edit 1 video butuh seharian. Sekarang tinggal salin prompt + pakai file skill dari kelas, 30 menit kelar dari HP.",
                    author: "D*** A.",
                    role: "Part-time Creator • Bandung",
                    featured: true,
                  },
                  {
                    initials: "F*",
                    avatarGrad: "from-[#9B5CFF] to-[#38BDF8]",
                    metric: "312K Views",
                    niche: "AI Motion & 3D",
                    quote:
                      "Yang paling kepake itu Galeri Prompt-nya. Setiap bingung mau bikin gaya visual apa, tinggal pilih, salin, langsung render.",
                    author: "F*** M.",
                    role: "Digital Freelancer • Surabaya",
                    featured: false,
                  },
                  {
                    initials: "A*",
                    avatarGrad: "from-[#F97316] to-[#D7FF00]",
                    metric: "210K Views",
                    niche: "Cerita Anime AI",
                    quote:
                      "Workflow anime AI-nya rapi banget, tinggal ikutin urutan file skill-nya. Akun baru 2 minggu udah mulai rame komentar & share.",
                    author: "A*** K.",
                    role: "Content Creator • Yogyakarta",
                    featured: false,
                  },
                  {
                    initials: "N*",
                    avatarGrad: "from-[#22C55E] to-[#38BDF8]",
                    metric: "10+ Video / Minggu",
                    niche: "Skill Pack Otomasi",
                    quote:
                      "Nggak nyangka bikin konten konsisten bisa secepat ini. File .zip skill-nya tinggal pasang, nggak perlu mulai dari nol tiap kali bikin video.",
                    author: "N*** S.",
                    role: "Mahasiswa • Semarang",
                    featured: true,
                  },
                  {
                    initials: "B*",
                    avatarGrad: "from-[#E879F9] to-[#9B5CFF]",
                    metric: "95K Views",
                    niche: "Motion 3D",
                    quote:
                      "Buat pemula yang nggak jago editing ini ngebantu banget. Tinggal copy prompt, sesuaikan topik, hasilnya udah kelihatan pro.",
                    author: "B*** R.",
                    role: "Side Hustler • Medan",
                    featured: false,
                  },
                ];

                return [0, 1].flatMap((copyIdx) =>
                  testimonials.map((item) => (
                    <article
                      key={`${copyIdx}-${item.author}`}
                      className={`noface-glass relative flex w-[300px] shrink-0 flex-col justify-between overflow-hidden rounded-[26px] p-6 transition duration-300 hover:-translate-y-1 sm:w-[340px] ${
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
                  ))
                );
              })()}
            </div>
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

          <LandingPricingCards />

          {/* Skill Shop Satuan CTA Banner */}
          <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-[28px] border border-white/12 bg-[#14141C] p-6 sm:flex-row sm:items-center sm:px-7">
            <div className="flex items-start gap-3.5">
              <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#D7FF00]/35 bg-[#D7FF00]/12 text-[#D7FF00]">
                <FolderArchive size={18} />
              </span>
              <div>
                <p className="text-sm font-extrabold text-white">
                  Cuma butuh skill pack atau aset tertentu saja?
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#A1A1AA]">
                  Kamu bisa beli satuan langsung di <strong className="text-[#F5F5F5]">NO FACE Shop</strong> — bayar QRIS, link file langsung terkirim ke email.
                </p>
              </div>
            </div>
            <Link
              href="/shop"
              className="inline-flex w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#D7FF00]/60 bg-[#D7FF00]/10 px-5 py-2.5 text-xs font-extrabold text-[#D7FF00] transition hover:bg-[#D7FF00] hover:text-[#101010] sm:w-auto"
            >
              <span>Buka Skill Shop</span>
              <ArrowRight size={14} className="shrink-0" />
            </Link>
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

          <LandingFaqAccordion items={FAQ_ITEMS} />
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

            <LandingAuthLink
              className="btn-neon-lime inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#D7FF00] px-7 py-3.5 text-sm font-extrabold text-[#101010]"
              memberLabel="Buka Member Area"
              guestLabel="Daftar & Ambil Akses"
              trailingIcon={<ArrowRight size={16} className="shrink-0" />}
            />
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

              {/* Social & Contact Pills (WhatsApp + Instagram) */}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <a
                  href="https://wa.me/6285172136908?text=Halo%20Admin%20NO%20FACE%20LAB%2C%20saya%20mau%20tanya"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="WhatsApp Admin NO FACE LAB"
                  className="inline-flex items-center gap-2 rounded-full border border-[#25D366]/35 bg-[#25D366]/10 px-3.5 py-1.5 text-xs font-bold text-[#E4E4E7] transition hover:border-[#25D366] hover:bg-[#25D366]/20 hover:text-white"
                >
                  <svg
                    viewBox="0 0 448 512"
                    aria-hidden="true"
                    className="h-3.5 w-3.5 shrink-0 fill-[#25D366]"
                  >
                    <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z" />
                  </svg>
                  <span>+62 851-7213-6908</span>
                </a>

                <a
                  href="https://www.instagram.com/heyjasz/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram @heyjasz"
                  className="inline-flex items-center gap-2 rounded-full border border-[#E1306C]/35 bg-[#E1306C]/10 px-3.5 py-1.5 text-xs font-bold text-[#E4E4E7] transition hover:border-[#E1306C] hover:bg-[#E1306C]/20 hover:text-white"
                >
                  <svg
                    viewBox="0 0 448 512"
                    aria-hidden="true"
                    className="h-3.5 w-3.5 shrink-0 fill-[#E1306C]"
                  >
                    <path d="M224.1 141c-63.6 0-114.9 51.3-114.9 114.9s51.3 114.9 114.9 114.9S339 319.5 339 255.9 287.7 141 224.1 141zm0 189.6c-41.1 0-74.7-33.5-74.7-74.7s33.5-74.7 74.7-74.7 74.7 33.5 74.7 74.7-33.6 74.7-74.7 74.7zm146.4-194.3c0 14.9-12 26.8-26.8 26.8-14.9 0-26.8-12-26.8-26.8s12-26.8 26.8-26.8 26.8 12 26.8 26.8zm76.1 27.2c-1.7-35.9-9.9-67.7-36.2-93.9-26.2-26.2-58-34.4-93.9-36.2-37-2.1-147.9-2.1-184.9 0-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2 93.9c-2.1 37-2.1 147.9 0 184.9 1.7 35.9 9.9 67.7 36.2 93.9s58 34.4 93.9 36.2c37 2.1 147.9 2.1 184.9 0 35.9-1.7 67.7-9.9 93.9-36.2 26.2-26.2 34.4-58 36.2-93.9 2.1-37 2.1-147.8 0-184.8zM398.8 388c-7.8 19.6-22.9 34.7-42.6 42.6-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c-19.6-7.8-34.7-22.9-42.6-42.6-11.7-29.5-9-99.5-9-132.1s-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6 29.5-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7 22.9 42.6 42.6 11.7 29.5 9 99.5 9 132.1s2.7 102.7-9 132.1z" />
                  </svg>
                  <span>@heyjasz</span>
                </a>
              </div>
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
                  <li>
                    <Link href="/shop" className="font-bold text-[#D7FF00] transition hover:brightness-110">
                      Skill Shop
                    </Link>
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

      <LandingFloatingCta />
    </div>
    </LandingSessionProvider>
  );
}
