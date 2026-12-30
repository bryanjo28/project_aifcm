"use client";

import Link from "next/link";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
} from "lucide-react";
import { toast } from "sonner";

type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  isActive: boolean;
};

type AuthResponse = {
  ok: boolean;
  data?: AuthUser;
  message?: string;
};

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get("email")?.trim() ?? "";

  const [mode, setMode] = useState<"otp" | "password">("otp");
  const [email, setEmail] = useState(initialEmail);
  const [otpStep, setOtpStep] = useState<"email" | "code">("email");
  const [otpCode, setOtpCode] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (initialEmail && !email) {
      setEmail(initialEmail);
    }
  }, [initialEmail, email]);

  const handleRequestOtp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      const apiBaseUrl =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
        "http://localhost:4000";

      const res = await fetch(`${apiBaseUrl}/api/v1/user/login/request-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });

      const result = (await res.json().catch(() => ({
        ok: false,
        message: "Server sedang sibuk. Coba beberapa saat lagi.",
      }))) as { ok?: boolean; message?: string };

      if (!res.ok || !result.ok) {
        throw new Error(result.message ?? "Gagal mengirim kode masuk.");
      }

      setOtpStep("code");
      setOtpCode("");
      toast.success(`Kode masuk 6 digit dikirim ke ${email.trim()}!`);
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Gagal mengirim kode masuk.";
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      const apiBaseUrl =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
        "http://localhost:4000";

      const res = await fetch(`${apiBaseUrl}/api/v1/user/login/verify-otp`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          otp: otpCode.trim(),
        }),
      });

      const result = (await res.json().catch(() => ({
        ok: false,
        message: "Server sedang sibuk. Coba beberapa saat lagi.",
      }))) as AuthResponse;

      if (!res.ok || !result.data) {
        throw new Error(result.message ?? "Kode OTP salah atau sudah kadaluarsa.");
      }

      toast.success(`Selamat datang kembali, ${result.data.name}!`);
      router.push(result.data.role === "admin" ? "/admin?tab=overview" : "/user");
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Verifikasi OTP gagal.";
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    setIsSubmitting(true);
    try {
      const apiBaseUrl =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
        "http://localhost:4000";

      const response = await fetch(`${apiBaseUrl}/api/v1/user/login`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const result = (await response.json().catch(() => ({
        ok: false,
        message: "Server sedang sibuk. Coba beberapa saat lagi.",
      }))) as AuthResponse;

      if (!response.ok || !result.data) {
        throw new Error(result.message ?? "Email atau password salah. Coba lagi.");
      }

      toast.success(`Selamat datang kembali, ${result.data.name}!`);
      router.push(result.data.role === "admin" ? "/admin?tab=overview" : "/user");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Email atau password salah.";
      setErrorMessage(message);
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
              src="/brand/nofacelab-mascot.webp"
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

        {/* Auth Card */}
        <div className="my-10 flex items-center justify-center">
          <section className="noface-glass w-full max-w-md rounded-3xl p-7 shadow-[0_24px_70px_rgba(0,0,0,0.65)] md:p-9">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#9B5CFF]/40 bg-[#9B5CFF]/15 px-3 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D7FF00]" />
              <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#E7D9FF]">
                NO FACE LAB • Member Access
              </span>
            </div>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#F5F5F5]">
              Masuk ke Akun
            </h1>
            <p className="mt-2 text-sm text-[#A1A1AA]">
              {mode === "otp"
                ? "Cukup masukkan email kamu — kami kirim kode 6 digit langsung ke inbox tanpa perlu password."
                : "Masuk dengan email dan password akun kamu."}
            </p>

            {/* Mode Switcher */}
            <div className="mt-5 grid grid-cols-2 gap-1.5 rounded-2xl border border-white/10 bg-[#0E0E13] p-1">
              <button
                type="button"
                onClick={() => {
                  setMode("otp");
                  setErrorMessage(null);
                }}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold transition ${
                  mode === "otp"
                    ? "bg-[#D7FF00] text-[#101010]"
                    : "text-[#A1A1AA] hover:text-white"
                }`}
              >
                <Mail size={13} />
                Kode Email (OTP)
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("password");
                  setErrorMessage(null);
                }}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold transition ${
                  mode === "password"
                    ? "bg-[#D7FF00] text-[#101010]"
                    : "text-[#A1A1AA] hover:text-white"
                }`}
              >
                <KeyRound size={13} />
                Password
              </button>
            </div>

            {mode === "otp" ? (
              otpStep === "email" ? (
                <form className="mt-5 space-y-4" onSubmit={handleRequestOtp}>
                  <label className="grid gap-1.5">
                    <span className="text-xs font-bold text-[#D4D4D8]">Email Akun</span>
                    <input
                      type="email"
                      placeholder="nama@email.com"
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value);
                        if (errorMessage) setErrorMessage(null);
                      }}
                      required
                      className="w-full rounded-xl border border-white/12 bg-[#0E0E13] px-4 py-3 text-sm text-[#F5F5F5] outline-none transition placeholder:text-[#71717A] focus:border-[#D7FF00]"
                    />
                  </label>

                  {errorMessage ? (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/12 px-3.5 py-3 text-xs font-semibold leading-relaxed text-red-200"
                    >
                      <AlertCircle size={15} className="mt-0.5 shrink-0 text-red-400" />
                      <span>{errorMessage}</span>
                    </div>
                  ) : null}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn-neon-lime mt-1 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#D7FF00] px-5 py-3 text-sm font-extrabold text-[#101010] disabled:opacity-60"
                  >
                    {isSubmitting ? "Mengirim Kode..." : "Kirim Kode Masuk (6 Digit)"}
                    <ArrowRight size={16} />
                  </button>
                </form>
              ) : (
                <form className="mt-5 space-y-4" onSubmit={handleVerifyOtp}>
                  <div className="rounded-xl border border-[#D7FF00]/30 bg-[#D7FF00]/10 px-3.5 py-2.5 text-xs text-[#E4E4E7]">
                    Kode 6 digit sudah dikirim ke{" "}
                    <strong className="text-[#D7FF00]">{email}</strong>. Cek inbox atau folder Spam.
                  </div>

                  <label className="grid gap-1.5">
                    <span className="text-xs font-bold text-[#D4D4D8]">Kode OTP (6 Digit)</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="123456"
                      value={otpCode}
                      onChange={(event) => {
                        setOtpCode(event.target.value.replace(/\D/g, "").slice(0, 6));
                        if (errorMessage) setErrorMessage(null);
                      }}
                      required
                      autoFocus
                      className="w-full rounded-xl border border-white/15 bg-[#0E0E13] px-4 py-3 text-center font-mono text-xl font-black tracking-[0.35em] text-[#D7FF00] outline-none transition placeholder:text-[#71717A] focus:border-[#D7FF00]"
                    />
                  </label>

                  {errorMessage ? (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/12 px-3.5 py-3 text-xs font-semibold leading-relaxed text-red-200"
                    >
                      <AlertCircle size={15} className="mt-0.5 shrink-0 text-red-400" />
                      <span>{errorMessage}</span>
                    </div>
                  ) : null}

                  <button
                    type="submit"
                    disabled={isSubmitting || otpCode.length < 6}
                    className="btn-neon-lime mt-1 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#D7FF00] px-5 py-3 text-sm font-extrabold text-[#101010] disabled:opacity-60"
                  >
                    {isSubmitting ? "Memverifikasi..." : "Verifikasi & Masuk"}
                    <ArrowRight size={16} />
                  </button>

                  <div className="flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setOtpStep("email");
                        setErrorMessage(null);
                      }}
                      className="font-bold text-[#A1A1AA] hover:text-white"
                    >
                      &larr; Ganti email
                    </button>
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={(e) => {
                        e.preventDefault();
                        void handleRequestOtp(e as unknown as FormEvent<HTMLFormElement>);
                      }}
                      className="font-bold text-[#D7FF00] hover:underline disabled:opacity-50"
                    >
                      Kirim ulang kode
                    </button>
                  </div>
                </form>
              )
            ) : (
              <form className="mt-5 space-y-4" onSubmit={handlePasswordSubmit}>
                <label className="grid gap-1.5">
                  <span className="text-xs font-bold text-[#D4D4D8]">Email</span>
                  <input
                    type="email"
                    placeholder="nama@email.com"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    required
                    className="w-full rounded-xl border border-white/12 bg-[#0E0E13] px-4 py-3 text-sm text-[#F5F5F5] outline-none transition placeholder:text-[#71717A] focus:border-[#D7FF00]"
                  />
                </label>

                <label className="grid gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#D4D4D8]">Password</span>
                    <Link
                      href="/forgot-password"
                      className="text-xs font-bold text-[#D7FF00] hover:underline"
                    >
                      Lupa password?
                    </Link>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Masukkan password"
                      value={password}
                      onChange={(event) => {
                        setPassword(event.target.value);
                        if (errorMessage) setErrorMessage(null);
                      }}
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

                {errorMessage ? (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/12 px-3.5 py-3 text-xs font-semibold leading-relaxed text-red-200"
                  >
                    <AlertCircle size={15} className="mt-0.5 shrink-0 text-red-400" />
                    <span>{errorMessage}</span>
                  </div>
                ) : null}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-neon-lime mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#D7FF00] px-5 py-3 text-sm font-extrabold text-[#101010] disabled:opacity-60"
                >
                  {isSubmitting ? "Memproses..." : "Masuk Sekarang"}
                  <ArrowRight size={16} />
                </button>
              </form>
            )}

            <p className="mt-6 text-center text-sm text-[#A1A1AA]">
              Belum punya akun?{" "}
              <Link
                href="/register"
                className="font-extrabold text-[#D7FF00] underline decoration-[#9B5CFF] decoration-2 underline-offset-4 hover:text-white"
              >
                Daftar Gratis
              </Link>
            </p>
          </section>
        </div>

        <footer className="text-center text-xs text-[#71717A]">
          © {new Date().getFullYear()} NO FACE LAB — Your Skills. Your Digital Empire.
        </footer>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#101010] text-sm font-bold text-[#A1A1AA]">
          Memuat halaman login...
        </main>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
