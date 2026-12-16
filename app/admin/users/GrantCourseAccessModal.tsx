"use client";

import { useEffect, useState } from "react";
import { KeyRound, ShieldOff, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { getCsrfToken } from "@/lib/csrf";
import type { UserItem } from "./types";

type CourseOption = {
  id: number;
  title: string;
  slug: string;
  is_published: boolean;
};

type Props = {
  open: boolean;
  user: UserItem | null;
  onClose: () => void;
};

export default function GrantCourseAccessModal({ open, user, onClose }: Props) {
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState<number | "">("");
  const [galleryDays, setGalleryDays] = useState("30");
  const [submitting, setSubmitting] = useState(false);

  const apiBaseUrl =
    process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
    "http://localhost:4000";

  useEffect(() => {
    if (!open) return;

    const loadCourses = async () => {
      setLoadingCourses(true);
      try {
        const res = await fetch(`${apiBaseUrl}/api/v1/courses?page=1&limit=100`, {
          credentials: "include",
          cache: "no-store",
        });

        const json = (await res.json()) as {
          ok: boolean;
          data?: CourseOption[] | { items?: CourseOption[] };
        };

        const list = Array.isArray(json.data)
          ? json.data
          : (json.data?.items ?? []);

        setCourses(list);
        setSelectedCourseId(list.length > 0 ? list[0].id : "");
      } catch (error) {
        console.error(error);
        toast.error("Gagal memuat daftar course.");
        setCourses([]);
      } finally {
        setLoadingCourses(false);
      }
    };

    void loadCourses();
  }, [apiBaseUrl, open]);

  const handleGrantCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedCourseId || submitting) return;

    setSubmitting(true);
    try {
      const res = await fetch(
        `${apiBaseUrl}/api/v1/courses/${selectedCourseId}/access`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            "x-csrf-token": getCsrfToken(),
          },
          body: JSON.stringify({ user_id: Number(user.id) }),
        }
      );

      const json = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !json.ok) {
        toast.error(json?.message ?? "Gagal memberikan akses course.");
        return;
      }

      const courseTitle =
        courses.find((c) => c.id === selectedCourseId)?.title ?? "Course";
      toast.success(`Akses "${courseTitle}" diberikan ke ${user.name}!`);
      onClose();
    } catch (error) {
      console.error(error);
      toast.error("Terjadi error saat memberikan akses course.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRevokeCourse = async () => {
    if (!user || !selectedCourseId || submitting) return;

    setSubmitting(true);
    try {
      const res = await fetch(
        `${apiBaseUrl}/api/v1/courses/${selectedCourseId}/access/${user.id}`,
        {
          method: "DELETE",
          credentials: "include",
          headers: {
            "x-csrf-token": getCsrfToken(),
          },
        }
      );

      const json = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !json.ok) {
        toast.error(json?.message ?? "Gagal mencabut akses course.");
        return;
      }

      toast.success(json.message ?? "Akses course berhasil dicabut.");
      onClose();
    } catch (error) {
      console.error(error);
      toast.error("Terjadi error saat mencabut akses course.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGrantGalleryPass = async () => {
    if (!user || submitting) return;
    const days = Math.max(1, Number(galleryDays) || 30);

    setSubmitting(true);
    try {
      const res = await fetch(`${apiBaseUrl}/api/v1/courses/subscriptions/gallery`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "x-csrf-token": getCsrfToken(),
        },
        body: JSON.stringify({ user_id: Number(user.id), days }),
      });

      const json = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !json.ok) {
        toast.error(json?.message ?? "Gagal memberikan Gallery Pass.");
        return;
      }

      toast.success(json.message ?? `Gallery Pass (+${days} hari) aktif!`);
      onClose();
    } catch (error) {
      console.error(error);
      toast.error("Terjadi error saat memberikan Gallery Pass.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRevokeGalleryPass = async () => {
    if (!user || submitting) return;

    setSubmitting(true);
    try {
      const res = await fetch(
        `${apiBaseUrl}/api/v1/courses/subscriptions/gallery/${user.id}`,
        {
          method: "DELETE",
          credentials: "include",
          headers: {
            "x-csrf-token": getCsrfToken(),
          },
        }
      );

      const json = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !json.ok) {
        toast.error(json?.message ?? "Gagal mencabut Gallery Pass.");
        return;
      }

      toast.success(json.message ?? "Gallery Pass berhasil dicabut.");
      onClose();
    } catch (error) {
      console.error(error);
      toast.error("Terjadi error saat mencabut Gallery Pass.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!open || !user) return null;

  return (
    <div
      className="dashboard-shell fixed inset-0 z-50 flex items-center justify-center px-3 py-4"
      role="dialog"
      aria-modal="true"
    >
      <button
        type="button"
        aria-label="Close modal"
        className="absolute inset-0 bg-black/70 backdrop-blur-xs"
        onClick={() => !submitting && onClose()}
      />

      <div className="relative max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-3xl border border-white/15 bg-[#16161D] text-[#F5F5F5] shadow-[0_24px_70px_rgba(0,0,0,0.75)]">
        <div className="flex items-start justify-between border-b border-white/10 p-5">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#D7FF00]">
              KELOLA AKSES MEMBER
            </p>
            <h3 className="mt-1 text-lg font-extrabold text-[#F5F5F5]">
              Course &amp; Gallery Pass
            </h3>
            <p className="mt-1 text-xs text-[#A1A1AA]">
              Member: <span className="font-bold text-[#F5F5F5]">{user.name}</span>{" "}
              ({user.email})
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-full border border-white/15 px-3 py-1 text-xs font-bold text-[#D4D4D8] hover:border-[#D7FF00] hover:text-[#D7FF00]"
          >
            Tutup
          </button>
        </div>

        {/* Section 1: Course Access (Grant / Revoke) */}
        <form onSubmit={handleGrantCourse} className="space-y-4 border-b border-white/10 p-5">
          <label className="grid gap-1.5">
            <span className="text-xs font-bold text-[#D4D4D8]">
              1. Akses Kelas Video (Selamanya + Galeri Prompt)
            </span>
            {loadingCourses ? (
              <p className="text-xs text-[#A1A1AA]">Memuat daftar course...</p>
            ) : courses.length === 0 ? (
              <p className="text-xs text-[#A1A1AA]">Belum ada course.</p>
            ) : (
              <select
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(Number(e.target.value))}
                className="w-full rounded-xl border border-white/12 bg-[#0E0E13] px-3.5 py-2.5 text-sm text-[#F5F5F5] outline-none focus:border-[#D7FF00]"
              >
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.title} {course.is_published ? "" : "(Draft)"}
                  </option>
                ))}
              </select>
            )}
          </label>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              disabled={submitting || !selectedCourseId}
              className="dashboard-primary-action flex-1 disabled:opacity-50"
            >
              <KeyRound size={14} />
              Beri Akses
            </button>
            <button
              type="button"
              disabled={submitting || !selectedCourseId}
              onClick={() => void handleRevokeCourse()}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-red-500/40 bg-red-500/15 px-4 py-3 text-xs font-extrabold text-red-300 transition hover:bg-red-500/25 disabled:opacity-50"
            >
              <ShieldOff size={14} />
              Cabut Akses
            </button>
          </div>
        </form>

        {/* Section 2: Gallery Pass Subscription (Grant / Revoke) */}
        <div className="space-y-4 p-5">
          <label className="grid gap-1.5">
            <span className="text-xs font-bold text-[#D4D4D8]">
              2. Gallery Pass (Khusus Prompt Gallery Berjangka)
            </span>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                max={3650}
                value={galleryDays}
                onChange={(e) => setGalleryDays(e.target.value)}
                className="w-28 rounded-xl border border-white/12 bg-[#0E0E13] px-3.5 py-2.5 text-sm font-bold text-[#F5F5F5] outline-none focus:border-[#D7FF00]"
              />
              <span className="text-xs text-[#A1A1AA]">hari (ditambahkan dari sisa aktif)</span>
            </div>
          </label>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleGrantGalleryPass()}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#9B5CFF]/50 bg-[#9B5CFF]/20 px-4 py-3 text-xs font-extrabold text-[#E7D9FF] transition hover:bg-[#9B5CFF]/35 disabled:opacity-50"
            >
              <Sparkles size={14} className="text-[#D7FF00]" />
              Beri Gallery Pass
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleRevokeGalleryPass()}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-red-500/40 bg-red-500/15 px-4 py-3 text-xs font-extrabold text-red-300 transition hover:bg-red-500/25 disabled:opacity-50"
            >
              <ShieldOff size={14} />
              Cabut Pass
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
