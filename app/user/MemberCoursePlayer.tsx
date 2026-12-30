"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Box,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Copy,
  CreditCard,
  Download,
  ExternalLink,
  FileText,
  FolderArchive,
  Lock,
  Play,
  RefreshCw,
  Smartphone,
  Sparkles,
  Trophy,
  Unlock,
  Video,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { getCsrfToken } from "@/lib/csrf";

type PublicProductItem = {
  id: number;
  title: string;
  slug: string;
  short_description: string | null;
  thumbnail_url: string | null;
  access_scope?: "course" | "gallery_pass" | "bundle";
  duration_days?: number | null;
  course_id: number | null;
  price: number;
  currency: string;
};

type UserOrderItem = {
  id: number;
  order_code: string;
  product_id: number;
  product_title?: string;
  amount: number;
  currency?: string;
  payment_method?: string;
  status: "pending" | "paid" | "failed" | "expired" | "cancelled";
  payment_url: string | null;
  paid_at?: string | null;
  created_at: string;
};

type PublicCourseItem = {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  level: string;
  thumbnail_url: string | null;
  is_published: boolean;
};

type PublicLesson = {
  id: number;
  title: string;
  description: string | null;
  content_type: "video" | "pdf" | "text" | "file";
  content_url: string;
  duration_seconds: number | null;
  position: number;
  is_preview: boolean;
};

type PublicModule = {
  id: number;
  course_id: number;
  title: string;
  position: number;
  lessons: PublicLesson[];
};

type PublicCourseDetail = PublicCourseItem & {
  modules: PublicModule[];
  access: {
    has_full_access: boolean;
  };
};

