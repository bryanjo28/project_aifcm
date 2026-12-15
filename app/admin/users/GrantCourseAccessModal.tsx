"use client";

import { useEffect, useState } from "react";
import { KeyRound } from "lucide-react";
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
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;

    const loadCourses = async () => {
      setLoadingCourses(true);
      try {
        const apiBaseUrl =
          process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
          "http://localhost:4000";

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
        if (list.length > 0) {
          setSelectedCourseId(list[0].id);
        } else {
          setSelectedCourseId("");
        }
      } catch (error) {
        console.error(error);
        toast.error("Gagal memuat daftar course.");
        setCourses([]);
      } finally {
        setLoadingCourses(false);
      }
    };

    void loadCourses();
  }, [open]);

  const handleGrant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedCourseId || submitting) return;

    setSubmitting(true);
    try {
      const apiBaseUrl =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
        "http://localhost:4000";

      const res = await fetch(
        `${apiBaseUrl}/api/v1/courses/${selectedCourseId}/access`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            "x-csrf-token": getCsrfToken(),
          },
          body: JSON.stringify({
            user_id: Number(user.id),
          }),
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
        className="absolute inset-0 bg-[#111111]/55 backdrop-blur-[2px]"
        onClick={() => !submitting && onClose()}
      />

      <div className="relative max-h-[calc(100dvh-2rem)] w-full overflow-y-auto max-w-md rounded-3xl border-2 border-[#111111] bg-white text-[#111111] shadow-[6px_6px_0px_#111111]">
        <div className="flex items-start justify-between border-b border-[#111111]/12 p-5">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#FF5C28]">
              COURSE ACCESS
            </p>
            <h3 className="mt-1 text-lg font-extrabold text-[#111111]">
              Beri Akses Course
            </h3>
            <p className="mt-1 text-xs text-[#6B6B63]">
              Member: <span className="font-bold text-[#111111]">{user.name}</span>{" "}
              ({user.email})
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-full border border-[#111111]/15 px-3 py-1 text-xs font-bold text-[#111111] hover:border-[#111111]"
          >
            Close
          </button>
        </div>

        <form onSubmit={handleGrant} className="space-y-4 p-5">
          <label className="grid gap-1.5">
            <span className="text-xs font-bold text-[#52524C]">
              Pilih Course yang Dibuka
            </span>
            {loadingCourses ? (
              <p className="text-xs text-[#6B6B63]">Memuat daftar course...</p>
            ) : courses.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#111111]/20 bg-[#F7F6F2] p-3 text-xs text-[#6B6B63]">
                Belum ada course tersedia. Hubungkan produk ke course dulu di tab Products.
              </p>
            ) : (
              <select
                value={selectedCourseId}
                onChange={(e) =>
                  setSelectedCourseId(e.target.value ? Number(e.target.value) : "")
                }
                className="w-full rounded-xl border border-[#111111]/20 bg-[#F7F6F2] px-3.5 py-2.5 text-sm font-semibold text-[#111111] outline-none focus:border-[#111111] focus:bg-white"
              >
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    #{course.id} — {course.title}
                    {course.is_published ? "" : " (Draft)"}
                  </option>
                ))}
              </select>
            )}
          </label>

          <p className="rounded-xl bg-[#F7F6F2] p-3 text-xs text-[#52524C]">
            Begitu diberikan, member langsung bisa membuka seluruh video, PDF, file skill, dan prompt yang terkait dengan course ini di halaman <span className="font-bold text-[#111111]">/user</span>.
          </p>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-full border border-[#111111]/20 px-4 py-2 text-xs font-bold text-[#111111] hover:border-[#111111]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || !selectedCourseId}
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#111111] bg-[#FF5C28] px-5 py-2 text-xs font-extrabold text-white shadow-[3px_3px_0px_#111111] transition hover:bg-[#E24A19] disabled:opacity-50"
            >
              <KeyRound size={14} />
              {submitting ? "Memproses..." : "Beri Akses Sekarang"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
