import Link from "next/link";

export const metadata = {
  title: "Kebijakan Privasi",
  description: "Kebijakan privasi dan perlindungan data pengguna NO FACE LAB.",
};

export default function PrivacyPage() {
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
          <span className="inline-flex rounded-full bg-[#9B5CFF]/20 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#E7D9FF]">
            NO FACE LAB • Privasi Pengguna
          </span>
          <h1 className="mt-3 text-2xl font-extrabold text-white sm:text-3xl">
            Kebijakan Privasi
          </h1>
          <p className="mt-2 text-xs text-[#A1A1AA]">
            Terakhir diperbarui: Desember 2026 • Versi 1.0.0
          </p>

          <div className="mt-6 space-y-5 text-sm leading-relaxed text-[#D4D4D8]">
            <section>
              <h2 className="text-base font-extrabold text-white">1. Data yang Kami Kumpulkan</h2>
              <p className="mt-1">
                Saat mendaftar dan bertransaksi di NO FACE LAB, kami hanya mengumpulkan informasi yang diperlukan untuk akses akun, verifikasi OTP email, pengiriman invoice resmi, serta sinkronisasi hak akses produk (nama tampilan, alamat email, dan riwayat pesanan).
              </p>
            </section>

            <section>
              <h2 className="text-base font-extrabold text-white">2. Keamanan Akun &amp; Pembayaran</h2>
              <p className="mt-1">
                Kata sandi pengguna disimpan dalam bentuk terenkripsi (hashed) dan tidak pernah disimpan sebagai teks biasa. Sesi login diamankan dengan cookie HTTP-only serta proteksi CSRF. Pembayaran QRIS diproses langsung melalui gateway pembayaran terverifikasi (Sumopod) tanpa menyimpan detail kartu atau saldo bank kamu di server kami.
              </p>
            </section>

            <section>
              <h2 className="text-base font-extrabold text-white">3. Penggunaan &amp; Perlindungan Data</h2>
              <p className="mt-1">
                NO FACE LAB tidak menjual, menyewakan, atau membagikan data email kamu ke pihak ketiga untuk keperluan pemasaran luar. Email hanya digunakan untuk OTP pendaftaran, reset password, serta bukti invoice transaksi.
              </p>
            </section>

            <section>
              <h2 className="text-base font-extrabold text-white">4. Pertanyaan &amp; Penghapusan Akun</h2>
              <p className="mt-1">
                Jika kamu ingin memperbarui atau meminta penghapusan data akun, silakan hubungi tim kami melalui tombol{" "}
                <a
                  href={
                    process.env.NEXT_PUBLIC_SUPPORT_URL ||
                    "https://wa.me/6285172136908?text=Halo%20Admin%20NO%20FACE%20LAB"
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="font-bold text-[#D7FF00] underline"
                >
                  Hubungi Admin
                </a>
                .
              </p>
            </section>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-xs text-[#A1A1AA]">
            <span>NO FACE LAB • v1.0.0</span>
            <Link href="/terms" className="font-bold text-[#D7FF00] hover:underline">
              Baca Syarat &amp; Ketentuan &rarr;
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
