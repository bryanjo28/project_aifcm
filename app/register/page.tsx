"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

type RegisterResponse = {
  ok: boolean;
  message?: string;
  data?: {
    id: string;
    name: string;
    email: string;
  };
};

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [website, setWebsite] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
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
      const apiBaseUrl =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
        "http://localhost:4000";

      const response = await fetch(`${apiBaseUrl}/api/v1/user/register`, {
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

      const result = (await response.json()) as RegisterResponse;
      if (!response.ok || !result.ok) {
        throw new Error(result.message ?? "Register gagal. Coba lagi.");
      }

      // Auto-login langsung biar pengalaman daftar super mulus
      const loginRes = await fetch(`${apiBaseUrl}/api/v1/user/login`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      if (loginRes.ok) {
        toast.success("Akun berhasil dibuat! Selamat datang di Member Area.");
        router.push("/user");
        return;
      }

      toast.success("Register berhasil! Silakan login.");
      router.push("/login");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Register gagal.";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F7F6F2] px-4 py-8 text-[#111111]">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-5xl flex-col justify-between">
        {/* Top bar */}
        <header className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-[#111111]/15 bg-white px-4 py-2 text-xs font-extrabold tracking-[0.16em] text-[#111111] transition hover:border-[#111111]"
          >
            <span className="h-2 w-2 rounded-full bg-[#FF5C28]" />
            NEXT LEVEL
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#52524C] transition hover:text-[#111111]"
          >
            <ArrowLeft size={14} />
            Kembali ke Beranda
          </Link>
        </header>

        {/* Register Card */}
        <div className="my-10 flex items-center justify-center">
          <section className="w-full max-w-md rounded-3xl border-2 border-[#111111] bg-white p-7 shadow-[6px_6px_0px_#111111] md:p-9">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#FFF0EB] px-3 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF5C28]" />
              <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#FF5C28]">
                Next Level • Faceless Creator
              </span>
            </div>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#111111]">
              Mulai Belajar
            </h1>
            <p className="mt-2 text-sm text-[#52524C]">
              Daftar dalam 30 detik untuk langsung lihat preview kelas & galeri prompt gratis.
            </p>

            <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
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
                <span className="text-xs font-bold text-[#52524C]">
                  Nama Lengkap
                </span>
                <input
                  type="text"
                  placeholder="Nama panggilan atau lengkap"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  minLength={2}
                  required
                  className="w-full rounded-xl border border-[#111111]/20 bg-[#F7F6F2] px-4 py-3 text-sm text-[#111111] outline-none transition placeholder:text-[#85857D] focus:border-[#111111] focus:bg-white"
                />
              </label>

              <label className="grid gap-1.5">
                <span className="text-xs font-bold text-[#52524C]">Email</span>
                <input
                  type="email"
                  placeholder="nama@email.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  className="w-full rounded-xl border border-[#111111]/20 bg-[#F7F6F2] px-4 py-3 text-sm text-[#111111] outline-none transition placeholder:text-[#85857D] focus:border-[#111111] focus:bg-white"
                />
              </label>

              <label className="grid gap-1.5">
                <span className="text-xs font-bold text-[#52524C]">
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
                    className="w-full rounded-xl border border-[#111111]/20 bg-[#F7F6F2] px-4 py-3 pr-11 text-sm text-[#111111] outline-none transition placeholder:text-[#85857D] focus:border-[#111111] focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B6B63] hover:text-[#111111]"
                    aria-label="Toggle password"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </label>

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-[#111111] bg-[#FF5C28] px-5 py-3 text-sm font-extrabold text-white shadow-[3px_3px_0px_#111111] transition hover:-translate-y-0.5 hover:bg-[#E24A19] disabled:opacity-60"
              >
                {isSubmitting ? "Membuat Akun..." : "Buat Akun & Masuk"}
                <ArrowRight size={16} />
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-[#52524C]">
              Sudah punya akun?{" "}
              <Link
                href="/login"
                className="font-extrabold text-[#111111] underline decoration-[#FF5C28] decoration-2 underline-offset-4 hover:text-[#FF5C28]"
              >
                Login di sini
              </Link>
            </p>
          </section>
        </div>

        <footer className="text-center text-xs text-[#85857D]">
          © {new Date().getFullYear()} Next Level — Faceless Creator. All rights reserved.
        </footer>
      </div>
    </main>
  );
}
