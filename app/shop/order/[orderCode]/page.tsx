"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Mail,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

type GuestOrderStatusData = {
  order_code: string;
  product_title: string;
  product_thumbnail: string | null;
  buyer_name: string;
  buyer_email: string;
  amount: number;
  currency: string;
  status: "pending" | "paid" | "failed" | "expired" | "cancelled";
  payment_url: string | null;
  download_url: string | null;
  download_count: number;
  max_downloads: number;
  paid_at: string | null;
  created_at: string;
};

function GuestOrderStatusContent() {
  const params = useParams<{ orderCode: string }>();
  const searchParams = useSearchParams();
  const orderCode = params.orderCode ?? "";

  const [token, setToken] = useState("");
  const [order, setOrder] = useState<GuestOrderStatusData | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [resending, setResending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const fromQuery = searchParams.get("token")?.trim() ?? "";
    if (fromQuery) {
      setToken(fromQuery);
      return;
    }
    try {
      const saved = localStorage.getItem(`noface_shop_order_${orderCode}`) ?? "";
      setToken(saved);
    } catch {
      setToken("");
    }
  }, [orderCode, searchParams]);

  const fetchStatus = useCallback(
    async (silent = false) => {
      if (!orderCode || !token) return;
      if (!silent) setSyncing(true);
      setErrorMsg(null);
      try {
        const apiBaseUrl =
          process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
          "http://localhost:4000";

        const res = await fetch(
          `${apiBaseUrl}/api/v1/shop/orders/${encodeURIComponent(orderCode)}?token=${encodeURIComponent(token)}`,
          { cache: "no-store" }
        );
        const json = (await res.json()) as {
          ok: boolean;
          message?: string;
          data?: GuestOrderStatusData;
        };

        if (!res.ok || !json.ok || !json.data) {
          setErrorMsg(json?.message ?? "Pesanan tidak ditemukan.");
          return;
        }
        setOrder(json.data);
      } catch (err) {
        console.error(err);
        if (!silent) setErrorMsg("Gagal memeriksa status pembayaran.");
      } finally {
        setLoading(false);
        setSyncing(false);
      }
    },
    [orderCode, token]
  );

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    void fetchStatus(false);
  }, [token, fetchStatus]);

  // Auto-poll every 5 seconds while payment is still pending
  useEffect(() => {
    if (!order || order.status !== "pending") return;
    const timer = window.setInterval(() => {
      void fetchStatus(true);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [order, fetchStatus]);

  const handleResendEmail = async () => {
    if (!orderCode || !token || resending) return;
    setResending(true);
    try {
      const apiBaseUrl =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
        "http://localhost:4000";
      const res = await fetch(
        `${apiBaseUrl}/api/v1/shop/orders/${encodeURIComponent(orderCode)}/resend`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        }
      );
      const json = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !json.ok) {
        toast.error(json?.message ?? "Gagal mengirim ulang email.");
        return;
      }
      toast.success(json.message ?? "Link file dikirim ulang ke email!");
    } catch {
      toast.error("Terjadi error saat mengirim ulang email.");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="bg-noface-grid flex min-h-screen flex-col items-center justify-center bg-[#101010] px-4 py-12 text-[#F5F5F5]">
      <div className="w-full max-w-lg rounded-3xl border border-white/15 bg-[#14141A] p-6 shadow-2xl sm:p-8">
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#A1A1AA] transition hover:text-[#D7FF00]"
        >
          <ArrowLeft size={13} />
          Kembali ke NO FACE Shop
        </Link>

        {loading ? (
          <div className="py-12 text-center text-sm font-bold text-[#A1A1AA]">
            Memeriksa status pembayaran...
          </div>
        ) : errorMsg || !order ? (
          <div className="py-10 text-center">
            <XCircle size={36} className="mx-auto text-red-400" />
            <h1 className="mt-3 text-lg font-extrabold text-white">
              Pesanan Tidak Ditemukan
            </h1>
            <p className="mt-1.5 text-xs text-[#A1A1AA]">
              {errorMsg ?? "Pastikan kamu membuka link pesanan lengkap dari email atau browser yang sama."}
            </p>
          </div>
        ) : (
          <div className="mt-5">
            {order.status === "paid" ? (
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#22C55E]/15 px-3 py-1 text-xs font-extrabold text-[#4ADE80]">
                <CheckCircle2 size={14} />
                Pembayaran Lunas • File Siap Diunduh
              </div>
            ) : order.status === "pending" ? (
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#D7FF00]/15 px-3 py-1 text-xs font-extrabold text-[#D7FF00]">
                <Clock size={14} />
                Menunggu Pembayaran QRIS
              </div>
            ) : (
              <div className="inline-flex items-center gap-1.5 rounded-full bg-red-500/15 px-3 py-1 text-xs font-extrabold text-red-400">
                <XCircle size={14} />
                Status: {order.status}
              </div>
            )}

            <h1 className="mt-3 text-2xl font-extrabold text-white">
              {order.product_title}
            </h1>
            <p className="mt-1 font-mono text-xs text-[#A1A1AA]">
              Order: {order.order_code}
            </p>

            <div className="mt-5 space-y-2 rounded-2xl border border-white/10 bg-[#0E0E13] p-4 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-white/55">Pembeli</span>
                <span className="font-bold text-white">{order.buyer_name}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-white/55">Email Pengiriman</span>
                <span className="font-bold text-white">{order.buyer_email}</span>
              </div>
              <div className="flex justify-between gap-2 border-t border-white/10 pt-2">
                <span className="text-white/55">Total</span>
                <span className="text-sm font-black text-[#D7FF00]">
                  Rp {Number(order.amount).toLocaleString("id-ID")}
                </span>
              </div>
            </div>

            {order.status === "paid" && order.download_url ? (
              <div className="mt-6 space-y-3">
                <a
                  href={order.download_url}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-neon-lime inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#D7FF00] px-6 py-3.5 text-sm font-extrabold text-[#101010]"
                >
                  <Download size={16} />
                  Download / Buka File Sekarang
                </a>

                <p className="text-center text-[11px] text-[#A1A1AA]">
                  Link ini juga sudah dikirim ke <strong className="text-white">{order.buyer_email}</strong>{" "}
                  (terpakai {order.download_count}/{order.max_downloads}x).
                </p>

                <button
                  type="button"
                  disabled={resending}
                  onClick={() => void handleResendEmail()}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-white/85 transition hover:border-[#D7FF00] hover:text-[#D7FF00] disabled:opacity-50"
                >
                  <Mail size={13} />
                  {resending ? "Mengirim ulang email..." : "Kirim Ulang Link ke Email"}
                </button>
              </div>
            ) : order.status === "pending" ? (
              <div className="mt-6 space-y-2.5">
                {order.payment_url ? (
                  <a
                    href={order.payment_url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-neon-lime inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#D7FF00] px-6 py-3 text-xs font-extrabold text-[#101010]"
                  >
                    <ExternalLink size={14} />
                    Buka Halaman QRIS
                  </a>
                ) : null}
                <button
                  type="button"
                  disabled={syncing}
                  onClick={() => void fetchStatus(false)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-white transition hover:border-[#D7FF00] hover:text-[#D7FF00] disabled:opacity-50"
                >
                  <RefreshCw size={13} className={syncing ? "animate-spin" : ""} />
                  {syncing ? "Mengecek status..." : "Saya Sudah Bayar — Cek Status"}
                </button>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}

export default function GuestOrderStatusPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#101010] text-sm font-bold text-[#A1A1AA]">
          Memuat status pesanan...
        </div>
      }
    >
      <GuestOrderStatusContent />
    </Suspense>
  );
}
