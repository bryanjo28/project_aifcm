"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Box,
  Check,
  CheckCircle2,
  CreditCard,
  Mail,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import { toast } from "sonner";

type ShopProduct = {
  id: number;
  title: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  thumbnail_url: string | null;
  type: string;
  price: number;
  currency: string;
};

function GuestShopContent() {
  const searchParams = useSearchParams();
  const initialItemSlug = searchParams.get("item")?.trim().toLowerCase() ?? "";
  const didAutoOpenRef = useRef(false);

  const [products, setProducts] = useState<ShopProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<ShopProduct | null>(null);
  const [sharedProductId, setSharedProductId] = useState<number | null>(null);
  const [buyerName, setBuyerName] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [buyerWhatsapp, setBuyerWhatsapp] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadShop = async () => {
      setLoading(true);
      try {
        const apiBaseUrl =
          process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
          "http://localhost:4000";

        const res = await fetch(`${apiBaseUrl}/api/v1/shop/products`, {
          cache: "no-store",
        });
        const json = (await res.json()) as {
          ok: boolean;
          data?: ShopProduct[];
        };
        if (res.ok && json.ok) {
          const list = json.data ?? [];
          setProducts(list);

          if (initialItemSlug && !didAutoOpenRef.current) {
            const matched = list.find(
              (p) => p.slug.toLowerCase() === initialItemSlug
            );
            if (matched) {
              didAutoOpenRef.current = true;
              setSelectedProduct(matched);
            }
          }
        }
      } catch (err) {
        console.error(err);
        toast.error("Gagal memuat katalog shop.");
      } finally {
        setLoading(false);
      }
    };

    void loadShop();
  }, [initialItemSlug]);

  const handleShareProduct = async (prod: ShopProduct) => {
    const shareUrl = `${window.location.origin}/shop?item=${encodeURIComponent(prod.slug)}`;
    const shareText = `${prod.title} — Rp ${Number(prod.price).toLocaleString("id-ID")} (Beli instan via QRIS tanpa login)`;

    try {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        await navigator.share({
          title: prod.title,
          text: shareText,
          url: shareUrl,
        });
        return;
      }
    } catch (err) {
      // If user dismissed native share dialog, do not show error
      if (err instanceof Error && err.name === "AbortError") {
        return;
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setSharedProductId(prod.id);
      toast.success("Link produk berhasil disalin!");
      window.setTimeout(() => {
        setSharedProductId((prev) => (prev === prod.id ? null : prev));
      }, 2000);
    } catch {
      toast.error("Gagal menyalin link produk.");
    }
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || submitting) return;

    if (buyerName.trim().length < 2) {
      toast.error("Masukkan nama kamu (minimal 2 karakter).");
      return;
    }
    if (!buyerEmail.trim() || !buyerEmail.includes("@")) {
      toast.error("Masukkan alamat email yang valid untuk menerima link file.");
      return;
    }

    setSubmitting(true);
    try {
      const apiBaseUrl =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
        "http://localhost:4000";

      const res = await fetch(`${apiBaseUrl}/api/v1/shop/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: selectedProduct.id,
          buyer_name: buyerName.trim(),
          buyer_email: buyerEmail.trim(),
          buyer_whatsapp: buyerWhatsapp.trim() || null,
        }),
      });

      const json = (await res.json()) as {
        ok: boolean;
        message?: string;
        data?: {
          order_code: string;
          download_token: string;
          payment_url: string | null;
          status_url: string;
        };
      };

      if (!res.ok || !json.ok || !json.data) {
        toast.error(json?.message ?? "Gagal membuat transaksi QRIS.");
        return;
      }

      // Save last order locally as backup
      try {
        localStorage.setItem(
          `noface_shop_order_${json.data.order_code}`,
          json.data.download_token
        );
      } catch {
        // Ignore storage restrictions
      }

      toast.success("Transaksi QRIS dibuat! Mengarahkan ke halaman pembayaran...");
      if (json.data.payment_url) {
        window.location.assign(json.data.payment_url);
      } else {
        window.location.assign(
          `/shop/order/${encodeURIComponent(json.data.order_code)}?token=${encodeURIComponent(json.data.download_token)}`
        );
      }
    } catch (err) {
      console.error(err);
      toast.error("Terjadi error saat memproses checkout.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-noface-grid min-h-screen bg-[#101010] text-[#F5F5F5]">
      {/* Simple Top Bar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#101010]/90 px-4 py-3.5 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-xs font-extrabold tracking-[0.14em] text-[#F5F5F5]"
          >
            <img
              src="/brand/nofacelab-mascot.webp"
              alt="NO FACE LAB"
              className="h-8 w-8 rounded-full border border-[#D7FF00]/60 bg-[#101010] object-cover"
            />
            <span className="flex items-center gap-1">
              <span>NO FACE</span>
              <span className="rounded bg-[#D7FF00] px-1.5 py-0.5 text-[10px] font-black text-[#101010]">
                SHOP
              </span>
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-bold text-white/80 transition hover:border-[#D7FF00] hover:text-[#D7FF00]"
          >
            <ArrowLeft size={13} />
            Kembali ke Beranda
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-24 pt-10 md:px-6 md:pt-14">
        {/* Hero Header */}
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D7FF00]/35 bg-[#D7FF00]/10 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#D7FF00]">
            <Zap size={12} />
            Instant Checkout • Tanpa Login
          </span>
          <h1 className="font-display mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            Skill Pack &amp; Aset Digital{" "}
            <span className="text-[#D7FF00]">Siap Pakai.</span>
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
            Pilih skill atau aset digital yang kamu butuhkan, bayar cepat lewat{" "}
            <strong className="text-white">QRIS tanpa perlu bikin akun</strong> — link file langsung terkirim otomatis ke email kamu begitu lunas.
          </p>

          <div className="mt-5 flex flex-wrap gap-2 text-[11px] font-bold text-[#D4D4D8]">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3 py-1">
              <CreditCard size={12} className="text-[#D7FF00]" />
              QRIS Otomatis
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3 py-1">
              <Mail size={12} className="text-[#9B5CFF]" />
              Link File Instan ke Email
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3 py-1">
              <ShieldCheck size={12} className="text-[#22C55E]" />
              Tanpa Ribet Login
            </span>
          </div>
        </div>

        {/* Product Grid */}
        <section className="mt-10">
          {loading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-96 animate-pulse rounded-3xl border border-white/10 bg-[#14141A]"
                />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-white/15 bg-[#14141A] p-12 text-center">
              <ShoppingBag size={28} className="mx-auto text-[#D7FF00]" />
              <p className="mt-3 text-base font-extrabold text-white">
                Belum ada produk di Skill Shop saat ini.
              </p>
              <p className="mt-1 text-xs text-[#A1A1AA]">
                Silakan cek kembali nanti atau lihat kelas utama di beranda NO FACE LAB.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((prod) => (
                <article
                  key={prod.id}
                  className="noface-glass flex flex-col overflow-hidden rounded-3xl transition duration-300 hover:-translate-y-1 hover:border-[#D7FF00]/55"
                >
                  <div className="flex h-52 w-full items-center justify-center overflow-hidden bg-[#09090D] p-3">
                    {prod.thumbnail_url ? (
                      <img
                        src={prod.thumbnail_url}
                        alt={prod.title}
                        loading="lazy"
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <Box size={44} className="text-white/25" />
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#D7FF00]/12 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#D7FF00]">
                        <Sparkles size={10} />
                        {prod.type === "template"
                          ? "Skill / Template"
                          : prod.type === "ebook"
                            ? "Panduan / E-Book"
                            : "Digital Pack"}
                      </span>
                      <span className="text-[11px] font-semibold text-white/50">
                        Link ke Email
                      </span>
                    </div>

                    <h2 className="mt-3 text-lg font-extrabold text-white">
                      {prod.title}
                    </h2>
                    {prod.short_description ? (
                      <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-[#A1A1AA]">
                        {prod.short_description}
                      </p>
                    ) : null}

                    <ul className="mt-4 space-y-1.5 border-t border-white/10 pt-3 text-[11px] text-white/75">
                      <li className="flex items-center gap-1.5">
                        <CheckCircle2 size={12} className="shrink-0 text-[#D7FF00]" />
                        <span>Bayar sekali via QRIS tanpa daftar akun</span>
                      </li>
                      <li className="flex items-center gap-1.5">
                        <CheckCircle2 size={12} className="shrink-0 text-[#D7FF00]" />
                        <span>Link file otomatis dikirim ke email setelah lunas</span>
                      </li>
                    </ul>

                    <div className="mt-auto pt-5">
                      <p className="text-2xl font-black text-white">
                        Rp {Number(prod.price).toLocaleString("id-ID")}
                      </p>
                      <div className="mt-3 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedProduct(prod)}
                          className="btn-neon-lime inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#D7FF00] px-4 py-3 text-xs font-extrabold text-[#101010]"
                        >
                          <span>Beli via QRIS</span>
                          <ArrowRight size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleShareProduct(prod)}
                          title="Bagikan / Salin link produk"
                          aria-label={`Bagikan link ${prod.title}`}
                          className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition ${
                            sharedProductId === prod.id
                              ? "border-[#22C55E] bg-[#22C55E]/15 text-[#4ADE80]"
                              : "border-white/15 bg-white/5 text-white/80 hover:border-[#D7FF00] hover:text-[#D7FF00]"
                          }`}
                        >
                          {sharedProductId === prod.id ? (
                            <Check size={15} />
                          ) : (
                            <Share2 size={15} />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Guest Checkout Modal */}
      {selectedProduct ? (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => !submitting && setSelectedProduct(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-white/15 bg-[#14141A] p-6 text-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex rounded-full bg-[#D7FF00]/15 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#D7FF00]">
                  Checkout Tanpa Login
                </span>
                <h3 className="mt-2 text-lg font-extrabold text-white">
                  {selectedProduct.title}
                </h3>
                <p className="mt-0.5 text-sm font-black text-[#D7FF00]">
                  Rp {Number(selectedProduct.price).toLocaleString("id-ID")}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void handleShareProduct(selectedProduct)}
                  title="Salin link produk ini"
                  aria-label="Salin link produk"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/75 hover:border-[#D7FF00] hover:text-[#D7FF00]"
                >
                  {sharedProductId === selectedProduct.id ? (
                    <Check size={14} className="text-[#4ADE80]" />
                  ) : (
                    <Share2 size={14} />
                  )}
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setSelectedProduct(null)}
                  aria-label="Tutup modal"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/75 hover:border-[#D7FF00] hover:text-[#D7FF00]"
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            <form onSubmit={handleCheckout} className="mt-5 space-y-3.5">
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
                  Email Aktif (Link File Dikirim ke Sini) *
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

              <label className="grid gap-1">
                <span className="text-xs font-bold text-white/60">
                  No. WhatsApp (Opsional — untuk backup support)
                </span>
                <input
                  type="tel"
                  value={buyerWhatsapp}
                  onChange={(e) => setBuyerWhatsapp(e.target.value)}
                  placeholder="0812xxxxxxxx"
                  className="w-full rounded-xl border border-white/15 bg-[#0E0E13] px-3.5 py-2.5 text-sm text-white outline-none placeholder:text-white/35 focus:border-[#D7FF00]"
                />
              </label>

              <p className="rounded-xl border border-white/10 bg-[#0E0E13] px-3.5 py-2.5 text-[11px] leading-relaxed text-[#A1A1AA]">
                Pastikan email benar. Begitu pembayaran QRIS lunas, link download otomatis dikirim ke email kamu dan juga langsung muncul di halaman sukses.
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
    </div>
  );
}

export default function GuestShopPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#101010] text-sm font-bold text-[#A1A1AA]">
          Memuat NO FACE Shop...
        </div>
      }
    >
      <GuestShopContent />
    </Suspense>
  );
}