export default function MemberCoursePlayer({
  view = "courses",
  onBrowseCatalog,
  onBrowseGallery,
}: {
  view?: "courses" | "catalog" | "orders";
  onBrowseCatalog?: () => void;
  onBrowseGallery?: () => void;
}) {
  const [courses, setCourses] = useState<PublicCourseItem[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [catalogError, setCatalogError] = useState(false);
  const [catalogProducts, setCatalogProducts] = useState<PublicProductItem[]>([]);
  const [myOrders, setMyOrders] = useState<UserOrderItem[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<UserOrderItem | null>(null);
  const [gallerySub, setGallerySub] = useState<{
    active: boolean;
    expires_at: string | null;
    days_left: number;
  } | null>(null);
  const [checkingOutId, setCheckingOutId] = useState<number | null>(null);
  const [confirmProduct, setConfirmProduct] = useState<PublicProductItem | null>(null);
  const [syncingOrderCode, setSyncingOrderCode] = useState<string | null>(null);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [courseDetail, setCourseDetail] = useState<PublicCourseDetail | null>(
    null
  );
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [activeLessonId, setActiveLessonId] = useState<number | null>(null);
  const [isPortraitVideo, setIsPortraitVideo] = useState(false);
  const [progressSummary, setProgressSummary] = useState<
    Record<
      number,
      { completed_count: number; total_lessons: number; last_lesson_id: number | null }
    >
  >({});
  const [completedLessonIds, setCompletedLessonIds] = useState<number[]>([]);
  const [togglingProgress, setTogglingProgress] = useState(false);

  useEffect(() => {
    setIsPortraitVideo(false);
  }, [activeLessonId]);

  const loadMemberData = async () => {
    setLoadingCourses(true);
    setCatalogError(false);
    try {
      const apiBaseUrl =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
        "http://localhost:4000";

      const [coursesRes, productsRes, ordersRes, galleryRes, progressRes] = await Promise.allSettled([
        fetch(`${apiBaseUrl}/api/v1/user/my-courses`, {
          credentials: "include",
          cache: "no-store",
        }),
        fetch(`${apiBaseUrl}/api/v1/public/products`, {
          cache: "no-store",
        }),
        fetch(`${apiBaseUrl}/api/v1/orders/my`, {
          credentials: "include",
          cache: "no-store",
        }),
        fetch(`${apiBaseUrl}/api/v1/public/gallery?page=1&limit=1`, {
          credentials: "include",
          cache: "no-store",
        }),
        fetch(`${apiBaseUrl}/api/v1/user/progress`, {
          credentials: "include",
          cache: "no-store",
        }),
      ]);

      if (coursesRes.status === "fulfilled" && coursesRes.value.ok) {
        const json = (await coursesRes.value.json()) as {
          ok: boolean;
          data?: PublicCourseItem[] | { items?: PublicCourseItem[] };
        };
        const list = Array.isArray(json.data)
          ? json.data
          : (json.data?.items ?? []);
        setCourses(list);
      }

      if (productsRes.status === "fulfilled" && productsRes.value.ok) {
        const json = (await productsRes.value.json()) as {
          ok: boolean;
          data?: PublicProductItem[];
        };
        setCatalogProducts(
          (json.data ?? []).filter(
            (product) =>
              product.course_id !== null ||
              product.access_scope === "gallery_pass"
          )
        );
      } else {
        setCatalogProducts([]);
        setCatalogError(true);
      }

      if (ordersRes.status === "fulfilled" && ordersRes.value.ok) {
        const json = (await ordersRes.value.json()) as {
          ok: boolean;
          data?: UserOrderItem[];
        };
        setMyOrders(json.data ?? []);
      }

      if (galleryRes.status === "fulfilled" && galleryRes.value.ok) {
        const json = (await galleryRes.value.json()) as {
          ok: boolean;
          subscription?: {
            active: boolean;
            expires_at: string | null;
            days_left: number;
          };
        };
        setGallerySub(json.subscription ?? null);
      }

      if (progressRes.status === "fulfilled" && progressRes.value.ok) {
        const json = (await progressRes.value.json()) as {
          ok: boolean;
          data?: Record<
            number,
            { completed_count: number; total_lessons: number; last_lesson_id: number | null }
          >;
        };
        if (json.ok && json.data) {
          setProgressSummary(json.data);
        }
      }
    } catch (error) {
      console.error(error);
      setCatalogError(true);
      toast.error("Gagal memuat daftar kelas.");
    } finally {
      setLoadingCourses(false);
    }
  };

  useEffect(() => {
    void loadMemberData();
  }, []);

  const handleCheckout = async (product: PublicProductItem) => {
    setCheckingOutId(product.id);
    try {
      const apiBaseUrl =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
        "http://localhost:4000";

      const res = await fetch(`${apiBaseUrl}/api/v1/orders/checkout`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "x-csrf-token": getCsrfToken(),
        },
        body: JSON.stringify({
          product_id: product.id,
          payment_method_type_code: "QRIS",
        }),
      });

      const json = (await res.json()) as {
        ok: boolean;
        message?: string;
        data?: { payment_url?: string | null };
      };

      if (!res.ok || !json.ok) {
        toast.error(json?.message ?? "Gagal membuat transaksi pembayaran.");
        return;
      }

      toast.success("Transaksi dibuat! Mengarahkan ke halaman pembayaran QRIS...");
      await loadMemberData();

      if (json.data?.payment_url) {
        window.location.assign(json.data.payment_url);
      }
    } catch (error) {
      console.error(error);
      toast.error("Terjadi error saat checkout.");
    } finally {
      setCheckingOutId(null);
    }
  };

  const activeOrder = selectedOrder
    ? myOrders.find((o) => o.id === selectedOrder.id) ?? selectedOrder
    : null;

  useEffect(() => {
    if (!selectedOrder) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedOrder(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedOrder]);

  const handleSyncOrder = async (orderCode: string) => {
    setSyncingOrderCode(orderCode);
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
        toast.error(json?.message ?? "Gagal cek status pembayaran.");
        return;
      }

      const nextStatus = json.data?.status ?? "pending";
      if (nextStatus === "paid") {
        toast.success("Pembayaran lunas! Akses kelas kamu sudah terbuka.");
      } else {
        toast.info(`Status order ${orderCode}: ${nextStatus}`);
      }
      await loadMemberData();
    } catch (error) {
      console.error(error);
      toast.error("Terjadi error saat cek status.");
    } finally {
      setSyncingOrderCode(null);
    }
  };

  useEffect(() => {
    if (!selectedSlug) {
      setCourseDetail(null);
      setActiveLessonId(null);
      return;
    }

    const loadDetail = async () => {
      setLoadingDetail(true);
      try {
        const apiBaseUrl =
          process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
          "http://localhost:4000";

        const res = await fetch(
          `${apiBaseUrl}/api/v1/public/courses/${encodeURIComponent(selectedSlug)}`,
          {
            credentials: "include",
            cache: "no-store",
          }
        );

        const json = (await res.json()) as {
          ok: boolean;
          data?: PublicCourseDetail;
          message?: string;
        };

        if (!res.ok || !json.ok || !json.data) {
          toast.error(json?.message ?? "Gagal membuka detail kelas.");
          return;
        }

        setCourseDetail(json.data);
        const allLessons = json.data.modules.flatMap((m) => m.lessons);
        let initialLessonId = allLessons.at(0)?.id ?? null;

        try {
          const progRes = await fetch(
            `${apiBaseUrl}/api/v1/user/courses/${json.data.id}/progress`,
            {
              credentials: "include",
              cache: "no-store",
            }
          );
          if (progRes.ok) {
            const progJson = (await progRes.json()) as {
              ok?: boolean;
              data?: { completed_lesson_ids?: number[]; last_lesson_id?: number | null };
            };
            const completedIds = progJson.data?.completed_lesson_ids ?? [];
            setCompletedLessonIds(completedIds);
            const lastId = progJson.data?.last_lesson_id ?? null;
            if (lastId && allLessons.some((l) => l.id === lastId)) {
              initialLessonId = lastId;
            }
          } else {
            setCompletedLessonIds([]);
          }
        } catch {
          setCompletedLessonIds([]);
        }

        setActiveLessonId(initialLessonId);
      } catch (error) {
        console.error(error);
        toast.error("Terjadi error saat memuat kelas.");
      } finally {
        setLoadingDetail(false);
      }
    };

    void loadDetail();
  }, [selectedSlug]);

  const flatLessons = useMemo(() => {
    if (!courseDetail) return [];
    return courseDetail.modules.flatMap((mod) =>
      mod.lessons.map((lesson) => ({ moduleTitle: mod.title, lesson }))
    );
  }, [courseDetail]);

  const completedSet = useMemo(() => new Set(completedLessonIds), [completedLessonIds]);
  const completedCountInCourse = useMemo(
    () => flatLessons.filter((item) => completedSet.has(item.lesson.id)).length,
    [flatLessons, completedSet]
  );
  const courseProgressPct =
    flatLessons.length > 0
      ? Math.round((completedCountInCourse / flatLessons.length) * 100)
      : 0;

  const syncLessonProgress = async (
    courseId: number,
    lessonId: number,
    completed?: boolean
  ) => {
    try {
      const apiBaseUrl =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
        "http://localhost:4000";

      const res = await fetch(
        `${apiBaseUrl}/api/v1/user/courses/${courseId}/lessons/${lessonId}/progress`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            "x-csrf-token": getCsrfToken(),
          },
          body: JSON.stringify(typeof completed === "boolean" ? { completed } : {}),
        }
      );

      if (!res.ok) return null;
      const json = (await res.json()) as {
        ok?: boolean;
        data?: { completed_lesson_ids?: number[]; last_lesson_id?: number | null };
      };
      if (json.ok && json.data) {
        const nextIds = json.data.completed_lesson_ids ?? [];
        setCompletedLessonIds(nextIds);
        setProgressSummary((prev) => ({
          ...prev,
          [courseId]: {
            completed_count: nextIds.length,
            total_lessons: flatLessons.length || prev[courseId]?.total_lessons || 0,
            last_lesson_id: json.data?.last_lesson_id ?? lessonId,
          },
        }));
        return nextIds;
      }
      return null;
    } catch {
      return null;
    }
  };

  // Record last viewed lesson whenever user switches lesson inside a course
  useEffect(() => {
    if (!courseDetail || !activeLessonId) return;
    void syncLessonProgress(courseDetail.id, activeLessonId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseDetail?.id, activeLessonId]);

  const handleToggleLessonComplete = async () => {
    if (!courseDetail || !activeLessonId || togglingProgress) return;
    const nextCompleted = !completedSet.has(activeLessonId);
    setTogglingProgress(true);
    try {
      const result = await syncLessonProgress(
        courseDetail.id,
        activeLessonId,
        nextCompleted
      );
      if (result) {
        toast.success(
          nextCompleted
            ? "Materi ditandai selesai!"
            : "Tanda selesai dibatalkan."
        );
      }
    } finally {
      setTogglingProgress(false);
    }
  };

  const activeLessonIndex = useMemo(
    () => flatLessons.findIndex((item) => item.lesson.id === activeLessonId),
    [flatLessons, activeLessonId]
  );

  const activeLesson =
    activeLessonIndex >= 0 ? flatLessons[activeLessonIndex] : null;
  const prevLesson =
    activeLessonIndex > 0 ? flatLessons[activeLessonIndex - 1] : null;
  const nextLesson =
    activeLessonIndex >= 0 && activeLessonIndex < flatLessons.length - 1
      ? flatLessons[activeLessonIndex + 1]
      : null;

  if (selectedSlug) {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSelectedSlug(null)}
            className="inline-flex items-center gap-2 rounded-full border border-[#111111]/15 bg-white px-4 py-2 text-xs font-bold text-[#111111] transition hover:border-[#111111] hover:bg-[#111111] hover:text-white"
          >
            <ArrowLeft size={14} />
            Semua Kelas
          </button>

          {courseDetail ? (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
                courseDetail.access.has_full_access
                  ? "border-[#BBF7D0] bg-[#ECFDF3] text-[#15803D]"
                  : "border-[#FDE047] bg-[#FEF9C3] text-[#A16207]"
              }`}
            >
              {courseDetail.access.has_full_access ? (
                <>
                  <Unlock size={13} />
                  Akses Penuh Aktif
                </>
              ) : (
                <>
                  <Lock size={13} />
                  Mode Preview (Belum Punya Akses)
                </>
              )}
            </span>
          ) : null}
        </div>

        {loadingDetail || !courseDetail ? (
          <div className="rounded-2xl border border-[#111111]/15 bg-white p-10 text-center text-sm text-[#6B6B63]">
            Memuat materi kelas...
          </div>
        ) : (
          <div className="space-y-4">
            {flatLessons.length > 0 && courseProgressPct === 100 ? (
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#D7FF00]/50 bg-gradient-to-r from-[#192418] via-[#141A16] to-[#14141A] px-5 py-4 text-white shadow-[0_12px_34px_rgba(215,255,0,0.08)]">
                <div className="flex items-center gap-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#D7FF00] text-[#101010] shadow-[0_0_20px_rgba(215,255,0,0.35)]">
                    <Trophy size={20} />
                  </span>
                  <div>
                    <p className="text-sm font-extrabold text-[#D7FF00]">
                      Selamat! 100% Materi Kelas Selesai 🎉
                    </p>
                    <p className="mt-0.5 text-xs text-white/75">
                      Kamu sudah menuntaskan semua {flatLessons.length} materi di kelas ini. Lanjut eksplorasi Galeri Prompt atau tonton ulang kapan saja.
                    </p>
                  </div>
                </div>
                {onBrowseGallery ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSlug(null);
                      onBrowseGallery();
                    }}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#D7FF00] px-4 py-2 text-xs font-extrabold text-[#101010] transition hover:brightness-110"
                  >
                    <Sparkles size={13} />
                    Buka Galeri Prompt
                  </button>
                ) : null}
              </div>
            ) : null}

          <div className="course-player-grid grid gap-4">
            {/* Player / Content Viewer */}
            <div className="min-w-0 space-y-4">
              {!courseDetail.access.has_full_access ? (
                <div className="rounded-2xl border-2 border-[#111111] bg-[#FFF0EB] p-4 text-sm text-[#111111]">
                  <p className="font-extrabold text-[#FF5C28]">
                    Kamu sedang di Mode Preview
                  </p>
                  <p className="mt-1 text-xs text-[#52524C]">
                    Hanya lesson bertanda Preview yang terbuka. Hubungi admin untuk membuka akses penuh ke seluruh video, PDF, dan file skill kelas ini.
                  </p>
                </div>
              ) : null}

              {!activeLesson ? (
                <div className="course-empty-state">
                  <Lock size={28} className="mx-auto text-[#85857D]" />
                  <p className="mt-3 text-base font-extrabold text-[#111111]">
                    Belum ada lesson yang bisa dibuka.
                  </p>
                  <p className="mt-1 text-xs text-[#6B6B63]">
                    {courseDetail.access.has_full_access
                      ? "Admin belum menambahkan materi di kelas ini."
                      : "Minta admin memberikan akses kelas ini agar seluruh materi terbuka."}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Standalone Media Player (separated from lesson info card) */}
                  {activeLesson.lesson.content_type === "video" ? (
                    <div
                      className={
                        isPortraitVideo
                          ? "mx-auto aspect-[9/16] max-h-[72dvh] w-full max-w-[360px] overflow-hidden rounded-2xl bg-[#111111] shadow-[0_14px_34px_rgba(19,32,46,0.18)] sm:max-h-[580px] sm:max-w-[340px]"
                          : "aspect-video w-full overflow-hidden rounded-2xl bg-[#111111] shadow-[0_12px_30px_rgba(19,32,46,0.12)]"
                      }
                    >
                      <video
                        key={activeLesson.lesson.content_url}
                        src={activeLesson.lesson.content_url}
                        controls
                        controlsList="nodownload"
                        playsInline
                        onLoadedMetadata={(e) => {
                          setIsPortraitVideo(
                            e.currentTarget.videoHeight >
                              e.currentTarget.videoWidth
                          );
                        }}
                        onEnded={() => {
                          if (
                            courseDetail &&
                            activeLesson &&
                            !completedSet.has(activeLesson.lesson.id)
                          ) {
                            void syncLessonProgress(
                              courseDetail.id,
                              activeLesson.lesson.id,
                              true
                            ).then((res) => {
                              if (res) toast.success("Video selesai ditonton & ditandai selesai!");
                            });
                          }
                        }}
                        className="h-full w-full object-contain"
                      />
                    </div>
                  ) : activeLesson.lesson.content_type === "pdf" ? (
                    <div className="space-y-3 rounded-2xl border border-[#E4E9E0] bg-[#F7F6F2] p-4 sm:p-5">
                      <div className="flex flex-col gap-3 rounded-2xl border border-[#E4E9E0] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF0EB] text-[#FF5C28]">
                            <FileText size={20} />
                          </span>
                          <div>
                            <p className="text-sm font-extrabold text-[#111111]">
                              Dokumen PDF Materi
                            </p>
                            <p className="text-xs text-[#6B6B63]">
                              Di HP, tap tombol di bawah agar PDF terbuka penuh &amp; lebih nyaman dibaca.
                            </p>
                          </div>
                        </div>
                        <a
                          href={activeLesson.lesson.content_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border-2 border-[#111111] bg-[#FF5C28] px-4 py-2.5 text-xs font-extrabold text-white shadow-[3px_3px_0px_#111111] transition hover:bg-[#E24A19] sm:w-auto sm:py-2"
                        >
                          <ExternalLink size={13} />
                          Buka / Simpan PDF
                        </a>
                      </div>
                      <iframe
                        src={activeLesson.lesson.content_url}
                        title={activeLesson.lesson.title}
                        className="hidden h-[60dvh] min-h-64 w-full rounded-2xl border border-[#E4E9E0] bg-white md:block"
                      />
                    </div>
                  ) : activeLesson.lesson.content_type === "file" ? (
                    <div className="rounded-2xl bg-[#111111] p-4 text-[#F7F6F2] shadow-[0_12px_30px_rgba(19,32,46,0.14)] sm:p-6">
                      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                        <div className="flex items-center gap-4">
                          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#FF5C28] text-white">
                            <FolderArchive size={26} />
                          </span>
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#FF5C28]">
                              SKILL &amp; TEMPLATE FILE
                            </p>
                            <h3 className="mt-1 text-xl font-extrabold">
                              {activeLesson.lesson.title}
                            </h3>
                            <p className="mt-1 text-xs text-white/70">
                              Siap di-download langsung ke perangkat kamu.
                            </p>
                          </div>
                        </div>

                        <a
                          href={activeLesson.lesson.content_url}
                          download
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-white bg-[#FF5C28] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-[#E24A19] sm:w-auto"
                        >
                          <Download size={16} />
                          Download File
                        </a>
                      </div>
                    </div>
                  ) : null}

                  {/* Separate Lesson Info & Navigation Card */}
                  <div className="rounded-2xl border border-[#E4E9E0] bg-white p-4 shadow-[0_4px_18px_rgba(25,36,31,0.04)] sm:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#FF5C28]">
                          {activeLesson.moduleTitle}
                        </p>
                        <h2 className="mt-1 text-2xl font-extrabold text-[#111111]">
                          {activeLesson.lesson.title}
                        </h2>
                      </div>
                      <button
                        type="button"
                        disabled={togglingProgress}
                        onClick={() => void handleToggleLessonComplete()}
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-extrabold transition disabled:opacity-60 ${
                          completedSet.has(activeLesson.lesson.id)
                            ? "border-[#22C55E]/50 bg-[#ECFDF3] text-[#15803D] hover:bg-[#DCFCE7]"
                            : "border-[#111111]/15 bg-[#F6F7F5] text-[#19241F] hover:border-[#111111]"
                        }`}
                      >
                        {completedSet.has(activeLesson.lesson.id) ? (
                          <>
                            <CheckCircle2 size={14} />
                            Selesai
                          </>
                        ) : (
                          <>
                            <Circle size={14} />
                            Tandai Selesai
                          </>
                        )}
                      </button>
                    </div>
                    {activeLesson.lesson.description ? (
                      <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#52524C]">
                        {activeLesson.lesson.description}
                      </p>
                    ) : null}

                    {flatLessons.length > 1 ? (
                      <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#E4E9E0] pt-4">
                        <button
                          type="button"
                          disabled={!prevLesson}
                          onClick={() => {
                            if (prevLesson) {
                              setActiveLessonId(prevLesson.lesson.id);
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }
                          }}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E4E9E0] bg-[#F6F7F5] px-3.5 py-2 text-xs font-bold text-[#19241F] transition hover:border-[#BFCDB5] hover:bg-[#EEF4EB] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <ChevronLeft size={14} />
                          <span>Sebelumnya</span>
                        </button>

                        <span className="text-[11px] font-bold text-[#727874]">
                          {activeLessonIndex + 1} / {flatLessons.length}
                        </span>

                        <button
                          type="button"
                          disabled={!nextLesson}
                          onClick={() => {
                            if (nextLesson) {
                              setActiveLessonId(nextLesson.lesson.id);
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }
                          }}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#19241F] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#FF6935] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <span>Selanjutnya</span>
                          <ChevronRight size={14} />
                        </button>
                      </div>
                    ) : null}
                  </div>
                </div>
              )}
            </div>

            {/* Curriculum Sidebar */}
            <aside className="min-w-0 self-start rounded-2xl border border-[#E4E9E0] bg-white p-4 shadow-[0_4px_18px_rgba(25,36,31,0.04)]">
              <div className="border-b border-[#E4E9E0] pb-3">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#7B8779]">
                  Kurikulum Kelas
                </p>
                <h3 className="mt-1 text-base font-extrabold text-[#19241F]">
                  {courseDetail.title}
                </h3>
                {flatLessons.length > 0 ? (
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="text-[#52524C]">
                        {completedCountInCourse}/{flatLessons.length} materi selesai
                      </span>
                      <span className="text-[#15803D]">{courseProgressPct}%</span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#E4E9E0]">
                      <div
                        className="h-full rounded-full bg-[#22C55E] transition-all duration-300"
                        style={{ width: `${courseProgressPct}%` }}
                      />
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="mt-4 space-y-3">
                {courseDetail.modules.map((mod) => (
                  <details key={mod.id} open className="group rounded-xl border border-[#E4E9E0] bg-[#F6F7F5] p-2">
                    <summary className="cursor-pointer px-2 py-2.5 text-xs font-extrabold text-[#263D2E]">
                      {mod.title} <span className="font-medium text-[#727874]">({mod.lessons.length} materi)</span>
                    </summary>
                    {mod.lessons.length === 0 ? (
                      <p className="rounded-xl px-3 py-2 text-xs text-[#7B8779]">
                        {courseDetail.access.has_full_access
                          ? "Belum ada lesson."
                          : "Terkunci — butuh akses kelas."}
                      </p>
                    ) : (
                      <div className="space-y-1.5 pt-1">
                        {mod.lessons.map((lesson) => {
                          const isActive = lesson.id === activeLessonId;
                          const isDone = completedSet.has(lesson.id);
                          return (
                            <button
                              key={lesson.id}
                              type="button"
                              onClick={() => setActiveLessonId(lesson.id)}
                              className={`flex w-full items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left transition ${
                                isActive
                                  ? "border-[#FF6935]/40 bg-[#FFF3EE] text-[#19241F] shadow-[0_2px_8px_rgba(255,105,53,0.1)]"
                                  : "border-transparent bg-white text-[#19241F] hover:border-[#D3DEC9] hover:bg-[#EEF4EB]/60"
                              }`}
                            >
                              <span
                                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                                  isDone
                                    ? "bg-[#15803D] text-white"
                                    : isActive
                                      ? "bg-[#FF6935] text-white"
                                      : "bg-[#F2F5F0] text-[#4C5C52]"
                                }`}
                              >
                                {isDone ? (
                                  <CheckCircle2 size={14} />
                                ) : lesson.content_type === "video" ? (
                                  <Video size={13} />
                                ) : lesson.content_type === "file" ? (
                                  <FolderArchive size={13} />
                                ) : (
                                  <FileText size={13} />
                                )}
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-bold [overflow-wrap:anywhere]">
                                  {lesson.title}
                                </p>
                                <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#727874]">
                                  {lesson.content_type === "file"
                                    ? "Skill / Template"
                                    : lesson.content_type}
                                  {lesson.is_preview ? " • Preview" : ""}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </details>
                ))}
              </div>
            </aside>
          </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {view === "catalog" && loadingCourses ? (
        <p role="status" className="text-sm text-[#6B6B63]">Memuat katalog kelas...</p>
      ) : null}
      {view !== "courses" ? null : loadingCourses ? (
        <p className="text-sm font-medium text-[#6B6B63]">
          Memuat daftar kelas...
        </p>
      ) : courses.length === 0 ? (
        <div className="space-y-5">
          <div className="course-empty-state">
            <div className="course-empty-art">
              <BookOpen size={28} aria-hidden="true" />
            </div>
            <p className="mt-4 text-xl font-extrabold tracking-tight text-[#19241F]">
              Skill baru dimulai dari sini.
            </p>
            <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[#6E7872]">
              Pilih kelas pertamamu dan mulai berkarya. Semua video, PDF, dan file skill yang kamu miliki akan tersimpan rapi di sini.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {catalogProducts.some((product) => !courses.some((owned) => owned.id === product.course_id)) ? (
                <a
                  href="#katalog-kelas"
                  onClick={onBrowseCatalog ? (event) => { event.preventDefault(); onBrowseCatalog(); } : undefined}
                  className="dashboard-primary-action"
                >
                  Jelajahi Kelas <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              ) : null}
              {onBrowseGallery ? (
                <button
                  type="button"
                  onClick={onBrowseGallery}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#DCE4D7] bg-white px-4 py-3 text-xs font-bold text-[#19241F] transition hover:border-[#BFCDB5] hover:bg-[#EEF4EB]"
                >
                  <Sparkles size={15} className="text-[#FF6935]" />
                  Intip Galeri Prompt Gratis
                </button>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Pilih Paket Kelas",
                desc: "Lihat kurikulum & pilih kelas Motion 3D yang paling pas di menu Kelas & Paket.",
              },
              {
                step: "02",
                title: "Bayar Instan via QRIS",
                desc: "Scan QRIS sekali bayar untuk akses selamanya — verifikasi otomatis.",
              },
              {
                step: "03",
                title: "Mulai Praktik & Download",
                desc: "Tonton video HD, unduh file skill .zip/.blend, dan salin prompt di Galeri.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-[#E4E9E0] bg-white p-5 shadow-[0_3px_14px_rgba(36,53,34,0.03)]"
              >
                <span className="inline-flex rounded-lg bg-[#EEF4EB] px-2.5 py-1 text-[11px] font-extrabold text-[#4E6B3C]">
                  LANGKAH {item.step}
                </span>
                <h3 className="mt-3 text-sm font-extrabold text-[#19241F]">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#6E7872]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="dashboard-card-grid grid gap-5">
          {courses.map((course) => (
            <article key={course.id} className="catalog-card">
              <div className="catalog-card-cover">
                {course.thumbnail_url ? (
                  <img src={course.thumbnail_url} alt={course.title} loading="lazy" />
                ) : (
                  <div className="flex flex-col items-center justify-center p-4 text-center">
                    <Box size={36} strokeWidth={1.4} aria-hidden="true" />
                    <p className="mt-2 text-sm font-extrabold text-[#263D2E]">{course.title}</p>
                  </div>
                )}
              </div>

              <div className="catalog-card-body">
                {(() => {
                  const prog = progressSummary[course.id];
                  const total = prog?.total_lessons ?? 0;
                  const done = prog?.completed_count ?? 0;
                  const pct = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0;
                  const isCompleted = total > 0 && done >= total;
                  const hasStarted = done > 0 || Boolean(prog?.last_lesson_id);

                  return (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-[#EEF4EB] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#4E6B3C]">
                          {course.level}
                        </span>
                        {isCompleted ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#D7FF00]/50 bg-[#D7FF00]/15 px-2.5 py-0.5 text-[10px] font-extrabold text-[#D7FF00]">
                            <Trophy size={11} /> Selesai 100%
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#15803D]">
                            <Unlock size={11} /> Aktif
                          </span>
                        )}
                      </div>
                      <h3 className="mt-2.5 text-base font-extrabold text-[#19241F]">
                        {course.title}
                      </h3>
                      {course.description ? (
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#6E7872]">
                          {course.description}
                        </p>
                      ) : null}

                      {total > 0 ? (
                        <div className="mt-4">
                          <div className="flex items-center justify-between text-[11px] font-bold">
                            <span className="text-white/65">
                              {done}/{total} materi selesai
                            </span>
                            <span className={isCompleted ? "text-[#4ADE80]" : "text-[#D7FF00]"}>
                              {pct}%
                            </span>
                          </div>
                          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${
                                isCompleted ? "bg-[#22C55E]" : "bg-[#D7FF00]"
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      ) : null}

                      <div className="mt-auto pt-5">
                        <button
                          type="button"
                          onClick={() => setSelectedSlug(course.slug)}
                          className="dashboard-primary-action"
                        >
                          <Play size={14} />
                          {isCompleted
                            ? "Tonton Ulang"
                            : hasStarted
                              ? "Lanjutkan Belajar"
                              : "Mulai Belajar"}
                        </button>
                      </div>
                    </>
                  );
                })()}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Katalog Kelas untuk Checkout Sumopod */}
      {!loadingCourses && view === "catalog" ? (
        <section
          id="katalog-kelas"
          className="scroll-mt-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#263D2E]">Temukan kelas pilihanmu</h2>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E4E9DF] bg-white px-3 py-1.5 text-[10px] font-semibold text-[#7B8779]">
              <CreditCard size={12} aria-hidden="true" /> Pembayaran QRIS
            </span>
          </div>
          <div className="flex items-start gap-2.5 rounded-2xl border border-[#DCE4D7] bg-[#EEF4EB]/70 px-3.5 py-3 text-xs leading-relaxed text-[#263D2E]">
            <Smartphone size={15} className="mt-0.5 shrink-0 text-[#FF6935]" />
            <p>
              <strong className="font-extrabold">Bayar dari HP yang sama?</strong>{" "}
              Screenshot kode QRIS di halaman pembayaran, lalu pilih{" "}
              <span className="font-semibold">Scan dari Galeri</span> di m-banking / e-wallet (BCA, Mandiri, GoPay, DANA, OVO, ShopeePay).
            </p>
          </div>
          {catalogError ? (
            <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm">
              <p>Katalog kelas belum bisa dimuat.</p>
              <button type="button" onClick={() => void loadMemberData()} className="mt-3 font-bold underline">Coba lagi</button>
            </div>
          ) : !catalogProducts.some((product) =>
              product.access_scope === "gallery_pass"
                ? courses.length === 0
                : !courses.some((owned) => owned.id === product.course_id)
            ) ? (
            <p className="rounded-2xl border border-dashed border-[#111111]/20 bg-white p-6 text-sm text-[#6B6B63]">{courses.length ? "Semua kelas & Galeri Prompt yang tersedia sudah kamu miliki." : "Belum ada kelas yang dijual. Silakan cek kembali nanti."}</p>
          ) : null}
          {(() => {
            const availableCourses = catalogProducts.filter(
              (prod) =>
                prod.access_scope !== "gallery_pass" &&
                !courses.some((owned) => owned.id === prod.course_id)
            );
            const hasActiveGalleryPass = Boolean(
              gallerySub?.active && gallerySub.days_left > 0
            );
            const availablePasses =
              courses.length === 0 && !hasActiveGalleryPass
                ? catalogProducts.filter(
                    (prod) => prod.access_scope === "gallery_pass"
                  )
                : [];

            return (
              <div className="space-y-8">
                {/* Section 1: Kelas Video & Skill Pack */}
                {availableCourses.length > 0 ? (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#D7FF00]">
                          01 • Kelas Video &amp; Skill Pack
                        </p>
                        <h3 className="text-base font-extrabold text-white">
                          Akses Materi Lengkap Selamanya
                        </h3>
                      </div>
                      <span className="rounded-full border border-[#D7FF00]/30 bg-[#D7FF00]/10 px-3 py-1 text-[11px] font-bold text-[#D7FF00]">
                        Termasuk Galeri Prompt Gratis
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                      {availableCourses.map((prod) => (
                        <article
                          key={prod.id}
                          className="catalog-card overflow-hidden"
                        >
                          <div className="flex h-48 w-full items-center justify-center overflow-hidden bg-[#0B0B0F] p-3">
                            {prod.thumbnail_url ? (
                              <img
                                src={prod.thumbnail_url}
                                alt={prod.title}
                                loading="lazy"
                                className="h-full w-full object-contain"
                              />
                            ) : (
                              <Box
                                size={48}
                                strokeWidth={1.25}
                                aria-hidden="true"
                              />
                            )}
                          </div>
                          <div className="catalog-card-body">
                            <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.13em] text-[#D7FF00]">
                              Kelas Online • Akses Selamanya
                            </p>
                            <h4 className="text-base font-extrabold text-white">
                              {prod.title}
                            </h4>
                            {prod.short_description ? (
                              <p className="mt-1 line-clamp-2 text-xs text-white/60">
                                {prod.short_description}
                              </p>
                            ) : null}

                            <ul className="mt-3 space-y-1.5 border-t border-white/10 pt-3 text-[11px] text-white/75">
                              <li className="flex items-start gap-2">
                                <span className="font-bold text-[#D7FF00]">✓</span>
                                <span>Video materi step-by-step &amp; panduan PDF</span>
                              </li>
                              <li className="flex items-start gap-2">
                                <span className="font-bold text-[#D7FF00]">✓</span>
                                <span>Bonus akses penuh Galeri Prompt selamanya</span>
                              </li>
                              <li className="flex items-start gap-2">
                                <span className="font-bold text-[#D7FF00]">✓</span>
                                <span>Sekali bayar, akses aktif instan via QRIS</span>
                              </li>
                            </ul>

                            <p className="mt-4 text-2xl font-black text-white">
                              Rp {Number(prod.price).toLocaleString("id-ID")}
                            </p>
                            <div className="mt-auto pt-4">
                              <button
                                type="button"
                                disabled={checkingOutId !== null}
                                onClick={() => setConfirmProduct(prod)}
                                className="dashboard-primary-action disabled:cursor-wait disabled:opacity-60"
                              >
                                <CreditCard size={14} />
                                {checkingOutId === prod.id
                                  ? "Membuat Pembayaran..."
                                  : "Beli Kelas"}
                              </button>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                ) : courses.length === 0 ? (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#D7FF00]">
                          01 • Kelas Video &amp; Skill Pack
                        </p>
                        <h3 className="text-base font-extrabold text-white">
                          Akses Materi Lengkap Selamanya
                        </h3>
                      </div>
                      <span className="rounded-full border border-[#9B5CFF]/40 bg-[#9B5CFF]/15 px-3 py-1 text-[11px] font-bold text-[#E7D9FF]">
                        Coming Soon
                      </span>
                    </div>

                    <div className="rounded-2xl border border-dashed border-white/15 bg-[#14141A] p-6">
                      <p className="text-sm font-extrabold text-white">
                        Kelas Video &amp; Skill Pack Segera Hadir 🚀
                      </p>
                      <p className="mt-1 max-w-xl text-xs leading-relaxed text-white/60">
                        Materi kelas video step-by-step sedang dalam tahap finalisasi. Sambil menunggu, kamu bisa langsung aktifkan{" "}
                        <strong className="text-[#D7FF00]">Gallery Pass</strong> di bawah untuk akses penuh 100+ prompt &amp; gaya AI siap salin!
                      </p>
                    </div>
                  </div>
                ) : null}

                {/* Section 2: Langganan Khusus Galeri Prompt (Gallery Pass) */}
                {courses.length === 0 && hasActiveGalleryPass ? (
                  <div className="border-t border-white/10 pt-6">
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D7FF00]/35 bg-[#D7FF00]/10 px-5 py-4">
                      <div>
                        <p className="text-xs font-extrabold text-[#D7FF00]">
                          ✓ Gallery Pass Aktif • Sisa {gallerySub?.days_left} hari
                          {gallerySub?.expires_at
                            ? ` (s.d. ${new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" }).format(new Date(gallerySub.expires_at))})`
                            : ""}
                        </p>
                        <p className="mt-0.5 text-xs text-white/70">
                          Seluruh koleksi Prompt &amp; Style Library sudah terbuka penuh untuk akunmu.
                        </p>
                      </div>
                      <span className="rounded-full border border-[#D7FF00]/40 bg-[#D7FF00]/15 px-3 py-1 text-[11px] font-bold text-[#D7FF00]">
                        Sudah Aktif
                      </span>
                    </div>
                  </div>
                ) : availablePasses.length > 0 ? (
                  <div className="space-y-3 border-t border-white/10 pt-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#E7D9FF]">
                          02 • Khusus Prompt &amp; Style Library
                        </p>
                        <h3 className="text-base font-extrabold text-white">
                          Langganan Galeri Prompt (Tanpa Kelas Video)
                        </h3>
                      </div>
                      <span className="rounded-full border border-[#9B5CFF]/40 bg-[#9B5CFF]/15 px-3 py-1 text-[11px] font-bold text-[#E7D9FF]">
                        Cocok untuk langsung pakai prompt
                      </span>
                    </div>

                    <div className="grid gap-4">
                      {availablePasses.map((prod) => (
                        <article
                          key={prod.id}
                          className="grid gap-5 rounded-3xl border border-[#9B5CFF]/35 bg-gradient-to-br from-[#181424] via-[#13131A] to-[#111418] p-5 md:grid-cols-[200px_minmax(0,1fr)_220px] md:items-center"
                        >
                          <div className="flex h-40 w-full items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#0B0B0F] p-2.5">
                            {prod.thumbnail_url ? (
                              <img
                                src={prod.thumbnail_url}
                                alt={prod.title}
                                loading="lazy"
                                className="h-full w-full object-contain"
                              />
                            ) : (
                              <Box
                                size={44}
                                strokeWidth={1.25}
                                aria-hidden="true"
                              />
                            )}
                          </div>

                          <div className="min-w-0">
                            <span className="inline-flex rounded-full bg-[#9B5CFF]/20 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#E7D9FF]">
                              Gallery Pass • {prod.duration_days ?? 30} Hari
                            </span>
                            <h4 className="mt-2 text-lg font-extrabold text-white">
                              {prod.title}
                            </h4>
                            {prod.short_description ? (
                              <p className="mt-1 text-xs leading-relaxed text-white/65">
                                {prod.short_description}
                              </p>
                            ) : null}
                            <ul className="mt-3 grid gap-1.5 text-[11px] text-white/80 sm:grid-cols-2">
                              <li className="flex items-start gap-1.5">
                                <span className="font-bold text-[#D7FF00]">✓</span>
                                <span>Buka 100% koleksi prompt siap salin</span>
                              </li>
                              <li className="flex items-start gap-1.5">
                                <span className="font-bold text-[#D7FF00]">✓</span>
                                <span>Update gaya &amp; prompt baru tiap minggu</span>
                              </li>
                              <li className="flex items-start gap-1.5">
                                <span className="font-bold text-[#D7FF00]">✓</span>
                                <span>Aktif {prod.duration_days ?? 30} hari (bisa diperpanjang)</span>
                              </li>
                              <li className="flex items-start gap-1.5">
                                <span className="font-bold text-[#D7FF00]">✓</span>
                                <span>Invoice resmi otomatis masuk email</span>
                              </li>
                            </ul>
                          </div>

                          <div className="flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-4 md:items-end md:border-l md:border-t-0 md:pl-5 md:pt-0">
                            <div className="md:text-right">
                              <p className="text-[11px] font-semibold text-white/50">
                                Biaya Langganan
                              </p>
                              <p className="text-2xl font-black text-white">
                                Rp {Number(prod.price).toLocaleString("id-ID")}
                              </p>
                              <p className="text-[11px] font-semibold text-[#E7D9FF]">
                                / {prod.duration_days ?? 30} hari
                              </p>
                            </div>
                            <button
                              type="button"
                              disabled={checkingOutId !== null}
                              onClick={() => setConfirmProduct(prod)}
                              className="dashboard-primary-action w-full disabled:cursor-wait disabled:opacity-60"
                            >
                              <CreditCard size={14} />
                              {checkingOutId === prod.id
                                ? "Membuat Pembayaran..."
                                : "Aktifkan Gallery Pass"}
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })()}
        </section>
      ) : null}

      {/* Riwayat Transaksi Member (Tab Transaksi) */}
      {!loadingCourses && view === "orders" ? (
        myOrders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-[#141418] p-10 text-center">
            <p className="text-sm font-bold text-white">Belum ada riwayat transaksi</p>
            <p className="mt-1 text-xs text-white/55">
              Transaksi pembelian kelas atau Gallery Pass akan muncul otomatis di sini.
            </p>
          </div>
        ) : (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#14141A] px-4 py-3 text-xs">
            <span className="text-white/70">
              Kendala pembayaran QRIS atau akses belum terbuka?
            </span>
            <a
              href={
                process.env.NEXT_PUBLIC_SUPPORT_URL ||
                "https://wa.me/6285172136908?text=Halo%20Admin%20NO%20FACE%20LAB%2C%20saya%20butuh%20bantuan%20terkait%20transaksi"
              }
              target="_blank"
              rel="noreferrer"
              className="font-extrabold text-[#D7FF00] hover:underline"
            >
              Hubungi Admin &rarr;
            </a>
          </div>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold uppercase tracking-[0.1em] text-[#5C6B61]">
              Riwayat Transaksi Saya
            </h2>
            <button
              type="button"
              onClick={() => void loadMemberData()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E9E0] bg-white px-3 py-1.5 text-xs font-bold text-[#19241F] transition hover:bg-[#EEF4EB]"
            >
              <RefreshCw size={12} />
              Refresh Status
            </button>
          </div>
          <div className="space-y-2.5">
            {myOrders.map((order) => (
              <div
                key={order.id}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedOrder(order)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedOrder(order);
                  }
                }}
                className="flex cursor-pointer flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E4E9E0] bg-white px-4 py-3.5 text-xs shadow-[0_2px_10px_rgba(25,36,31,0.03)] transition hover:border-[#D7FF00]/55"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-[#19241F]">
                    {order.product_title ?? "Produk"}{" "}
                    <span className="font-mono font-normal text-[#7B8779]">
                      ({order.order_code})
                    </span>
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-[#6E7872]">
                    <span>Rp {Number(order.amount).toLocaleString("id-ID")}</span>
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold capitalize ${
                        order.status === "paid"
                          ? "bg-[#ECFDF3] text-[#15803D]"
                          : order.status === "pending"
                            ? "bg-[#FEF9C3] text-[#A16207]"
                            : "bg-[#FEF2F2] text-[#B91C1C]"
                      }`}
                    >
                      {order.status}
                    </span>
                    <span className="text-[10px] text-[#7B8779]">
                      • {new Date(order.created_at).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" })}
                    </span>
                  </p>
                </div>

                <div className="flex w-full flex-wrap items-center justify-end gap-2 sm:w-auto">
                  {order.status === "pending" && order.payment_url ? (
                    <a
                      href={order.payment_url}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="rounded-xl bg-[#FF6935] px-3.5 py-2 font-bold text-white shadow-[0_4px_12px_rgba(255,105,53,0.22)] transition hover:bg-[#EB5726]"
                    >
                      Lanjutkan Bayar
                    </a>
                  ) : null}
                  <span className="inline-flex items-center gap-1 rounded-xl border border-white/12 bg-white/[0.04] px-2.5 py-1.5 text-[11px] font-bold text-white/75">
                    Detail
                    <ChevronRight size={13} />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
        )
      ) : null}

      {/* Modal Detail Transaksi / Struk Pembayaran */}
      {activeOrder && typeof document !== "undefined"
        ? createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`Detail transaksi ${activeOrder.order_code}`}
              className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4"
            >
              <div className="w-full max-w-md overflow-hidden rounded-3xl border border-white/15 bg-[#14141A] text-white shadow-2xl">
                <div className="flex items-start justify-between gap-3 border-b border-white/10 px-5 py-4">
                  <div className="min-w-0">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.12em] ${
                        activeOrder.status === "paid"
                          ? "bg-[#4ADE80]/15 text-[#4ADE80]"
                          : activeOrder.status === "pending"
                            ? "bg-[#D7FF00]/15 text-[#D7FF00]"
                            : "bg-red-500/15 text-red-300"
                      }`}
                    >
                      {activeOrder.status === "paid"
                        ? "Pembayaran Lunas"
                        : activeOrder.status === "pending"
                          ? "Menunggu Pembayaran"
                          : `Status: ${activeOrder.status}`}
                    </span>
                    <h3 className="mt-2 truncate text-base font-extrabold text-white">
                      {activeOrder.product_title ?? "Detail Transaksi"}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedOrder(null)}
                    aria-label="Tutup detail transaksi"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 transition hover:border-[#D7FF00] hover:text-[#D7FF00]"
                  >
                    <X size={15} />
                  </button>
                </div>

                <div className="space-y-4 p-5">
                  <div className="flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#0E0E13] px-3.5 py-2.5">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-white/45">
                        Kode Invoice
                      </p>
                      <p className="truncate font-mono text-xs font-extrabold text-[#D7FF00]">
                        {activeOrder.order_code}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        void navigator.clipboard.writeText(activeOrder.order_code);
                        toast.success("Kode invoice disalin!");
                      }}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11px] font-bold text-white/80 transition hover:border-[#D7FF00] hover:text-[#D7FF00]"
                    >
                      <Copy size={12} />
                      Salin
                    </button>
                  </div>

                  <div className="space-y-2.5 rounded-2xl border border-white/10 bg-[#0E0E13] p-4 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-white/55">Total Bayar</span>
                      <span className="text-sm font-black text-[#D7FF00]">
                        Rp {Number(activeOrder.amount).toLocaleString("id-ID")}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-white/55">Metode</span>
                      <span className="font-bold text-white">
                        {activeOrder.payment_method || "QRIS"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-white/55">Waktu Transaksi</span>
                      <span className="font-semibold text-white/85">
                        {new Date(activeOrder.created_at).toLocaleString("id-ID", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    {activeOrder.paid_at ? (
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-white/55">Waktu Lunas</span>
                        <span className="font-semibold text-[#4ADE80]">
                          {new Date(activeOrder.paid_at).toLocaleString("id-ID", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    ) : null}
                  </div>

                  <div className="flex flex-col gap-2">
                    {activeOrder.status === "pending" ? (
                      <>
                        {activeOrder.payment_url ? (
                          <a
                            href={activeOrder.payment_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#D7FF00] px-5 py-2.5 text-xs font-extrabold text-[#101010] transition hover:brightness-110"
                          >
                            <CreditCard size={14} />
                            Lanjutkan Bayar QRIS &rarr;
                          </a>
                        ) : null}
                        <button
                          type="button"
                          disabled={syncingOrderCode === activeOrder.order_code}
                          onClick={() => void handleSyncOrder(activeOrder.order_code)}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-bold text-white transition hover:border-[#D7FF00] hover:text-[#D7FF00] disabled:opacity-50"
                        >
                          <RefreshCw
                            size={13}
                            className={syncingOrderCode === activeOrder.order_code ? "animate-spin" : ""}
                          />
                          {syncingOrderCode === activeOrder.order_code
                            ? "Memeriksa Status..."
                            : "Cek Status Pembayaran"}
                        </button>
                      </>
                    ) : activeOrder.status === "paid" && onBrowseGallery ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedOrder(null);
                          onBrowseGallery();
                        }}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#D7FF00] px-5 py-2.5 text-xs font-extrabold text-[#101010] transition hover:brightness-110"
                      >
                        <Sparkles size={14} />
                        Buka Galeri Prompt
                      </button>
                    ) : onBrowseCatalog ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedOrder(null);
                          onBrowseCatalog();
                        }}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#D7FF00] px-5 py-2.5 text-xs font-extrabold text-[#101010] transition hover:brightness-110"
                      >
                        Lihat Paket Lainnya
                      </button>
                    ) : null}

                    <a
                      href={`https://wa.me/6285172136908?text=${encodeURIComponent(
                        `Halo Admin NO FACE LAB, saya butuh bantuan terkait transaksi ${activeOrder.order_code} (${activeOrder.product_title ?? "Produk"}).`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-white/12 bg-white/[0.03] px-5 py-2.5 text-xs font-bold text-white/75 transition hover:border-white/30 hover:text-white"
                    >
                      Butuh Bantuan? Chat WA Admin
                      <ExternalLink size={12} />
                    </a>
                  </div>
                </div>
              </div>
            </div>,
            document.body
          )
        : null}

      {/* Modal Konfirmasi Pembayaran */}
      {confirmProduct ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-3xl border border-white/15 bg-[#14141A] p-6 text-white shadow-2xl">
            <span className="inline-flex rounded-full bg-[#D7FF00]/15 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#D7FF00]">
              Konfirmasi Pembayaran
            </span>
            <h3 className="mt-3 text-xl font-extrabold text-white">
              {confirmProduct.title}
            </h3>
            <p className="mt-1 text-xs text-white/60">
              Periksa detail pesanan sebelum melanjutkan ke halaman QRIS.
            </p>

            <div className="mt-4 space-y-2.5 rounded-2xl border border-white/10 bg-[#0E0E13] p-4 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-white/55">Tipe Akses</span>
                <span className="font-bold text-[#E7D9FF]">
                  {confirmProduct.access_scope === "gallery_pass"
                    ? `Gallery Pass (${confirmProduct.duration_days ?? 30} Hari)`
                    : "Kelas Video + Galeri Selamanya"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-white/55">Metode Bayar</span>
                <span className="font-bold text-white">QRIS Otomatis</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-white/55">Invoice Email</span>
                <span className="font-semibold text-white/80">Otomatis setelah lunas</span>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-2.5">
                <span className="font-bold text-white/75">Total Bayar</span>
                <span className="text-base font-black text-[#D7FF00]">
                  Rp{Number(confirmProduct.price).toLocaleString("id-ID")}
                </span>
              </div>
            </div>

            <p className="mt-3 text-[11px] leading-relaxed text-white/45">
              Dengan melanjutkan, kamu menyetujui{" "}
              <a href="/terms" target="_blank" rel="noreferrer" className="text-white/75 underline hover:text-[#D7FF00]">
                Syarat &amp; Ketentuan
              </a>{" "}
              bahwa produk digital dengan akses instan bersifat final (non-refundable).
            </p>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={checkingOutId !== null}
                onClick={() => setConfirmProduct(null)}
                className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-white/80 transition hover:bg-white/10 disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={checkingOutId !== null}
                onClick={() => {
                  const target = confirmProduct;
                  setConfirmProduct(null);
                  void handleCheckout(target);
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#D7FF00] px-5 py-2 text-xs font-extrabold text-[#101010] transition hover:brightness-110 disabled:cursor-wait disabled:opacity-60"
              >
                <CreditCard size={14} />
                {checkingOutId === confirmProduct.id
                  ? "Memproses..."
                  : "Lanjut Bayar QRIS →"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
