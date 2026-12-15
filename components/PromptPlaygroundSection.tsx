"use client";

import { useState } from "react";
import { Check, Copy, Shuffle, Sparkles, Terminal } from "lucide-react";
import { toast } from "sonner";

type PresetItem = {
  label: string;
  topik: string;
  hook: string;
  gaya: string;
  durasi: string;
};

const PRESETS: PresetItem[] = [
  {
    label: "Stickman 2D Viral",
    topik: "nabung buat nikah vs habisin gaji",
    hook: "split-screen 2 pilihan hidup dalam 3 tahun",
    gaya: "2D Stickman clean neon dark",
    durasi: "45 detik",
  },
  {
    label: "Konten Misteri",
    topik: "Misteri Segitiga Bermuda 1945",
    hook: "5 pesawat hilang serentak tanpa jejak radar",
    gaya: "Arsip Misteri & kliping koran vintage",
    durasi: "60 detik",
  },
  {
    label: "Cerita Anime AI",
    topik: "Pintu di Ujung Gang Kosong",
    hook: "jam 2 pagi ada ketukan pelan di luar kamar",
    gaya: "Anime thriller lighting moody neon",
    durasi: "58 detik",
  },
];

export default function PromptPlaygroundSection() {
  const [presetIdx, setPresetIdx] = useState(0);
  const [topik, setTopik] = useState(PRESETS[0].topik);
  const [hook, setHook] = useState(PRESETS[0].hook);
  const [gaya, setGaya] = useState(PRESETS[0].gaya);
  const [durasi, setDurasi] = useState(PRESETS[0].durasi);
  const [copied, setCopied] = useState(false);

  const applyPreset = (idx: number) => {
    const p = PRESETS[idx];
    setPresetIdx(idx);
    setTopik(p.topik);
    setHook(p.hook);
    setGaya(p.gaya);
    setDurasi(p.durasi);
  };

  const handleShuffle = () => {
    const nextIdx = (presetIdx + 1) % PRESETS.length;
    applyPreset(nextIdx);
  };

  const fullPrompt = `Buat video faceless 9:16 durasi ${durasi || "60 detik"} tentang "${topik || "topik pilihanmu"}".\nBuka 3 detik pertama dengan hook: "${hook || "fakta mengejutkan"}".\nGunakan gaya visual ${gaya || "cinematic dark neon"}, pacing cepat, subtitle rapi di tengah, dan render MP4 siap posting.`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullPrompt);
      setCopied(true);
      toast.success("Prompt berhasil disalin!");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Gagal menyalin prompt.");
    }
  };

  return (
    <section className="px-4 py-14 md:px-6 md:py-20">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[36px] border border-white/10 bg-[#141419] px-5 py-10 shadow-[0_24px_70px_rgba(0,0,0,0.65)] md:rounded-[44px] md:px-10 md:py-14">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#9B5CFF]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#D7FF00]/12 blur-3xl" />

        <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
          {/* Left Column: 3-Step AI Agent Workflow */}
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D7FF00]/35 bg-[#D7FF00]/10 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#D7FF00]">
              <Sparkles size={12} />
              AI Lab Workflow
            </span>
            <h2 className="font-display mt-3 text-3xl font-extrabold leading-tight tracking-tight text-[#F5F5F5] md:text-5xl">
              Ketik topiknya,{" "}
              <span className="text-[#9B5CFF]">agen AI</span> yang bikin.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
              Bagian yang menyala hijau lime otomatis berubah sesuai ketikanmu. Coba ubah isian di sebelah kanan untuk lihat hasil prompt siap pakai.
            </p>

            <div className="mt-7 space-y-4">
              {[
                {
                  num: "01",
                  title: "Unduh Paket Skill & Template",
                  desc: "Begitu akses aktif, download folder skill pack + aset siap pakai dari dashboard Member Area.",
                },
                {
                  num: "02",
                  title: "Masukkan Topik ke Agen AI",
                  desc: "Tempel prompt ke Claude Code, Codex, atau Antigravity — tinggal sebut format & topikmu.",
                },
                {
                  num: "03",
                  title: "Video 9:16 Langsung Jadi",
                  desc: "Agen AI menyusun skrip, visual, subtitle, hingga render MP4 siap upload ke Reels/TikTok/Shorts.",
                },
              ].map((step) => (
                <div
                  key={step.num}
                  className="flex items-start gap-4 rounded-2xl border border-white/8 bg-white/[0.03] p-4 transition hover:border-[#9B5CFF]/40"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#D7FF00]/15 font-mono text-xs font-extrabold text-[#D7FF00]">
                    {step.num}
                  </span>
                  <div>
                    <h3 className="text-sm font-extrabold text-[#F5F5F5]">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
                      {step.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Interactive Cyber Terminal Prompt Builder */}
          <div className="rounded-[28px] border border-[#9B5CFF]/35 bg-[#0D0D11] p-5 shadow-[0_0_50px_rgba(155,92,255,0.14)] sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#9B5CFF]/20 text-[#E7D9FF]">
                  <Terminal size={15} />
                </span>
                <div>
                  <p className="text-xs font-extrabold text-[#F5F5F5]">
                    Perintah ke Agen AI
                  </p>
                  <p className="text-[11px] text-[#71717A]">
                    Live Prompt Playground • NO FACE LAB
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleShuffle}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3 py-1.5 text-[11px] font-bold text-[#E7D9FF] transition hover:border-[#D7FF00] hover:text-[#D7FF00]"
              >
                <Shuffle size={12} />
                Acak Ide
              </button>
            </div>

            {/* Preset Pills */}
            <div className="mt-4 flex flex-wrap gap-1.5">
              {PRESETS.map((preset, idx) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => applyPreset(idx)}
                  className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                    presetIdx === idx
                      ? "bg-[#9B5CFF] text-white shadow-[0_0_16px_rgba(155,92,255,0.45)]"
                      : "bg-white/5 text-[#A1A1AA] hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {/* 4 Live Inputs */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="grid gap-1">
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#A1A1AA]">
                  Topik Video
                </span>
                <input
                  type="text"
                  value={topik}
                  onChange={(e) => setTopik(e.target.value)}
                  className="rounded-xl border border-white/12 bg-[#16161D] px-3 py-2.5 text-xs font-medium text-[#F5F5F5] outline-none transition focus:border-[#D7FF00]"
                />
              </label>

              <label className="grid gap-1">
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#A1A1AA]">
                  Hook 3 Detik Pertama
                </span>
                <input
                  type="text"
                  value={hook}
                  onChange={(e) => setHook(e.target.value)}
                  className="rounded-xl border border-white/12 bg-[#16161D] px-3 py-2.5 text-xs font-medium text-[#F5F5F5] outline-none transition focus:border-[#D7FF00]"
                />
              </label>

              <label className="grid gap-1">
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#A1A1AA]">
                  Gaya Visual
                </span>
                <input
                  type="text"
                  value={gaya}
                  onChange={(e) => setGaya(e.target.value)}
                  className="rounded-xl border border-white/12 bg-[#16161D] px-3 py-2.5 text-xs font-medium text-[#F5F5F5] outline-none transition focus:border-[#D7FF00]"
                />
              </label>

              <label className="grid gap-1">
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#A1A1AA]">
                  Durasi Target
                </span>
                <input
                  type="text"
                  value={durasi}
                  onChange={(e) => setDurasi(e.target.value)}
                  className="rounded-xl border border-white/12 bg-[#16161D] px-3 py-2.5 text-xs font-medium text-[#F5F5F5] outline-none transition focus:border-[#D7FF00]"
                />
              </label>
            </div>

            {/* Live Highlighted Prompt Output */}
            <div className="mt-4 rounded-2xl border border-white/10 bg-[#14141B] p-4 font-mono text-xs leading-relaxed text-[#D4D4D8]">
              Buat video faceless 9:16 durasi{" "}
              <span className="rounded bg-[#D7FF00]/20 px-1.5 py-0.5 font-bold text-[#D7FF00]">
                {durasi || "60 detik"}
              </span>{" "}
              tentang{" "}
              <span className="rounded bg-[#D7FF00]/20 px-1.5 py-0.5 font-bold text-[#D7FF00]">
                &ldquo;{topik || "topik pilihanmu"}&rdquo;
              </span>
              .
              <br />
              Buka 3 detik pertama dengan hook:{" "}
              <span className="rounded bg-[#9B5CFF]/25 px-1.5 py-0.5 font-bold text-[#E7D9FF]">
                &ldquo;{hook || "fakta mengejutkan"}&rdquo;
              </span>
              .
              <br />
              Gunakan gaya visual{" "}
              <span className="rounded bg-[#9B5CFF]/25 px-1.5 py-0.5 font-bold text-[#E7D9FF]">
                {gaya || "cinematic dark neon"}
              </span>
              , pacing cepat, subtitle rapi di tengah, dan render MP4 siap posting.
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="btn-neon-lime inline-flex items-center gap-2 rounded-full bg-[#D7FF00] px-5 py-2.5 text-xs font-extrabold text-[#101010]"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>{copied ? "Prompt Tersalin!" : "Salin Prompt Ini"}</span>
              </button>

              <span className="text-[11px] font-medium text-[#71717A]">
                Kompatibel dengan Claude, Codex, &amp; Antigravity
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
