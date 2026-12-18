import Link from "next/link";

export default function NotFound() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-[#101010] px-6 text-center text-[#F5F5F5]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(155,92,255,0.22)_0%,rgba(215,255,0,0.08)_55%,transparent_75%)] blur-3xl"
      />

      <img
        src="/brand/nofacelab-mascot.webp"
        alt="NO FACE LAB"
        className="h-20 w-20 rounded-2xl border border-white/15 bg-[#14141A] p-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.65)]"
      />

      <span className="mt-6 inline-flex rounded-full border border-[#D7FF00]/40 bg-[#D7FF00]/10 px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.16em] text-[#D7FF00]">
        404 • Halaman Tidak Ditemukan
      </span>

      <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
        Ups, halaman ini nggak ada.
      </h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-[#A1A1AA]">
        Link yang kamu buka mungkin sudah dipindahkan atau salah ketik. Kembali ke beranda atau langsung masuk ke Member Area.
      </p>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="rounded-full bg-[#D7FF00] px-6 py-2.5 text-xs font-extrabold text-[#101010] transition hover:brightness-110"
        >
          Kembali ke Beranda &rarr;
        </Link>
        <Link
          href="/user"
          className="rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-bold text-white transition hover:border-[#9B5CFF] hover:bg-[#9B5CFF]/15"
        >
          Buka Member Area
        </Link>
      </div>
    </main>
  );
}
