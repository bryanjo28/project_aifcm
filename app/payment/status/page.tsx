"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, CheckCircle2, Clock, XCircle } from "lucide-react";
import { getCsrfToken } from "@/lib/csrf";

function PaymentStatusContent() {
  const searchParams = useSearchParams();
  const orderCode = searchParams.get("order") ?? "";
  const resultHint = searchParams.get("result") ?? "";

  const [status, setStatus] = useState<string>(
    resultHint === "cancel" ? "cancelled" : "checking"
  );
  const [message, setMessage] = useState(
    "Sedang memeriksa status pembayaran dari Sumopod..."
  );

  useEffect(() => {
    if (!orderCode) {
      setStatus("unknown");
      setMessage("Kode order tidak ditemukan di URL.");
      return;
    }

    const syncOrder = async () => {
      try {
        const apiBaseUrl =
          process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
          "http://localhost:4000";

        const res = await fetch(
          `${apiBaseUrl}/api/v1/orders/${encodeURIComponent(orderCode)}/sync`,
          {
            method: "POST",
            credentials: "include",
            headers: {
              "x-csrf-token": getCsrfToken(),
            },
          }
        );

        const json = (await res.json()) as {
          ok: boolean;
          data?: { status?: string };
          message?: string;
        };

        if (!res.ok || !json.ok) {
          setStatus(resultHint === "cancel" ? "cancelled" : "pending");
          setMessage(
            json?.message ??
              "Belum bisa memverifikasi otomatis. Kamu bisa klik Cek Status di halaman Member Area."
          );
          return;
        }

        const latest = json.data?.status ?? "pending";
        setStatus(latest);

        if (latest === "paid") {
          setMessage(
            "Pembayaran berhasil! Akses kelas & Galeri Prompt sudah otomatis terbuka di akunmu."
          );
        } else if (latest === "pending") {
          setMessage(
            "Pembayaran masih berstatus pending. Kalau baru saja bayar, klik Cek Status lagi di Member Area."
          );
        } else {
          setMessage(`Status pembayaran saat ini: ${latest}.`);
        }
      } catch {
        setStatus("pending");
        setMessage(
          "Gagal menghubungi server. Silakan cek status pembayaran di Member Area."
        );
      }
    };

    void syncOrder();
  }, [orderCode, resultHint]);

  return (
    <main className="bg-dot-cream flex min-h-screen items-center justify-center px-4 py-12 text-[#13202E]">
      <section className="w-full max-w-md rounded-3xl border border-[#13202E]/12 bg-white p-8 text-center shadow-[0_20px_50px_rgba(19,32,46,0.08)]">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FAF8F2]">
          {status === "paid" ? (
            <CheckCircle2 size={30} className="text-[#15803D]" />
          ) : status === "failed" || status === "cancelled" || status === "expired" ? (
            <XCircle size={30} className="text-[#B91C1C]" />
          ) : (
            <Clock size={30} className="text-[#FF5C28]" />
          )}
        </div>

        <p className="mt-4 text-xs font-extrabold uppercase tracking-[0.18em] text-[#FF5C28]">
          {orderCode || "PAYMENT STATUS"}
        </p>
        <h1 className="mt-2 text-2xl font-extrabold text-[#13202E]">
          {status === "paid"
            ? "Pembayaran Berhasil!"
            : status === "checking"
              ? "Memverifikasi Pembayaran..."
              : status === "pending"
                ? "Menunggu Pembayaran"
                : "Pembayaran Belum Selesai"}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#48596B]">{message}</p>

        <div className="mt-7 flex flex-col gap-2.5">
          <Link
            href="/user"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#FF5C28] px-6 py-3 text-sm font-extrabold text-white shadow-[0_10px_24px_rgba(255,92,40,0.28)] transition hover:bg-[#E84D1B]"
          >
            Masuk ke Member Area
            <ArrowRight size={15} />
          </Link>
          <Link
            href="/"
            className="text-xs font-bold text-[#64748B] hover:text-[#13202E]"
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
        <main className="flex min-h-screen items-center justify-center bg-[#FAF8F2] text-sm font-bold text-[#48596B]">
          Memuat status pembayaran...
        </main>
      }
    >
      <PaymentStatusContent />
    </Suspense>
  );
}
