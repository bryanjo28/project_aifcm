"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  Download,
  ExternalLink,
  FileText,
  FolderArchive,
  Lock,
  Play,
  Unlock,
  Video,
} from "lucide-react";
import { toast } from "sonner";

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

export default function MemberCoursePlayer() {
  const [courses, setCourses] = useState<PublicCourseItem[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [courseDetail, setCourseDetail] = useState<PublicCourseDetail | null>(
    null
  );
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [activeLessonId, setActiveLessonId] = useState<number | null>(null);

  useEffect(() => {
    const loadCourses = async () => {
      setLoadingCourses(true);
      try {
        const apiBaseUrl =
          process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
          "http://localhost:4000";

        const res = await fetch(
          `${apiBaseUrl}/api/v1/public/courses?page=1&limit=20`,
          {
            credentials: "include",
            cache: "no-store",
          }
        );

        const json = (await res.json()) as {
          ok: boolean;
          data?: PublicCourseItem[] | { items?: PublicCourseItem[] };
        };

        const list = Array.isArray(json.data)
          ? json.data
          : (json.data?.items ?? []);
        setCourses(list);
      } catch (error) {
        console.error(error);
        toast.error("Gagal memuat daftar kelas.");
      } finally {
        setLoadingCourses(false);
      }
    };

    void loadCourses();
  }, []);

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
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_350px]">
            {/* Player / Content Viewer */}
            <div className="space-y-5">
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
                <div className="rounded-3xl border border-dashed border-[#111111]/20 bg-white p-12 text-center">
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
                        className="h-[520px] w-full rounded-2xl border border-[#111111]/15 bg-white"
                      />
                    </div>
                  ) : activeLesson.lesson.content_type === "file" ? (
                    <div className="bg-[#111111] p-8 text-[#F7F6F2]">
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

                  <div className="p-6">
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
            <aside className="rounded-3xl border border-[#111111]/15 bg-white p-5">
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
                  <div key={mod.id} className="space-y-2">
                    <p className="text-xs font-extrabold uppercase tracking-[0.1em] text-[#52524C]">
                      {mod.title}
                    </p>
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
                                <p className="truncate text-xs font-bold">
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
                  </div>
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
      {loadingCourses ? (
        <p className="text-sm font-medium text-[#6B6B63]">
          Memuat daftar kelas...
        </p>
      ) : courses.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#111111]/20 bg-white p-12 text-center">
          <BookOpen size={28} className="mx-auto text-[#85857D]" />
          <p className="mt-3 text-base font-extrabold text-[#111111]">
            Belum ada kelas yang dipublikasikan.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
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
    </div>
  );
}
