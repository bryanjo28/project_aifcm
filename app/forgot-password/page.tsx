"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

type ApiResponse = {
  ok: boolean;
  message?: string;
  data?: {
    email?: string;
    found?: boolean;
  };
};

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<"email" | "reset">("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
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

  const requestResetOtp = async () => {
    const response = await fetch(
      `${apiBaseUrl}/api/v1/user/forgot-password/check-email`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      }
    );

    const result = (await response.json()) as ApiResponse;
    if (!response.ok || !result.ok) {
      throw new Error(result.message ?? "Email tidak ditemukan.");
    }
    return result;
  };

  const handleRequestOtp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      await requestResetOtp();
      toast.success(
        `Kode OTP 6 digit telah dikirim ke ${email.trim().toLowerCase()}.`
      );
      setStep("reset");
      setOtp("");
      setResendCooldown(60);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Gagal mengirim kode OTP."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await requestResetOtp();
      toast.success("Kode OTP baru telah dikirim ke emailmu.");
      setResendCooldown(60);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Gagal mengirim ulang OTP."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanedOtp = otp.replace(/\D/g, "");
    if (cleanedOtp.length !== 6) {
      toast.error("Masukkan 6 digit kode OTP dari emailmu.");
      return;
    }
    if (newPassword.length < 8) {
      toast.error("Password baru minimal 8 karakter.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Konfirmasi password tidak sama.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(
        `${apiBaseUrl}/api/v1/user/forgot-password/reset`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            otp: cleanedOtp,
            newPassword,
          }),
        }
      );

      const result = (await response.json()) as ApiResponse;
      if (!response.ok || !result.ok) {
        throw new Error(result.message ?? "Gagal mengubah password.");
      }

      toast.success("Password berhasil diubah! Silakan login.");
      router.push("/login");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Gagal mengubah password."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="bg-noface-grid relative min-h-screen overflow-hidden bg-[#101010] px-4 py-8 text-[#F5F5F5]">
      <div className="pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-[#9B5CFF]/20 blur-[110px]" />
      <div className="pointer-events-none absolute -right-24 bottom-10 h-80 w-80 rounded-full bg-[#D7FF00]/12 blur-[110px]" />

      <div className="relative mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-5xl flex-col justify-between">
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
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#A1A1AA] transition hover:text-[#D7FF00]"
          >
            <ArrowLeft size={14} />
            Kembali ke Login
          </Link>
        </header>

        <div className="my-10 flex items-center justify-center">
          <section className="noface-glass w-full max-w-md rounded-3xl p-7 shadow-[0_24px_70px_rgba(0,0,0,0.65)] md:p-9">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#9B5CFF]/40 bg-[#9B5CFF]/15 px-3 py-1">
              <KeyRound size={12} className="text-[#D7FF00]" />
              <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#E7D9FF]">
                Reset Password Aman
              </span>
            </div>

            {step === "email" ? (
              <>
                <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#F5F5F5]">
                  Lupa Password?
                </h1>
                <p className="mt-2 text-sm text-[#A1A1AA]">
                  Masukkan email akunmu — kami akan kirim kode OTP 6 digit untuk verifikasi reset password.
                </p>

                <form className="mt-6 space-y-4" onSubmit={handleRequestOtp}>
                  <label className="grid gap-1.5">
                    <span className="text-xs font-bold text-[#D4D4D8]">
                      Email Terdaftar
                    </span>
                    <input
                      type="email"
                      placeholder="nama@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="w-full rounded-xl border border-white/12 bg-[#0E0E13] px-4 py-3 text-sm text-[#F5F5F5] outline-none transition placeholder:text-[#71717A] focus:border-[#D7FF00]"
                    />
                  </label>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn-neon-lime mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#D7FF00] px-5 py-3 text-sm font-extrabold text-[#101010] disabled:opacity-60"
                  >
                    {isSubmitting ? "Mengirim OTP..." : "Kirim Kode OTP"}
                    <ArrowRight size={16} />
                  </button>
                </form>
              </>
            ) : (
              <>
                <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#F5F5F5]">
                  Buat Password Baru
                </h1>
                <p className="mt-2 text-sm text-[#A1A1AA]">
                  Masukkan 6 digit kode OTP yang dikirim ke{" "}
                  <strong className="text-[#F5F5F5]">
                    {email.trim().toLowerCase()}
                  </strong>
                  .
                </p>

                <form className="mt-6 space-y-4" onSubmit={handleResetPassword}>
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
                      onChange={(e) =>
                        setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                      }
                      required
                      autoFocus
                      className="w-full rounded-2xl border border-[#9B5CFF]/50 bg-[#0E0E13] px-4 py-3.5 text-center font-mono text-2xl font-black tracking-[0.45em] text-[#D7FF00] outline-none transition placeholder:tracking-[0.3em] placeholder:text-[#52525B] focus:border-[#D7FF00]"
                    />
                  </label>

                  <label className="grid gap-1.5">
                    <span className="text-xs font-bold text-[#D4D4D8]">
                      Password Baru
                    </span>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        placeholder="Minimal 8 karakter"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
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

                  <label className="grid gap-1.5">
                    <span className="text-xs font-bold text-[#D4D4D8]">
                      Konfirmasi Password Baru
                    </span>
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Ulangi password baru"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      minLength={8}
                      required
                      className="w-full rounded-xl border border-white/12 bg-[#0E0E13] px-4 py-3 text-sm text-[#F5F5F5] outline-none transition placeholder:text-[#71717A] focus:border-[#D7FF00]"
                    />
                  </label>

                  <button
                    type="submit"
                    disabled={isSubmitting || otp.length !== 6}
                    className="btn-neon-lime mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#D7FF00] px-5 py-3 text-sm font-extrabold text-[#101010] disabled:opacity-50"
                  >
                    {isSubmitting ? "Menyimpan..." : "Ubah Password"}
                    <ArrowRight size={16} />
                  </button>
                </form>

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-white/10 pt-4 text-xs">
                  <button
                    type="button"
                    onClick={() => setStep("email")}
                    className="font-bold text-[#A1A1AA] transition hover:text-white"
                  >
                    ← Ganti Email
                  </button>
                  <button
                    type="button"
                    disabled={resendCooldown > 0 || isSubmitting}
                    onClick={() => void handleResend()}
                    className="inline-flex items-center gap-1.5 font-bold text-[#D7FF00] transition hover:text-white disabled:text-[#71717A]"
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
