"use client";

import Link from "next/link";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, CheckCircle2, Clock, RefreshCw, XCircle } from "lucide-react";
import { getCsrfToken } from "@/lib/csrf";

function PaymentStatusContent() {
  const searchParams = useSearchParams();
  const orderCode = searchParams.get("order") ?? "";
  const resultHint = searchParams.get("result") ?? "";
  const claimToken = searchParams.get("claim") ?? "";

  const [status, setStatus] = useState<string>(
    resultHint === "cancel" ? "cancelled" : "checking"
  );
  const [message, setMessage] = useState(
    "Sedang memeriksa status pembayaran..."
  );
  const [buyerEmail, setBuyerEmail] = useState<string | null>(null);
  const [loggedIn, setLoggedIn] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const syncOrder = useCallback(async () => {
    if (!orderCode) {
      setStatus("unknown");
      setMessage("Kode order tidak ditemukan di URL.");
      return;
    }

    setSyncing(true);
    try {
      const apiBaseUrl =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
        "http://localhost:4000";

      const res = claimToken
        ? await fetch(`${apiBaseUrl}/api/v1/orders/express-claim`, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              order_code: orderCode,
              claim_token: claimToken,
            }),
          })
        : await fetch(
            `${apiBaseUrl}/api/v1/orders/${encodeURIComponent(orderCode)}/sync`,
            {
              method: "POST",
              credentials: "include",
              headers: {
                "x-csrf-token": getCsrfToken(),
              },
            }
          );

      const json = (await res.json().catch(() => ({ ok: false }))) as {
        ok?: boolean;
        data?: { status?: string; logged_in?: boolean; buyer_email?: string | null };
        message?: string;
      };

      if (!res.ok || !json.ok) {
        setStatus(resultHint === "cancel" ? "cancelled" : "pending");
        setMessage(
          json?.message ??
            "Belum bisa memverifikasi otomatis. Kamu bisa klik Cek Status lagi atau login lewat email."
        );
        return;
      }

      const latest = json.data?.status ?? "pending";
      setStatus(latest);
      if (json.data?.logged_in) setLoggedIn(true);
      if (json.data?.buyer_email) setBuyerEmail(json.data.buyer_email);

      if (latest === "paid") {
        setMessage(
          json.data?.logged_in
            ? "Pembayaran berhasil! Akun kamu otomatis masuk dan akses kelas/galeri sudah terbuka."
            : "Pembayaran berhasil! Akses kelas & Galeri Prompt sudah otomatis terbuka di akunmu."
        );
      } else if (latest === "pending") {
        setMessage(
          "Pembayaran masih berstatus pending. Kalau baru saja scan QRIS, tunggu beberapa detik lalu klik Cek Status."
        );
      } else {
        setMessage(`Status pembayaran saat ini: ${latest}.`);
      }
    } catch {
      setStatus("pending");
      setMessage(
        "Gagal menghubungi server. Silakan coba cek status kembali."
      );
    } finally {
      setSyncing(false);
    }
  }, [orderCode, resultHint, claimToken]);

  useEffect(() => {
    void syncOrder();
  }, [syncOrder]);

  // Auto-poll every 5 seconds while pending
  useEffect(() => {
    if (status !== "pending") return;
    const timer = window.setInterval(() => {
      void syncOrder();
    }, 5000);
    return () => window.clearInterval(timer);
  }, [status, syncOrder]);

  const memberHref =
    loggedIn || !buyerEmail
      ? "/user"
      : `/login?email=${encodeURIComponent(buyerEmail)}`;

  return (
    <main className="bg-noface-grid flex min-h-screen items-center justify-center bg-[#101010] px-4 py-12 text-[#F5F5F5]">
      <section className="noface-glass w-full max-w-md rounded-3xl p-8 text-center shadow-[0_24px_70px_rgba(0,0,0,0.65)]">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-[#0E0E13]">
          {status === "paid" ? (
            <CheckCircle2 size={30} className="text-[#4ADE80]" />
          ) : status === "failed" || status === "cancelled" || status === "expired" ? (
            <XCircle size={30} className="text-red-400" />
          ) : (
            <Clock size={30} className="text-[#D7FF00]" />
          )}
        </div>

        <p className="mt-4 font-mono text-xs font-extrabold uppercase tracking-[0.16em] text-[#D7FF00]">
          {orderCode || "PAYMENT STATUS"}
        </p>
        <h1 className="mt-2 text-2xl font-extrabold text-white">
          {status === "paid"
            ? "Pembayaran Berhasil!"
            : status === "checking"
              ? "Memverifikasi Pembayaran..."
              : status === "pending"
                ? "Menunggu Pembayaran"
                : "Pembayaran Belum Selesai"}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">{message}</p>

        {status === "paid" && buyerEmail ? (
          <p className="mt-3 rounded-xl border border-white/10 bg-[#0E0E13] px-3.5 py-2.5 text-xs leading-relaxed text-[#D4D4D8]">
            Invoice &amp; petunjuk login tanpa password sudah dikirim ke{" "}
            <strong className="text-[#D7FF00]">{buyerEmail}</strong>.
          </p>
        ) : null}

        <div className="mt-7 flex flex-col gap-2.5">
          {status === "pending" ? (
            <button
              type="button"
              disabled={syncing}
              onClick={() => void syncOrder()}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#D7FF00]/60 bg-[#D7FF00]/10 px-6 py-3 text-xs font-extrabold text-[#D7FF00] transition hover:bg-[#D7FF00] hover:text-[#101010] disabled:opacity-50"
            >
              <RefreshCw size={14} className={syncing ? "animate-spin" : ""} />
              {syncing ? "Mengecek..." : "Saya Sudah Bayar — Cek Status"}
            </button>
          ) : null}

          <Link
            href={memberHref}
            className="btn-neon-lime inline-flex items-center justify-center gap-2 rounded-full bg-[#D7FF00] px-6 py-3 text-sm font-extrabold text-[#101010]"
          >
            Masuk ke Member Area
            <ArrowRight size={15} />
          </Link>
          <Link
            href="/"
            className="text-xs font-bold text-[#A1A1AA] hover:text-[#D7FF00]"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </section>
    </main>
  );
}

export default function PaymentStatusPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#101010] text-sm font-bold text-[#A1A1AA]">
          Memuat status pembayaran...
        </main>
      }
    >
      <PaymentStatusContent />
    </Suspense>
  );
}
