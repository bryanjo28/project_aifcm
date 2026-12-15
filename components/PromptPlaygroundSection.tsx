"use client";

import { useState } from "react";
import { Check, Copy, Shuffle, Sparkles, Wand2 } from "lucide-react";
import { toast } from "sonner";

type Preset = {
  id: string;
  label: string;
  topic: string;
  visualStyle: string;
  mood: string;
  duration: string;
};

const PRESETS: Preset[] = [
  {
    id: "misteri",
    label: "Konten Misteri",
    topic: "hilangnya Penerbangan 19 di Segitiga Bermuda",
    visualStyle: "arsip dokumenter 9:16 + peta radar",
    mood: "mencekam & misterius (teal-amber)",
    duration: "60 detik",
  },
  {
    id: "motion3d",
    label: "Motion 3D",
    topic: "meja studio kreator isometric melayang",
    visualStyle: "Blender 3D soft clay render",
    mood: "hangat, clean & sinematik",
    duration: "30 detik",
  },
  {
    id: "story",
    label: "Storytelling Horor",
    topic: "kronologi rumah tua Enfield tahun 1977",
    visualStyle: "ilustrasi editorial 2D/3D + kliping koran",
    mood: "gelap, dramatis & penuh ketegangan",
    duration: "45 detik",
  },
];

const RANDOM_IDEAS: Array<Omit<Preset, "id" | "label">> = [
  {
    topic: "misteri kapal hantu Mary Celeste 1872",
    visualStyle: "arsip dokumenter 9:16 + peta laut kuno",
    mood: "misterius & berkabut",
    duration: "60 detik",
  },
  {
    topic: "perbandingan produktivitas pagi vs malam",
    visualStyle: "Motion 3D diorama kamar mini",
    mood: "cerah, estetik & rapi",
    duration: "35 detik",
  },
  {
    topic: "fakta tersembunyi kasus ruang sidang 1978",
    visualStyle: "siluet editorial dramatis + tekstur kertas tua",
    mood: "tegang & sinematik",
    duration: "50 detik",
  },
];

