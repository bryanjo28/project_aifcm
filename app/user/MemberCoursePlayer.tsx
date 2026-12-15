"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Box,
  CreditCard,
  Download,
  ExternalLink,
  FileText,
  FolderArchive,
  Lock,
  Play,
  RefreshCw,
  Unlock,
  Video,
} from "lucide-react";
import { toast } from "sonner";
import { getCsrfToken } from "@/lib/csrf";

type PublicProductItem = {
  id: number;
  title: string;
  slug: string;
  short_description: string | null;
  thumbnail_url: string | null;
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
  status: "pending" | "paid" | "failed" | "expired" | "cancelled";
  payment_url: string | null;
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
}: {
  view?: "courses" | "catalog";
  onBrowseCatalog?: () => void;
}) {
  const [courses, setCourses] = useState<PublicCourseItem[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [catalogError, setCatalogError] = useState(false);
  const [catalogProducts, setCatalogProducts] = useState<PublicProductItem[]>([]);
  const [myOrders, setMyOrders] = useState<UserOrderItem[]>([]);
  const [checkingOutId, setCheckingOutId] = useState<number | null>(null);
  const [syncingOrderCode, setSyncingOrderCode] = useState<string | null>(null);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [courseDetail, setCourseDetail] = useState<PublicCourseDetail | null>(
    null
  );
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [activeLessonId, setActiveLessonId] = useState<number | null>(null);

  const loadMemberData = async () => {
    setLoadingCourses(true);
    setCatalogError(false);
    try {
      const apiBaseUrl =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
        "http://localhost:4000";

      const [coursesRes, productsRes, ordersRes] = await Promise.allSettled([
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
        setCatalogProducts((json.data ?? []).filter((product) => product.course_id !== null));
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

      toast.success("Transaksi dibuat! Mengarahkan ke halaman pembayaran Sumopod...");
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
        const firstLesson = json.data.modules
          .flatMap((m) => m.lessons)
          .at(0);
        setActiveLessonId(firstLesson?.id ?? null);
      } catch (error) {
        console.error(error);
        toast.error("Terjadi error saat memuat kelas.");
      } finally {
        setLoadingDetail(false);
      }
    };

    void loadDetail();
  }, [selectedSlug]);

  const activeLesson = useMemo(() => {
    if (!courseDetail || !activeLessonId) return null;
    for (const mod of courseDetail.modules) {
      const found = mod.lessons.find((l) => l.id === activeLessonId);
      if (found) return { moduleTitle: mod.title, lesson: found };
    }
    return null;
  }, [courseDetail, activeLessonId]);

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
                <div className="overflow-hidden rounded-3xl border border-[#111111]/15 bg-white">
                  {activeLesson.lesson.content_type === "video" ? (
                    <div className="aspect-video w-full bg-[#111111]">
                      <video
                        key={activeLesson.lesson.content_url}
                        src={activeLesson.lesson.content_url}
                        controls
                        controlsList="nodownload"
                        playsInline
                        className="h-full w-full"
                      />
                    </div>
                  ) : activeLesson.lesson.content_type === "pdf" ? (
                    <div className="space-y-3 bg-[#F7F6F2] p-5">
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#111111]/15 bg-white p-4">
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF0EB] text-[#FF5C28]">
                            <FileText size={20} />
                          </span>
                          <div>
                            <p className="text-sm font-extrabold text-[#111111]">
                              Dokumen PDF Materi
                            </p>
                            <p className="text-xs text-[#6B6B63]">
                              Klik tombol di kanan untuk buka layar penuh atau simpan.
                            </p>
                          </div>
                        </div>
                        <a
                          href={activeLesson.lesson.content_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#111111] bg-[#FF5C28] px-4 py-2 text-xs font-extrabold text-white shadow-[3px_3px_0px_#111111] transition hover:bg-[#E24A19]"
                        >
                          <ExternalLink size={13} />
                          Buka PDF
                        </a>
                      </div>
                      <iframe
                        src={activeLesson.lesson.content_url}
                        title={activeLesson.lesson.title}
                        className="h-[60dvh] min-h-64 w-full rounded-2xl border border-[#111111]/15 bg-white"
                      />
                    </div>
                  ) : activeLesson.lesson.content_type === "file" ? (
                    <div className="bg-[#111111] p-4 text-[#F7F6F2] sm:p-6">
                      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                        <div className="flex items-center gap-4">
                          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FF5C28] text-white">
                            <FolderArchive size={26} />
                          </span>
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#FF5C28]">
                              SKILL & TEMPLATE FILE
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
                          className="inline-flex items-center gap-2 rounded-full border-2 border-white bg-[#FF5C28] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-[#E24A19]"
                        >
                          <Download size={16} />
                          Download File
                        </a>
                      </div>
                    </div>
                  ) : null}

                  <div className="p-4 sm:p-5">
                    <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#FF5C28]">
                      {activeLesson.moduleTitle}
                    </p>
                    <h2 className="mt-1 text-2xl font-extrabold text-[#111111]">
                      {activeLesson.lesson.title}
                    </h2>
                    {activeLesson.lesson.description ? (
                      <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#52524C]">
                        {activeLesson.lesson.description}
                      </p>
                    ) : null}
                  </div>
                </div>
              )}
            </div>

            {/* Curriculum Sidebar */}
            <aside className="min-w-0 self-start rounded-2xl border border-[#111111]/15 bg-white p-4">
              <div className="border-b border-[#111111]/10 pb-3">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#6B6B63]">
                  Kurikulum Kelas
                </p>
                <h3 className="mt-1 text-lg font-extrabold text-[#111111]">
                  {courseDetail.title}
                </h3>
              </div>

              <div className="mt-4 space-y-4">
                {courseDetail.modules.map((mod) => (
                  <details key={mod.id} open className="group rounded-xl border border-[#111111]/10 bg-[#F7F6F2] p-2">
                    <summary className="cursor-pointer px-2 py-3 text-xs font-extrabold text-[#52524C]">
                      {mod.title} <span className="font-normal">({mod.lessons.length} materi)</span>
                    </summary>
                    {mod.lessons.length === 0 ? (
                      <p className="rounded-xl bg-[#F7F6F2] px-3 py-2 text-xs text-[#85857D]">
                        {courseDetail.access.has_full_access
                          ? "Belum ada lesson."
                          : "Terkunci — butuh akses kelas."}
                      </p>
                    ) : (
                      <div className="space-y-1.5">
                        {mod.lessons.map((lesson) => {
                          const isActive = lesson.id === activeLessonId;
                          return (
                            <button
                              key={lesson.id}
                              type="button"
                              onClick={() => setActiveLessonId(lesson.id)}
                              className={`flex w-full items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left transition ${
                                isActive
                                  ? "border-[#111111] bg-[#111111] text-white shadow-[3px_3px_0px_#FF5C28]"
                                  : "border-[#111111]/10 bg-[#F7F6F2] text-[#111111] hover:border-[#111111]"
                              }`}
                            >
                              <span
                                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${
                                  isActive
                                    ? "bg-[#FF5C28] text-white"
                                    : "bg-white text-[#111111]"
                                }`}
                              >
                                {lesson.content_type === "video" ? (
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
                                <p
                                  className={`mt-0.5 text-[10px] uppercase tracking-[0.1em] ${
                                    isActive ? "text-white/70" : "text-[#6B6B63]"
                                  }`}
                                >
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
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {view === "catalog" && loadingCourses ? (
        <p role="status" className="text-sm text-[#6B6B63]">Memuat katalog kelas...</p>
      ) : null}
      {view === "catalog" ? null : loadingCourses ? (
        <p className="text-sm font-medium text-[#6B6B63]">
          Memuat daftar kelas...
        </p>
      ) : courses.length === 0 ? (
        <div className="course-empty-state">
          <div className="course-empty-art">
            <BookOpen size={28} aria-hidden="true" />
          </div>
          <p className="mt-4 text-lg font-extrabold text-[#111111]">
            Skill baru dimulai dari sini.
          </p>
          <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#6B6B63]">
            Pilih kelas pertamamu dan mulai berkarya. Semua kelas yang kamu miliki akan tersimpan di sini.
          </p>
          {catalogProducts.some((product) => !courses.some((owned) => owned.id === product.course_id)) ? <div className="mt-6 flex justify-center">
            <a
              href="#katalog-kelas"
              onClick={onBrowseCatalog ? (event) => { event.preventDefault(); onBrowseCatalog(); } : undefined}
              className="dashboard-primary-action"
            >
              Jelajahi Kelas <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div> : null}
        </div>
      ) : (
        <div className="dashboard-card-grid grid gap-4">
          {courses.map((course) => (
            <article
              key={course.id}
              className="group flex flex-col overflow-hidden rounded-3xl border-2 border-[#111111]/15 bg-white transition hover:-translate-y-0.5 hover:border-[#111111] hover:shadow-[4px_4px_0px_#111111]"
            >
              <div className="relative aspect-video w-full bg-[#111111]">
                {course.thumbnail_url ? (
                  <img
                    src={course.thumbnail_url}
                    alt={course.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#111111] to-[#262622] p-6 text-center text-white">
                    <span className="rounded-full bg-[#FF5C28] px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.16em]">
                      {course.level}
                    </span>
                    <p className="mt-3 text-xl font-extrabold">{course.title}</p>
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#F7F6F2] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#52524C]">
                    {course.level}
                  </span>
                </div>
                <h3 className="mt-2.5 text-lg font-extrabold text-[#111111]">
                  {course.title}
                </h3>
                {course.description ? (
                  <p className="mt-1.5 line-clamp-2 text-xs text-[#6B6B63]">
                    {course.description}
                  </p>
                ) : null}

                <div className="mt-auto pt-5">
                  <button
                    type="button"
                    onClick={() => setSelectedSlug(course.slug)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-[#111111] bg-[#FF5C28] px-4 py-2.5 text-xs font-extrabold text-white shadow-[3px_3px_0px_#111111] transition hover:bg-[#E24A19]"
                  >
                    <Play size={14} />
                    Buka Kelas
                  </button>
                </div>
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
          {catalogError ? (
            <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm">
              <p>Katalog kelas belum bisa dimuat.</p>
              <button type="button" onClick={() => void loadMemberData()} className="mt-3 font-bold underline">Coba lagi</button>
            </div>
          ) : !catalogProducts.some((product) => !courses.some((owned) => owned.id === product.course_id)) ? (
            <p className="rounded-2xl border border-dashed border-[#111111]/20 bg-white p-6 text-sm text-[#6B6B63]">{courses.length ? "Semua kelas yang tersedia sudah kamu miliki." : "Belum ada kelas yang dijual. Silakan cek kembali nanti."}</p>
          ) : null}
          <div className="dashboard-card-grid grid gap-4">
            {catalogProducts
              .filter(
                (prod) => !courses.some((owned) => owned.id === prod.course_id)
              )
              .map((prod) => (
                <article
                  key={prod.id}
                  className="catalog-card"
                >
                  <div className="catalog-card-cover">
                    {prod.thumbnail_url ? <img src={prod.thumbnail_url} alt="" loading="lazy" /> : <Box size={48} strokeWidth={1.25} aria-hidden="true" />}
                  </div>
                  <div className="catalog-card-body">
                  <p className="mb-2 text-[9px] font-bold uppercase tracking-[0.13em] text-[#8B977E]">Kelas online</p>
                  <h3 className="text-base font-extrabold text-[#111111]">
                    {prod.title}
                  </h3>
                  {prod.short_description ? (
                    <p className="mt-1.5 line-clamp-2 text-xs text-[#6B6B63]">
                      {prod.short_description}
                    </p>
                  ) : null}
                  <p className="mt-4 text-2xl font-black text-[#111111]">
                    Rp {Number(prod.price).toLocaleString("id-ID")}
                  </p>
                  <div className="mt-auto pt-4">
                    <button
                      type="button"
                      disabled={checkingOutId !== null}
                      onClick={() => void handleCheckout(prod)}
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
        </section>
      ) : null}

      {/* Riwayat Transaksi Member */}
      {myOrders.length > 0 ? (
        <section className="space-y-3 border-t border-[#111111]/10 pt-6">
          <h2 className="text-base font-extrabold text-[#111111]">
            Riwayat Transaksi Saya
          </h2>
          <div className="space-y-2">
            {myOrders.map((order) => (
              <div
                key={order.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#111111]/12 bg-white px-4 py-3 text-xs"
              >
                <div>
                  <p className="font-bold text-[#111111]">
                    {order.product_title ?? "Produk"}{" "}
                    <span className="font-mono font-normal text-[#6B6B63]">
                      ({order.order_code})
                    </span>
                  </p>
                  <p className="mt-0.5 text-[#6B6B63]">
                    Rp {Number(order.amount).toLocaleString("id-ID")} •{" "}
                    <span className="font-bold capitalize text-[#111111]">
                      {order.status}
                    </span>
                  </p>
                </div>

                {order.status === "pending" ? (
                  <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
                    {order.payment_url ? (
                      <a
                        href={order.payment_url}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-full bg-[#FF5C28] px-3 py-1.5 font-bold text-white hover:bg-[#E24A19]"
                      >
                        Lanjutkan Bayar
                      </a>
                    ) : null}
                    <button
                      type="button"
                      disabled={syncingOrderCode !== null}
                      onClick={() => void handleSyncOrder(order.order_code)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#111111]/20 bg-[#F7F6F2] px-3 py-1.5 font-bold text-[#111111] hover:border-[#111111]"
                    >
                      <RefreshCw size={12} />
                      {syncingOrderCode === order.order_code ? "Memeriksa..." : "Cek Status Pembayaran"}
                    </button>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
