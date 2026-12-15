"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  MailCheck,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

type ApiResponse = {
  ok: boolean;
  message?: string;
  data?: {
    id?: string | number;
    name?: string;
    email?: string;
    expiresInMinutes?: number;
  };
};

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState<"form" | "otp">("form");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [website, setWebsite] = useState("");
  const [otp, setOtp] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  const apiBaseUrl =
    process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
    "http://localhost:4000";

  const requestOtp = async () => {
    const response = await fetch(`${apiBaseUrl}/api/v1/user/register/request-otp`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        website,
      }),
    });

    const result = (await response.json()) as ApiResponse;
    if (!response.ok || !result.ok) {
      throw new Error(result.message ?? "Gagal mengirim kode OTP.");
    }

    return result;
  };

  const handleRequestOtpSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (name.trim().length < 2) {
      toast.error("Nama minimal 2 karakter.");
      return;
    }
    if (password.length < 8) {
      toast.error("Password minimal 8 karakter.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await requestOtp();
      toast.success(
        result.message ?? `Kode OTP 6 digit dikirim ke ${email.trim().toLowerCase()}`
      );
      setStep("otp");
      setOtp("");
      setResendCooldown(60);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Gagal mengirim kode OTP.";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await requestOtp();
      toast.success("Kode OTP baru sudah dikirim ke emailmu.");
      setResendCooldown(60);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Gagal mengirim ulang OTP.";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtpSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanedOtp = otp.replace(/\D/g, "");
    if (cleanedOtp.length !== 6) {
      toast.error("Masukkan 6 digit kode OTP dari emailmu.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(`${apiBaseUrl}/api/v1/user/register/verify-otp`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          otp: cleanedOtp,
        }),
      });

      const result = (await response.json()) as ApiResponse;
      if (!response.ok || !result.ok) {
        throw new Error(result.message ?? "Verifikasi OTP gagal.");
      }

      toast.success("Akun aktif! Selamat datang di NO FACE LAB.");
      router.push("/user");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Verifikasi OTP gagal.";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="bg-noface-grid relative min-h-screen overflow-hidden bg-[#101010] px-4 py-8 text-[#F5F5F5]">
      <div className="pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-[#9B5CFF]/20 blur-[110px]" />
      <div className="pointer-events-none absolute -right-24 bottom-10 h-80 w-80 rounded-full bg-[#D7FF00]/12 blur-[110px]" />

      <div className="relative mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-5xl flex-col justify-between">
        {/* Top bar */}
        <header className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-[#15151C]/90 px-3.5 py-2 text-xs font-extrabold tracking-[0.14em] text-[#F5F5F5] backdrop-blur-md transition hover:border-[#D7FF00]"
          >
            <img
              src="/brand/nofacelab-mascot.png"
              alt="NO FACE LAB"
              className="h-6 w-6 rounded-full border border-[#D7FF00]/60 object-cover"
            />
            <span>NO FACE</span>
            <span className="rounded bg-[#D7FF00] px-1.5 py-0.5 text-[10px] font-black text-[#101010]">
              LAB
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#A1A1AA] transition hover:text-[#D7FF00]"
          >
            <ArrowLeft size={14} />
            Kembali ke Beranda
          </Link>
        </header>

        {/* Register / OTP Card */}
        <div className="my-10 flex items-center justify-center">
          <section className="noface-glass w-full max-w-md rounded-3xl p-7 shadow-[0_24px_70px_rgba(0,0,0,0.65)] md:p-9">
            {step === "form" ? (
              <>
                <div className="inline-flex items-center gap-2 rounded-full border border-[#D7FF00]/35 bg-[#D7FF00]/10 px-3 py-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D7FF00]" />
                  <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#D7FF00]">
                    NO FACE LAB • AI Creator
                  </span>
                </div>

                <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#F5F5F5]">
                  Mulai Belajar
                </h1>
                <p className="mt-2 text-sm text-[#A1A1AA]">
                  Isi data singkat di bawah ini, lalu masukkan kode OTP 6 digit dari emailmu.
                </p>

                <form className="mt-6 space-y-4" onSubmit={handleRequestOtpSubmit}>
                  {/* Anti-bot honeypot field (invisible to humans) */}
                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="website-field">Website</label>
                    <input
                      id="website-field"
                      type="text"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      value={website}
                      onChange={(event) => setWebsite(event.target.value)}
                    />
                  </div>

                  <label className="grid gap-1.5">
                    <span className="text-xs font-bold text-[#D4D4D8]">
                      Nama Lengkap
                    </span>
                    <input
                      type="text"
                      placeholder="Nama panggilan atau lengkap"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      minLength={2}
                      required
                      className="w-full rounded-xl border border-white/12 bg-[#0E0E13] px-4 py-3 text-sm text-[#F5F5F5] outline-none transition placeholder:text-[#71717A] focus:border-[#D7FF00]"
                    />
                  </label>

                  <label className="grid gap-1.5">
                    <span className="text-xs font-bold text-[#D4D4D8]">Email Aktif</span>
                    <input
                      type="email"
                      placeholder="nama@email.com"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      required
                      className="w-full rounded-xl border border-white/12 bg-[#0E0E13] px-4 py-3 text-sm text-[#F5F5F5] outline-none transition placeholder:text-[#71717A] focus:border-[#D7FF00]"
                    />
                  </label>

                  <label className="grid gap-1.5">
                    <span className="text-xs font-bold text-[#D4D4D8]">
                      Password
                    </span>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        placeholder="Minimal 8 karakter"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        minLength={8}
                        required
                        className="w-full rounded-xl border border-white/12 bg-[#0E0E13] px-4 py-3 pr-11 text-sm text-[#F5F5F5] outline-none transition placeholder:text-[#71717A] focus:border-[#D7FF00]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A1A1AA] hover:text-[#D7FF00]"
                        aria-label="Toggle password"
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </label>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn-neon-lime mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#D7FF00] px-5 py-3 text-sm font-extrabold text-[#101010] disabled:opacity-60"
                  >
                    {isSubmitting ? "Mengirim Kode OTP..." : "Kirim Kode OTP ke Email"}
                    <ArrowRight size={16} />
                  </button>
                </form>

                <p className="mt-6 text-center text-sm text-[#A1A1AA]">
                  Sudah punya akun?{" "}
                  <Link
                    href="/login"
                    className="font-extrabold text-[#D7FF00] underline decoration-[#9B5CFF] decoration-2 underline-offset-4 hover:text-white"
                  >
                    Login di sini
                  </Link>
                </p>
              </>
            ) : (
              <>
                <div className="inline-flex items-center gap-2 rounded-full border border-[#9B5CFF]/40 bg-[#9B5CFF]/15 px-3 py-1">
                  <MailCheck size={13} className="text-[#D7FF00]" />
                  <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#E7D9FF]">
                    Verifikasi Email
                  </span>
                </div>

                <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#F5F5F5]">
                  Masukkan Kode OTP
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                  Kami sudah mengirim 6 digit kode ke{" "}
                  <strong className="text-[#F5F5F5]">{email.trim().toLowerCase()}</strong>. Cek Inbox atau folder Spam/Promosi.
                </p>

                <form className="mt-6 space-y-4" onSubmit={handleVerifyOtpSubmit}>
                  <label className="grid gap-1.5">
                    <span className="text-xs font-bold text-[#D4D4D8]">
                      Kode OTP 6 Digit
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      placeholder="123456"
                      value={otp}
                      onChange={(event) =>
                        setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
                      }
                      required
                      autoFocus
                      className="w-full rounded-2xl border border-[#9B5CFF]/50 bg-[#0E0E13] px-4 py-4 text-center font-mono text-2xl font-black tracking-[0.45em] text-[#D7FF00] outline-none transition placeholder:tracking-[0.3em] placeholder:text-[#52525B] focus:border-[#D7FF00]"
                    />
                  </label>

                  <button
                    type="submit"
                    disabled={isSubmitting || otp.length !== 6}
                    className="btn-neon-lime mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#D7FF00] px-5 py-3 text-sm font-extrabold text-[#101010] disabled:opacity-50"
                  >
                    {isSubmitting ? "Memverifikasi..." : "Verifikasi & Masuk Member Area"}
                    <ArrowRight size={16} />
                  </button>
                </form>

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-white/10 pt-4 text-xs">
                  <button
                    type="button"
                    onClick={() => setStep("form")}
                    className="font-bold text-[#A1A1AA] transition hover:text-white"
                  >
                    ← Ganti Email
                  </button>

                  <button
                    type="button"
                    disabled={resendCooldown > 0 || isSubmitting}
                    onClick={() => void handleResendOtp()}
                    className="inline-flex items-center gap-1.5 font-bold text-[#D7FF00] transition hover:text-white disabled:cursor-not-allowed disabled:text-[#71717A]"
                  >
                    <RefreshCw size={12} />
                    {resendCooldown > 0
                      ? `Kirim ulang (${resendCooldown}d)`
                      : "Kirim Ulang OTP"}
                  </button>
                </div>
              </>
            )}
          </section>
        </div>

        <footer className="text-center text-xs text-[#71717A]">
          © {new Date().getFullYear()} NO FACE LAB — Your Skills. Your Digital Empire.
        </footer>
      </div>
    </main>
  );
}