export default function PromptPlaygroundSection() {
  const [activePreset, setActivePreset] = useState("misteri");
  const [topic, setTopic] = useState(PRESETS[0].topic);
  const [visualStyle, setVisualStyle] = useState(PRESETS[0].visualStyle);
  const [mood, setMood] = useState(PRESETS[0].mood);
  const [duration, setDuration] = useState(PRESETS[0].duration);
  const [copied, setCopied] = useState(false);

  const safeTopic = topic.trim() || "topik konten kamu";
  const safeStyle = visualStyle.trim() || "Motion 3D 9:16";
  const safeMood = mood.trim() || "sinematik & tajam";
  const safeDuration = duration.trim() || "60 detik";

  const generatedPrompt = `Buat video faceless 9:16 berdurasi ${safeDuration} tentang ${safeTopic}. Gunakan gaya visual ${safeStyle} dengan atmosfer ${safeMood}. Susun hook kuat di 3 detik pertama, pacing cepat anti bosan, dan akhiri dengan twist yang bikin penonton komen.`;

  const applyPreset = (preset: Preset) => {
    setActivePreset(preset.id);
    setTopic(preset.topic);
    setVisualStyle(preset.visualStyle);
    setMood(preset.mood);
    setDuration(preset.duration);
  };

  const handleShuffle = () => {
    const pick = RANDOM_IDEAS[Math.floor(Math.random() * RANDOM_IDEAS.length)];
    setActivePreset("");
    setTopic(pick.topic);
    setVisualStyle(pick.visualStyle);
    setMood(pick.mood);
    setDuration(pick.duration);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      setCopied(true);
      toast.success("Prompt racikan kamu berhasil disalin!");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Gagal menyalin prompt.");
    }
  };

  return (
    <section className="px-4 py-14 md:px-6 md:py-20">
      <div className="mx-auto max-w-6xl rounded-[36px] border border-[#13202E]/10 bg-white p-6 shadow-[0_20px_50px_rgba(19,32,46,0.06)] md:rounded-[44px] md:p-10 lg:p-12">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
          {/* Left: 3-Step Explanation */}
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0EB] px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.14em] text-[#FF5C28]">
              <Wand2 size={13} />
              Coba Langsung
            </span>
            <h2 className="font-display mt-3 text-3xl font-extrabold leading-tight tracking-tight text-[#13202E] md:text-4xl">
              Cukup ketik topikmu, konsep videonya langsung jadi.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#48596B]">
              Coba ganti teks di kotak sebelah kanan — bagian yang disorot kuning otomatis berubah mengikuti idemu. Di dalam kelas, kamu dapat formula &amp; file skill lengkapnya.
            </p>

            <div className="mt-7 divide-y divide-[#13202E]/10">
              {[
                {
                  num: "01",
                  title: "Download skill & template",
                  desc: "Buka dashboard member setelah akses aktif, unduh file .zip & panduan PDF.",
                },
                {
                  num: "02",
                  title: "Masukkan topik & gaya visual",
                  desc: "Pilih format (Konten Misteri / Motion 3D), ganti topiknya, lalu salin prompt-nya.",
                },
                {
                  num: "03",
                  title: "Render & langsung upload",
                  desc: "Ikuti alur video praktik di kelas sampai file MP4 9:16 siap tayang di Reels/TikTok.",
                },
              ].map((step) => (
                <div key={step.num} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#EEF4EB] text-xs font-extrabold text-[#4E6B3C]">
                    {step.num}
                  </span>
                  <div>
                    <h3 className="text-sm font-extrabold text-[#13202E]">
                      {step.title}
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#48596B]">
                      {step.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Interactive Live Prompt Builder */}
          <div className="rounded-[28px] border border-[#13202E]/12 bg-[#13202E] p-5 text-white shadow-[0_22px_48px_-16px_rgba(19,32,46,0.45)] sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#FF5C28] text-white">
                  <Sparkles size={14} />
                </span>
                <div>
                  <p className="text-sm font-extrabold text-white">
                    Racik Prompt Live
                  </p>
                  <p className="text-[11px] text-white/60">
                    Interactive Playground
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleShuffle}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 py-1.5 text-[11px] font-bold text-white/90 transition hover:border-[#FFD84D] hover:bg-white/15 hover:text-[#FFD84D]"
              >
                <Shuffle size={12} />
                Acak Ide
              </button>
            </div>

            {/* Preset pills */}
            <div className="mt-4 flex flex-wrap gap-1.5">
              {PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                    activePreset === preset.id
                      ? "bg-[#FFD84D] text-[#13202E]"
                      : "bg-white/10 text-white/75 hover:bg-white/18 hover:text-white"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {/* 4 Live Inputs */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="grid gap-1">
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/55">
                  Topik / Kasus
                </span>
                <input
                  value={topic}
                  onChange={(e) => {
                    setActivePreset("");
                    setTopic(e.target.value);
                  }}
                  placeholder="Ketik topik videomu..."
                  className="w-full rounded-xl border border-white/15 bg-white/8 px-3 py-2 text-xs font-medium text-white outline-none transition placeholder:text-white/35 focus:border-[#FFD84D] focus:bg-white/12"
                />
              </label>

              <label className="grid gap-1">
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/55">
                  Gaya Visual
                </span>
                <input
                  value={visualStyle}
                  onChange={(e) => {
                    setActivePreset("");
                    setVisualStyle(e.target.value);
                  }}
                  placeholder="Mis. arsip dokumenter 9:16"
                  className="w-full rounded-xl border border-white/15 bg-white/8 px-3 py-2 text-xs font-medium text-white outline-none transition placeholder:text-white/35 focus:border-[#FFD84D] focus:bg-white/12"
                />
              </label>

              <label className="grid gap-1">
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/55">
                  Atmosfer / Mood
                </span>
                <input
                  value={mood}
                  onChange={(e) => {
                    setActivePreset("");
                    setMood(e.target.value);
                  }}
                  placeholder="Mis. misterius & dramatis"
                  className="w-full rounded-xl border border-white/15 bg-white/8 px-3 py-2 text-xs font-medium text-white outline-none transition placeholder:text-white/35 focus:border-[#FFD84D] focus:bg-white/12"
                />
              </label>

              <label className="grid gap-1">
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/55">
                  Durasi
                </span>
                <input
                  value={duration}
                  onChange={(e) => {
                    setActivePreset("");
                    setDuration(e.target.value);
                  }}
                  placeholder="Mis. 60 detik"
                  className="w-full rounded-xl border border-white/15 bg-white/8 px-3 py-2 text-xs font-medium text-white outline-none transition placeholder:text-white/35 focus:border-[#FFD84D] focus:bg-white/12"
                />
              </label>
            </div>

            {/* Live Highlighted Prompt Output */}
            <div className="mt-4 rounded-2xl border border-white/10 bg-[#0B141E] p-4 font-mono text-xs leading-7 text-white/85">
              Buat video faceless 9:16 berdurasi{" "}
              <span className="rounded-md bg-[#FFD84D]/20 px-1.5 py-0.5 font-bold text-[#FFD84D]">
                {safeDuration}
              </span>{" "}
              tentang{" "}
              <span className="rounded-md bg-[#FFD84D]/20 px-1.5 py-0.5 font-bold text-[#FFD84D]">
                {safeTopic}
              </span>
              . Gunakan gaya visual{" "}
              <span className="rounded-md bg-[#14B8A6]/25 px-1.5 py-0.5 font-bold text-[#5EEAD4]">
                {safeStyle}
              </span>{" "}
              dengan atmosfer{" "}
              <span className="rounded-md bg-[#FF5C28]/25 px-1.5 py-0.5 font-bold text-[#FF9B7A]">
                {safeMood}
              </span>
              . Susun hook kuat di 3 detik pertama, pacing cepat anti bosan, dan akhiri dengan twist yang bikin penonton komen.
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => void handleCopy()}
                style={copied ? { background: "#15803D" } : undefined}
                className="btn-alive inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-br from-[#FF7643] via-[#FF5C28] to-[#EC4B1A] px-5 py-2.5 text-xs font-extrabold text-white"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>{copied ? "Prompt Tersalin!" : "Salin Prompt"}</span>
              </button>

              <span className="text-[11px] text-white/50">
                100% gratis dicoba langsung di sini
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
