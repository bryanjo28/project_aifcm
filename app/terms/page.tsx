import Link from "next/link";

export const metadata = {
  title: "Syarat & Ketentuan",
  description: "Syarat, ketentuan layanan, dan kebijakan produk digital NO FACE LAB.",
};

export default function TermsPage() {
  return (
    <main className="min-h-dvh bg-[#101010] px-4 py-14 text-[#F5F5F5] md:px-6">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-bold text-white/80 transition hover:border-[#D7FF00] hover:text-[#D7FF00]"
        >
          &larr; Kembali ke Beranda
        </Link>

        <div className="mt-6 rounded-3xl border border-white/10 bg-[#14141A] p-6 sm:p-8">
          <span className="inline-flex rounded-full bg-[#D7FF00]/15 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#D7FF00]">
            NO FACE LAB • Kebijakan Layanan
          </span>
          <h1 className="mt-3 text-2xl font-extrabold text-white sm:text-3xl">
            Syarat, Ketentuan &amp; Kebijakan Produk Digital
          </h1>
          <p className="mt-2 text-xs text-[#A1A1AA]">
            Terakhir diperbarui: Desember 2026
          </p>

          <div className="mt-6 space-y-5 text-sm leading-relaxed text-[#D4D4D8]">
            <section>
              <h2 className="text-base font-extrabold text-white">1. Akses Produk Digital</h2>
              <p className="mt-1">
                Seluruh produk di NO FACE LAB (Kelas Video, File Skill Pack, dan Gallery Pass) adalah produk digital yang aksesnya terbuka secara otomatis di Member Area setelah pembayaran QRIS terverifikasi.
              </p>
            </section>

            <section>
              <h2 className="text-base font-extrabold text-white">2. Kebijakan Refund</h2>
              <p className="mt-1">
                Karena seluruh materi, file, dan prompt dapat langsung diakses &amp; diunduh secara instan setelah pembayaran lunas, transaksi produk digital bersifat <strong>final dan tidak dapat di-refund</strong>. Jika terjadi kendala teknis pembayaran ganda atau akses belum terbuka, silakan hubungi Admin dengan menyertakan nomor invoice.
              </p>
            </section>

            <section>
              <h2 className="text-base font-extrabold text-white">3. Lisensi Penggunaan</h2>
              <p className="mt-1">
                Akses akun bersifat personal. Kamu bebas menggunakan seluruh prompt, template, dan workflow untuk membangun konten pribadi maupun komersial, namun dilarang memperjualbelikan ulang akses akun atau isi materi mentah NO FACE LAB.
              </p>
            </section>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-xs text-[#A1A1AA]">
            <span>NO FACE LAB • v1.0.0</span>
            <Link href="/privacy" className="font-bold text-[#D7FF00] hover:underline">
              Baca Kebijakan Privasi &rarr;
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
