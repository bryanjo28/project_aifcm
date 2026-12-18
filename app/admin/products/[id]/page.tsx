"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Check,
  FileText,
  FolderArchive,
  GripVertical,
  Link2,
  Pencil,
  Plus,
  Share2,
  Trash2,
  Video,
  X,
} from "lucide-react";
import { toast } from "sonner";
import AdminSidebar from "@/app/components/layout/AdminSidebar";
import { adminSidebarItems } from "@/app/components/layout/AdminMainLayout";
import { getCsrfToken } from "@/lib/csrf";
import type { Product } from "../types";

type ProductDetailResponse = {
  ok: boolean;
  data?: Product;
  message?: string;
};

type Course = {
  id: number;
  title: string;
  modules?: unknown[];
  slug?: string | null;
  description?: string | null;
  status?: string | null;
  product_id?: number | null;
  created_at?: string;
  updated_at?: string;
};

type CourseDetailResponse = {
  ok: boolean;
  data?: Course;
  message?: string;
};

type CourseModuleMutationResponse = {
  ok: boolean;
  data?: unknown;
  message?: string;
};

type CourseLessonMutationResponse = {
  ok: boolean;
  data?: unknown;
  message?: string;
};

type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  isActive: boolean;
};

type ApiEntity = Record<string, unknown>;

type LessonContentType = "video" | "pdf" | "file";

type ChapterPage = {
  id: string;
  title: string;
  persistedId?: number | string | null;
  modulePersistedId?: number | string | null;
  isDraft?: boolean;
  isReadyToSync?: boolean;
  contentType: LessonContentType;
  textContent: string;
  fileName: string | null;
  fileObject: File | null;

  // 🔥 NEW (hasil upload)
  contentUrl?: string | null;
  b2FileId?: string | null;
  b2FileName?: string | null;
  b2BucketId?: string | null;
};

type Chapter = {
  id: string;
  title: string;
  pages: ChapterPage[];
  persistedId?: number | string | null;
  isDraft?: boolean;
  isReadyToSync?: boolean;
};

type StoredDraftPage = Omit<ChapterPage, "fileObject"> & {
  fileObject: null;
};

type StoredDraftChapter = Omit<Chapter, "pages"> & {
  pages: StoredDraftPage[];
};

type ProductEditorDraft = {
  chapters: StoredDraftChapter[];
  selectedLessonId: string | null;
};

const FALLBACK_EMPTY_CHAPTER_MESSAGE =
  "Belum ada chapter. Tambah chapter dulu, lalu lesson/page-nya bisa kita susun di local draft.";

const FALLBACK_EMPTY_LESSON_MESSAGE =
  "Pilih lesson di sidebar, atau tambah page baru supaya form lesson bisa langsung diisi.";

const LESSON_CONTENT_TYPE_OPTIONS: Array<{
  value: LessonContentType;
  label: string;
  helper: string;
}> = [
    {
      value: "video",
      label: "Video",
      helper: "Upload file .mp4 untuk lesson berbasis video.",
    },
    {
      value: "pdf",
      label: "PDF",
      helper: "Upload file .pdf untuk lesson berbasis dokumen.",
    },
    {
      value: "file",
      label: "Skill / Template",
      helper: "Upload file .zip, .md, .json, .blend, dll untuk di-download member.",
    },
  ];

const createChapter = (index: number): Chapter => ({
  id: `chapter-${Date.now()}-${index}`,
  title: index === 1 ? "New Chapter" : `New Chapter ${index}`,
  pages: [],
  persistedId: null,
  isDraft: true,
  isReadyToSync: false,
});

const createPage = (
  chapterId: string,
  index: number,
  modulePersistedId: number | string | null = null,
): ChapterPage => ({
  id: `page-${chapterId}-${Date.now()}-${index}`,
  title: index === 1 ? "New Page" : `New Page ${index}`,
  persistedId: null,
  modulePersistedId,
  isDraft: true,
  isReadyToSync: false,
  contentType: "video",
  textContent: "",
  fileName: null,
  fileObject: null,
});

const getRecord = (value: unknown): ApiEntity | null => {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }

  return value as ApiEntity;
};

const getString = (value: unknown) => {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  return trimmed ? trimmed : null;
};

const getEntityTitle = (value: ApiEntity, fallback: string) =>
  getString(value.title) ??
  getString(value.name) ??
  getString(value.label) ??
  getString(value.module_title) ??
  getString(value.lesson_title) ??
  fallback;

const getEntityText = (value: ApiEntity) =>
  getString(value.description) ??
  getString(value.content) ??
  getString(value.body) ??
  getString(value.summary) ??
  "";

const getEntityFileName = (value: ApiEntity) =>
  getString(value.b2_file_name) ?? getString(value.file_name) ?? getString(value.filename) ?? null;

const getEntityContentUrl = (value: ApiEntity) =>
  getString(value.content_url) ?? getString(value.url) ?? null;

const getEntityB2FileId = (value: ApiEntity) =>
  getString(value.b2_file_id) ?? getString(value.file_id) ?? null;

const getEntityB2BucketId = (value: ApiEntity) =>
  getString(value.b2_bucket_id) ?? getString(value.bucket_id) ?? null;

const getLessonContentType = (value: ApiEntity): LessonContentType => {
  const raw =
    getString(value.content_type) ?? getString(value.type) ?? getString(value.lesson_type) ?? "";

  if (raw.toLowerCase().includes("pdf")) {
    return "pdf";
  }

  if (raw.toLowerCase().includes("file")) {
    return "file";
  }

  return "video";
};

const extractCollection = (value: unknown, keys: string[]) => {
  if (Array.isArray(value)) {
    return value;
  }

  const record = getRecord(value);
  if (!record) {
    return [];
  }

  for (const key of keys) {
    const candidate = record[key];
    if (Array.isArray(candidate)) {
      return candidate;
    }
  }

  return [];
};

const extractModules = (value: unknown): unknown[] =>
  extractCollection(value, ["modules", "items", "rows", "data"]);

const extractLessons = (value: unknown): unknown[] =>
  extractCollection(value, ["lessons", "items", "rows", "data", "pages", "children"]);

const normalizePage = (
  value: unknown,
  chapterId: string,
  modulePersistedId: number | string | null,
  index: number,
): ChapterPage => {
  const page = getRecord(value);
  if (!page) {
    return createPage(chapterId, index + 1, modulePersistedId);
  }

  const rawId = page.id;
  const persistedId =
    typeof rawId === "string" || typeof rawId === "number" ? rawId : null;

  return {
    id: persistedId ? `page-persisted-${persistedId}` : `page-${chapterId}-${index + 1}`,
    title: getEntityTitle(page, index === 0 ? "Untitled Page" : `Untitled Page ${index + 1}`),
    persistedId,
    modulePersistedId,
    isDraft: false,
    isReadyToSync: true,
    contentType: getLessonContentType(page),
    textContent: getEntityText(page),
    fileName: getEntityFileName(page),
    fileObject: null,
    contentUrl: getEntityContentUrl(page),
    b2FileId: getEntityB2FileId(page),
    b2FileName: getEntityFileName(page),
    b2BucketId: getEntityB2BucketId(page),
  };
};

const normalizeChapter = (value: unknown, index: number): Chapter => {
  const chapter = getRecord(value);
  if (!chapter) {
    return createChapter(index + 1);
  }

  const rawId = chapter.id;
  const persistedId =
    typeof rawId === "string" || typeof rawId === "number" ? rawId : null;

  return {
    id: persistedId ? `chapter-persisted-${persistedId}` : `chapter-${Date.now()}-${index}`,
    title: getEntityTitle(
      chapter,
      index === 0 ? "Untitled Chapter" : `Untitled Chapter ${index + 1}`,
    ),
    pages: [],
    persistedId,
    isDraft: false,
    isReadyToSync: true,
  };
};

const getFileAccept = (contentType: LessonContentType) => {
  if (contentType === "pdf") return ".pdf,application/pdf";
  if (contentType === "file") return ".zip,.rar,.7z,.md,.txt,.json,.csv,.blend,.psd,.ai,.fig,.pptx,.docx,.xlsx";
  return ".mp4,video/mp4";
};

const getFileHelper = (contentType: LessonContentType) => {
  if (contentType === "pdf") return "Yang boleh diupload sekarang hanya file PDF.";
  if (contentType === "file") return "Mendukung file skill/template (.zip, .md, .json, .blend, .pptx, .docx, dll, maks 100MB).";
  return "Yang boleh diupload sekarang hanya file MP4.";
};

const getLessonTypeLabel = (contentType: LessonContentType) => {
  if (contentType === "pdf") return "PDF Lesson";
  if (contentType === "file") return "Skill / Template File";
  return "Video Lesson";
};

const slugifyLessonFolder = (value: string) => {
  const normalized = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return normalized || "lesson";
};

const getDraftStorageKey = (productId: number | string) =>
  `product-editor-draft-${productId}`;

const toStoredDraftChapters = (value: Chapter[]): StoredDraftChapter[] =>
  value.map((chapter) => ({
    ...chapter,
    pages: chapter.pages.map((page) => ({
      ...page,
      fileObject: null,
    })),
  }));

export default function AdminProductDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loadingProduct, setLoadingProduct] = useState(true);
  const [product, setProduct] = useState<Product | null>(null);
  const [course, setCourse] = useState<Course | null>(null);
  const [loadingCourse, setLoadingCourse] = useState(true);
  const [loadingModules, setLoadingModules] = useState(true);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [autoFocusChapterId, setAutoFocusChapterId] = useState<string | null>(null);
  const [savingChapterId, setSavingChapterId] = useState<string | null>(null);
  const [uploadingLessonId, setUploadingLessonId] = useState<string | null>(null);
  const [savingLessonId, setSavingLessonId] = useState<string | null>(null);
  const [linkingCourse, setLinkingCourse] = useState(false);
  const [didHydrateDraft, setDidHydrateDraft] = useState(false);
  const [isInactive, setIsInactive] = useState(false);
  const [editingCourseTitle, setEditingCourseTitle] = useState(false);
  const [courseTitleDraft, setCourseTitleDraft] = useState("");
  const [savingCourseTitle, setSavingCourseTitle] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        const apiBaseUrl =
          process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:4000";

        const meResponse = await fetch(`${apiBaseUrl}/api/v1/user/me`, {
          method: "GET",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
        });
        const meResult = (await meResponse.json()) as { ok: boolean; data?: AuthUser };
        if (!meResponse.ok || !meResult.data || meResult.data.role !== "admin") {
          throw new Error("Unauthorized");
        }

        setUser(meResult.data);
        setCheckingAuth(false);

        const id = Number(params.id);
        if (!Number.isFinite(id) || id <= 0) {
          throw new Error("ID produk tidak valid.");
        }

        const productResponse = await fetch(`${apiBaseUrl}/api/v1/products/${id}`, {
          method: "GET",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
        });

        const productResult = (await productResponse.json()) as ProductDetailResponse;
        if (!productResponse.ok || !productResult.data) {
          throw new Error(productResult.message ?? "Produk tidak ditemukan.");
        }

        setProduct(productResult.data);

        const productCourseId = productResult.data.course_id;
        if (!productCourseId) {
          setCourse(null);
          setChapters([]);
          return;
        }

        const courseResponse = await fetch(`${apiBaseUrl}/api/v1/courses/${productCourseId}`, {
          method: "GET",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
        });

        const courseResult = (await courseResponse.json()) as CourseDetailResponse;
        if (!courseResponse.ok || !courseResult.data) {
          throw new Error(courseResult.message ?? "Course terkait tidak ditemukan.");
        }

        setCourse(courseResult.data);

        const chaptersWithLessons = extractModules(courseResult.data.modules).map((value, index) => {
          const chapter = normalizeChapter(value, index);
          const record = getRecord(value);
          return {
            ...chapter,
            pages: extractLessons(record?.lessons).map((lesson, lessonIndex) =>
              normalizePage(lesson, chapter.id, chapter.persistedId ?? null, lessonIndex),
            ),
          };
        });

        const draftKey = getDraftStorageKey(productResult.data.id);
        const storedDraftRaw = typeof window !== "undefined" ? window.localStorage.getItem(draftKey) : null;

        if (storedDraftRaw) {
          try {
            const storedDraft = JSON.parse(storedDraftRaw) as ProductEditorDraft;
            setChapters(storedDraft.chapters.map((chapter) => ({
              ...chapter,
              pages: chapter.pages.map((page) => ({
                ...page,
                fileObject: null,
              })),
            })));
            setSelectedLessonId(storedDraft.selectedLessonId ?? null);
          } catch {
            window.localStorage.removeItem(draftKey);
            setChapters(chaptersWithLessons);
          }
        } else {
          setChapters(chaptersWithLessons);
        }

        setDidHydrateDraft(true);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Gagal memuat detail produk.";
        toast.error(message);
        router.replace("/admin?tab=products");
      } finally {
        setLoadingProduct(false);
        setLoadingCourse(false);
        setLoadingModules(false);
      }
    };

    void init();
  }, [params.id, router]);

  useEffect(() => {
    const allPages = chapters.flatMap((chapter) => chapter.pages);
    if (!allPages.length) {
      setSelectedLessonId(null);
      return;
    }

    if (!selectedLessonId || !allPages.some((page) => page.id === selectedLessonId)) {
      setSelectedLessonId(allPages[0].id);
    }
  }, [chapters, selectedLessonId]);
  useEffect(() => {
    if (!didHydrateDraft || !product?.id) {
      return;
    }

    const draftKey = getDraftStorageKey(product.id);
    const hasDraftContent = chapters.some(
      (chapter) => chapter.isDraft || chapter.pages.some((page) => page.isDraft),
    );

    if (!hasDraftContent) {
      window.localStorage.removeItem(draftKey);
      return;
    }

    const payload: ProductEditorDraft = {
      chapters: toStoredDraftChapters(chapters),
      selectedLessonId,
    };

    window.localStorage.setItem(draftKey, JSON.stringify(payload));
  }, [chapters, didHydrateDraft, product?.id, selectedLessonId]);


  const selectedLesson = useMemo(() => {
    for (const chapter of chapters) {
      const page = chapter.pages.find((item) => item.id === selectedLessonId);
      if (page) {
        return {
          chapter,
          page,
        };
      }
    }

    return null;
  }, [chapters, selectedLessonId]);

  const handleLogout = async () => {
    try {
      const apiBaseUrl =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:4000";

      await fetch(`${apiBaseUrl}/api/v1/user/logout`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "x-csrf-token": getCsrfToken(),
        },
      });
    } finally {
      toast.success("Kamu sudah logout.");
      router.push("/login");
    }
  };

  const handleAddChapter = () => {
    const chapterIndex =
      chapters.filter((chapter) => chapter.title.startsWith("New Chapter")).length + 1;
    const newChapter = createChapter(chapterIndex);

    setChapters((prev) => [...prev, newChapter]);
    setAutoFocusChapterId(newChapter.id);
    toast.success("Chapter baru sudah dibuat. Langsung isi judul lalu tekan Enter.");
  };

  const handleAddPage = (chapterId: string) => {
    let nextSelectedLessonId: string | null = null;

    setChapters((prev) =>
      prev.map((chapter) => {
        if (chapter.id !== chapterId) return chapter;

        const newPage = createPage(
          chapterId,
          chapter.pages.length + 1,
          chapter.persistedId ?? null,
        );
        nextSelectedLessonId = newPage.id;

        return {
          ...chapter,
          pages: [...chapter.pages, newPage],
        };
      }),
    );

    if (nextSelectedLessonId) {
      setSelectedLessonId(nextSelectedLessonId);
    }

    toast.success("Lesson baru sudah ditambahkan ke draft.");
  };

  const updateLesson = (
    lessonId: string,
    updater: (page: ChapterPage, chapter: Chapter) => ChapterPage,
  ) => {
    setChapters((prev) =>
      prev.map((chapter) => ({
        ...chapter,
        pages: chapter.pages.map((page) =>
          page.id === lessonId ? updater(page, chapter) : page,
        ),
      })),
    );
  };

  const handleDeleteChapter = (chapterId: string) => {
    setChapters((prev) => prev.filter((chapter) => chapter.id !== chapterId));
    toast.success("Chapter sudah dihapus dari draft.");
  };

  const handleDeletePage = (chapterId: string, pageId: string) => {
    setChapters((prev) =>
      prev.map((chapter) => {
        if (chapter.id !== chapterId) return chapter;

        return {
          ...chapter,
          pages: chapter.pages.filter((page) => page.id !== pageId),
        };
      }),
    );
    toast.success("Lesson sudah dihapus dari draft.");
  };

  const handleChapterTitleChange = (chapterId: string, value: string) => {
    setChapters((prev) =>
      prev.map((chapter) =>
        chapter.id === chapterId
          ? {
            ...chapter,
            title: value,
            isDraft: true,
            isReadyToSync: false,
          }
          : chapter,
      ),
    );
  };

  const handleLessonTitleChange = (value: string) => {
    if (!selectedLesson) return;
    updateLesson(selectedLesson.page.id, (page) => ({
      ...page,
      title: value,
      isDraft: true,
      isReadyToSync: false,
    }));
  };

  const handleLessonTextChange = (value: string) => {
    if (!selectedLesson) return;
    updateLesson(selectedLesson.page.id, (page) => ({
      ...page,
      textContent: value,
      isDraft: true,
      isReadyToSync: false,
    }));
  };

  const handleLessonTypeChange = (value: LessonContentType) => {
    if (!selectedLesson) return;
    updateLesson(selectedLesson.page.id, (page) => ({
      ...page,
      contentType: value,
      fileName: null,
      fileObject: null,
      contentUrl: null,
      b2FileId: null,
      b2FileName: null,
      b2BucketId: null,
      isDraft: true,
      isReadyToSync: false,
    }));
  };

  const handleLessonFileChange = async (file: File | null) => {
    if (!selectedLesson || !file) return;

    const lessonId = selectedLesson.page.id;
    const courseId = course?.id ?? product?.course_id;
    const moduleId = selectedLesson.page.modulePersistedId;

    if (!courseId || !moduleId) {
      toast.error("Module harus sudah tersimpan sebelum upload file.");
      return;
    }

    const apiBaseUrl =
      process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
      "http://localhost:4000";

    setUploadingLessonId(lessonId);

    try {
      const formData = new FormData();
      const contentType = selectedLesson.page.contentType;
      const lessonFolder = slugifyLessonFolder(selectedLesson.chapter.title);

      const fieldName = contentType === "pdf" ? "pdf" : contentType === "file" ? "file" : "video";
      formData.append(fieldName, file);
      formData.append("lesson_folder", lessonFolder);

      const uploadSegment = contentType === "pdf" ? "pdf" : contentType === "file" ? "file" : "video";
      const endpoint = `${apiBaseUrl}/api/v1/courses/${courseId}/modules/${moduleId}/lessons/upload/${uploadSegment}`;

      const res = await fetch(endpoint, {
        method: "POST",
        credentials: "include",
        headers: {
          "x-csrf-token": getCsrfToken(),
        },
        body: formData,
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.message || "Upload gagal");
      }

      const data = getRecord(result.data);

      updateLesson(lessonId, (page) => ({
        ...page,
        fileObject: file,
        fileName: file.name,
        contentUrl: data ? getEntityContentUrl(data) : null,
        b2FileId: data ? getEntityB2FileId(data) : null,
        b2FileName: data ? getEntityFileName(data) : file.name,
        b2BucketId: data ? getEntityB2BucketId(data) : null,
        isDraft: true,
        isReadyToSync: false,
      }));

      toast.success("File berhasil diupload.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload gagal");
    } finally {
      setUploadingLessonId(null);
    }
  };

  const handleSaveChapterDraft = async (chapterId: string) => {
    const targetChapter = chapters.find((chapter) => chapter.id === chapterId);
    const courseId = course?.id ?? product?.course_id ?? null;

    if (!targetChapter || !courseId) {
      toast.error("Course ID belum tersedia untuk menyimpan chapter.");
      return;
    }

    const title = targetChapter.title.trim() || "Untitled Chapter";
    const position = chapters.findIndex((chapter) => chapter.id === chapterId) + 1;
    const apiBaseUrl =
      process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:4000";

    setSavingChapterId(chapterId);

    try {
      const endpoint = targetChapter.persistedId
        ? `${apiBaseUrl}/api/v1/courses/${courseId}/modules/${targetChapter.persistedId}`
        : `${apiBaseUrl}/api/v1/courses/${courseId}/modules`;
      const method = targetChapter.persistedId ? "PATCH" : "POST";

      const response = await fetch(endpoint, {
        method,
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "x-csrf-token": getCsrfToken(),
        },
        body: JSON.stringify({
          title,
          position,
        }),
      });

      const result = (await response.json()) as CourseModuleMutationResponse;
      if (!response.ok) {
        throw new Error(result.message ?? "Gagal menyimpan chapter.");
      }

      const responseRecord = getRecord(result.data);
      const returnedId = responseRecord?.id;
      const persistedId =
        typeof returnedId === "string" || typeof returnedId === "number"
          ? returnedId
          : targetChapter.persistedId ?? null;
      const nextTitle = responseRecord ? getEntityTitle(responseRecord, title) : title;

      setChapters((prev) =>
        prev.map((chapter) =>
          chapter.id === chapterId
            ? {
              ...chapter,
              title: nextTitle,
              persistedId,
              isDraft: false,
              isReadyToSync: true,
              pages: chapter.pages.map((page) => ({
                ...page,
                modulePersistedId: persistedId ?? page.modulePersistedId ?? null,
              })),
            }
            : chapter,
        ),
      );
      setAutoFocusChapterId((current) => (current === chapterId ? null : current));
      toast.success(
        targetChapter.persistedId
          ? "Chapter berhasil diperbarui ke course module."
          : "Chapter berhasil dibuat di course module.",
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan chapter.");
    } finally {
      setSavingChapterId(null);
    }
  };
  const handleSaveLessonDraft = async () => {
    if (!selectedLesson) return;

    const lesson = selectedLesson.page;
    const courseId = course?.id ?? product?.course_id ?? null;
    const moduleId = lesson.modulePersistedId ?? null;

    if (!courseId || !moduleId) {
      toast.error("Module harus sudah tersimpan sebelum save lesson.");
      return;
    }

    if (!lesson.title.trim()) {
      toast.error("Judul lesson wajib diisi.");
      return;
    }

    const apiBaseUrl =
      process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:4000";
    const chapterIndex = chapters.findIndex((chapter) => chapter.id === selectedLesson.chapter.id);
    const lessonPosition =
      (chapters[chapterIndex]?.pages.findIndex((page) => page.id === lesson.id) ?? -1) + 1;

    setSavingLessonId(lesson.id);

    try {
      const endpoint = lesson.persistedId
        ? `${apiBaseUrl}/api/v1/courses/${courseId}/modules/${moduleId}/lessons/${lesson.persistedId}`
        : `${apiBaseUrl}/api/v1/courses/${courseId}/modules/${moduleId}/lessons`;
      const method = lesson.persistedId ? "PATCH" : "POST";

      const response = await fetch(endpoint, {
        method,
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "x-csrf-token": getCsrfToken(),
        },
        body: JSON.stringify({
          title: lesson.title.trim(),
          description: lesson.textContent,
          content_type: lesson.contentType,
          content_url: lesson.contentUrl ?? null,
          b2_file_id: lesson.b2FileId ?? null,
          b2_file_name: lesson.b2FileName ?? lesson.fileName ?? null,
          b2_bucket_id: lesson.b2BucketId ?? null,
          position: lessonPosition > 0 ? lessonPosition : 1,
          is_preview: false,
        }),
      });

      const result = (await response.json()) as CourseLessonMutationResponse;
      if (!response.ok) {
        throw new Error(result.message ?? "Gagal menyimpan lesson.");
      }

      const responseRecord = getRecord(result.data);
      const returnedId = responseRecord?.id;
      const persistedId =
        typeof returnedId === "string" || typeof returnedId === "number"
          ? returnedId
          : lesson.persistedId ?? null;

      updateLesson(lesson.id, (page) => ({
        ...page,
        title: page.title.trim() || "Untitled Lesson",
        persistedId,
        isDraft: false,
        isReadyToSync: true,
      }));

      if (product?.id) {
        window.localStorage.removeItem(getDraftStorageKey(product.id));
      }

      toast.success(
        lesson.persistedId
          ? "Lesson berhasil diperbarui. Draft editor dibersihkan."
          : "Lesson berhasil dibuat. Draft editor dibersihkan.",
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan lesson.");
    } finally {
      setSavingLessonId(null);
    }
  };
  const handleCreateAndLinkCourse = async () => {
    if (!product || linkingCourse) return;

    setLinkingCourse(true);
    try {
      const apiBaseUrl =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:4000";

      const createCourseRes = await fetch(`${apiBaseUrl}/api/v1/courses`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "x-csrf-token": getCsrfToken(),
        },
        body: JSON.stringify({
          title: product.title,
          slug: `${product.slug}-${Date.now().toString(36)}`,
          description: product.short_description ?? product.description ?? undefined,
          level: "beginner",
          is_published: product.status === "active",
        }),
      });

      const createCourseJson = (await createCourseRes.json()) as {
        ok: boolean;
        message?: string;
        data?: Course;
      };

      if (!createCourseRes.ok || !createCourseJson.ok || !createCourseJson.data?.id) {
        throw new Error(createCourseJson.message ?? "Gagal membuat course.");
      }

      const newCourse = createCourseJson.data;

      const patchProductRes = await fetch(`${apiBaseUrl}/api/v1/products/${product.id}`, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "x-csrf-token": getCsrfToken(),
        },
        body: JSON.stringify({
          course_id: newCourse.id,
        }),
      });

      const patchProductJson = (await patchProductRes.json()) as {
        ok: boolean;
        message?: string;
      };

      if (!patchProductRes.ok || !patchProductJson.ok) {
        throw new Error(patchProductJson.message ?? "Gagal menghubungkan course ke produk.");
      }

      setCourse(newCourse);
      setProduct((prev) => (prev ? { ...prev, course_id: newCourse.id } : prev));
      toast.success(`Course #${newCourse.id} berhasil dibuat & dihubungkan! Sekarang bisa save chapter & upload file.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menghubungkan course.");
    } finally {
      setLinkingCourse(false);
    }
  };

  const handleShowDraftSummary = () => {
    const draftChapterCount = chapters.filter((chapter) => chapter.isDraft).length;
    const readyChapterCount = chapters.filter((chapter) => chapter.isReadyToSync).length;
    const lessons = chapters.flatMap((chapter) => chapter.pages);
    const draftLessonCount = lessons.filter((lesson) => lesson.isDraft).length;
    const readyLessonCount = lessons.filter((lesson) => lesson.isReadyToSync).length;
    toast.success(
      `Draft lokal: ${draftChapterCount} chapter draft, ${readyChapterCount} chapter ready, ${draftLessonCount} lesson draft, ${readyLessonCount} lesson ready.`,
    );
  };

  const handleStartEditCourseTitle = () => {
    if (!course) return;
    setCourseTitleDraft(course.title);
    setEditingCourseTitle(true);
  };

  const handleSaveCourseTitle = async () => {
    if (!course || savingCourseTitle) return;
    const trimmed = courseTitleDraft.trim();
    if (trimmed.length < 3) {
      toast.error("Judul course minimal 3 karakter.");
      return;
    }

    setSavingCourseTitle(true);
    try {
      const apiBaseUrl =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:4000";

      const res = await fetch(`${apiBaseUrl}/api/v1/courses/${course.id}`, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "x-csrf-token": getCsrfToken(),
        },
        body: JSON.stringify({ title: trimmed }),
      });

      const json = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !json.ok) {
        toast.error(json.message ?? "Gagal memperbarui judul course.");
        return;
      }

      setCourse((prev) => (prev ? { ...prev, title: trimmed } : prev));
      setEditingCourseTitle(false);
      toast.success("Judul course berhasil diperbarui.");
    } catch (error) {
      console.error(error);
      toast.error("Terjadi error saat menyimpan judul course.");
    } finally {
      setSavingCourseTitle(false);
    }
  };

  if (checkingAuth || loadingProduct || loadingCourse || loadingModules) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#101010] px-6 text-[#F5F5F5]">
        <p className="text-sm font-bold text-[#A1A1AA]">Memuat detail produk...</p>
      </main>
    );
  }

  if (!product || !user) {
    return null;
  }

  const isGalleryPass = product.access_scope === "gallery_pass";
  const pageTitle = course?.title || product.title;
  const subtitle = isGalleryPass
    ? `Produk langganan Gallery Pass (${product.duration_days ?? 30} hari) — otomatis membuka seluruh Prompt & Style Library tanpa perlu dihubungkan ke course.`
    : !product.course_id
      ? "Produk ini belum terhubung ke course. Klik tombol Hubungkan Course agar modul & upload Backblaze aktif."
      : `Course #${product.course_id} aktif — susun chapter, upload video/PDF/file skill ke Backblaze, lalu simpan per lesson.`;

  return (
    <main className="dashboard-shell min-h-dvh bg-[#101010] text-[#F5F5F5]">
      <section className="dashboard-frame grid min-h-dvh w-full grid-cols-1 bg-[#101010] lg:grid-cols-[252px_minmax(0,1fr)]">
        <AdminSidebar
          activeTab="products"
          items={adminSidebarItems}
          user={user}
          onLogout={handleLogout}
        />

        <section className="min-w-0 p-4 sm:p-5 lg:p-6">
          <div className="mx-auto max-w-[1160px] rounded-3xl border border-white/10 bg-[#111115] text-white">
            <div className="border-b border-[#111111]/12 px-5 py-5 md:px-8 md:py-6">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => router.push("/admin?tab=products")}
                    className="inline-flex items-center gap-2 rounded-full border border-[#111111]/15 bg-[#F7F6F2] px-4 py-1.5 text-xs font-bold text-[#111111] transition hover:border-[#111111] hover:bg-[#111111] hover:text-white"
                  >
                    <span aria-hidden="true">&larr;</span>
                    Kembali ke Products
                  </button>

                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      {!isGalleryPass && course && editingCourseTitle ? (
                        <form
                          onSubmit={(event) => {
                            event.preventDefault();
                            void handleSaveCourseTitle();
                          }}
                          className="flex flex-wrap items-center gap-2"
                        >
                          <input
                            type="text"
                            value={courseTitleDraft}
                            onChange={(event) => setCourseTitleDraft(event.target.value)}
                            disabled={savingCourseTitle}
                            autoFocus
                            className="w-72 rounded-xl border border-[#D7FF00] bg-[#0E0E12] px-3 py-1.5 text-lg font-extrabold text-white outline-none sm:w-96"
                            placeholder="Judul course"
                          />
                          <button
                            type="submit"
                            disabled={savingCourseTitle}
                            className="inline-flex items-center gap-1 rounded-full bg-[#D7FF00] px-3.5 py-1.5 text-xs font-extrabold text-[#101010] transition hover:brightness-110 disabled:opacity-60"
                          >
                            <Check size={14} />
                            {savingCourseTitle ? "Menyimpan..." : "Simpan"}
                          </button>
                          <button
                            type="button"
                            disabled={savingCourseTitle}
                            onClick={() => setEditingCourseTitle(false)}
                            className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-white/80 transition hover:bg-white/10"
                          >
                            <X size={14} />
                            Batal
                          </button>
                        </form>
                      ) : (
                        <>
                          <h1 className="max-w-4xl text-2xl font-extrabold tracking-tight text-[#111111] lg:text-3xl">
                            {pageTitle}
                          </h1>
                          {!isGalleryPass && course ? (
                            <button
                              type="button"
                              onClick={handleStartEditCourseTitle}
                              title="Edit judul course"
                              className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-bold text-white/80 transition hover:border-[#D7FF00] hover:text-[#D7FF00]"
                            >
                              <Pencil size={12} />
                              Edit Nama
                            </button>
                          ) : null}
                        </>
                      )}
                      {isGalleryPass ? (
                        <span className="rounded-full border border-[#9B5CFF]/40 bg-[#9B5CFF]/15 px-3 py-1 text-xs font-bold text-[#E7D9FF]">
                          Gallery Pass • {product.duration_days ?? 30} Hari
                        </span>
                      ) : product.course_id ? (
                        <span className="rounded-full border border-[#BBF7D0] bg-[#ECFDF3] px-3 py-1 text-xs font-bold text-[#15803D]">
                          Course #{product.course_id}
                        </span>
                      ) : (
                        <span className="rounded-full border border-[#FDE047] bg-[#FEF9C3] px-3 py-1 text-xs font-bold text-[#A16207]">
                          Belum terhubung Course
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-sm text-[#52524C]">{subtitle}</p>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
                  {!isGalleryPass && !product.course_id ? (
                    <button
                      type="button"
                      onClick={() => void handleCreateAndLinkCourse()}
                      disabled={linkingCourse}
                      className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#111111] bg-[#FF5C28] px-5 py-2.5 text-sm font-extrabold text-white shadow-[3px_3px_0px_#111111] transition hover:-translate-y-0.5 hover:bg-[#E24A19] disabled:opacity-60"
                    >
                      <Link2 size={15} />
                      {linkingCourse ? "Menghubungkan..." : "Buat & Hubungkan Course"}
                    </button>
                  ) : null}

                  <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-[#111111]/15 bg-[#F7F6F2] px-4 py-2 text-xs font-bold text-[#111111]">
                    <span
                      className={`relative h-5 w-9 rounded-full transition ${
                        isInactive ? "bg-[#D4D4CE]" : "bg-[#111111]"
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition ${
                          isInactive ? "left-0.5" : "left-4"
                        }`}
                      />
                    </span>
                    <input
                      type="checkbox"
                      checked={isInactive}
                      onChange={(event) => setIsInactive(event.target.checked)}
                      className="sr-only"
                    />
                    <span>Set Inactive</span>
                  </label>

                  <button
                    type="button"
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-[#111111]/15 bg-white px-4 py-2 text-xs font-bold text-[#111111] transition hover:border-[#111111]"
                  >
                    Share
                    <Share2 size={14} />
                  </button>

                  {!isGalleryPass ? (
                    <button
                      type="button"
                      onClick={handleShowDraftSummary}
                      className="rounded-full border border-[#111111] bg-[#111111] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#FF5C28] hover:border-[#FF5C28]"
                    >
                      Check Draft Status
                    </button>
                  ) : null}
                </div>
              </div>
            </div>

            {isGalleryPass ? (
              <div className="px-5 py-6 md:px-6">
                <div className="rounded-2xl border border-[#9B5CFF]/30 bg-[#141418] p-6">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#D7FF00]">
                    Akses Khusus Prompt & Style Library
                  </p>
                  <h2 className="mt-1 text-lg font-extrabold text-white">
                    Produk ini tidak memerlukan modul Course
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm text-white/65">
                    Begitu user menyelesaikan pembayaran QRIS untuk paket ini, sistem otomatis membuka 100% item di{" "}
                    <strong className="text-white">Galeri Prompt</strong> selama{" "}
                    <strong className="text-[#D7FF00]">{product.duration_days ?? 30} hari</strong>.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => router.push("/admin?tab=gallery")}
                      className="rounded-full bg-[#D7FF00] px-5 py-2.5 text-xs font-extrabold text-[#101010] transition hover:brightness-110"
                    >
                      Kelola Galeri Prompt &rarr;
                    </button>
                    <button
                      type="button"
                      onClick={() => router.push("/admin?tab=products")}
                      className="rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/10"
                    >
                      Kembali ke Daftar Produk
                    </button>
                  </div>
                </div>
              </div>
            ) : (
            <div className="px-5 py-4 md:px-6 md:py-4">
              <div className="border-b border-white/10 pb-2">
                <div className="inline-flex items-center gap-2 border-b-2 border-[#D7FF00] pb-2 text-sm font-extrabold text-white">
                  <span className="text-[#D7FF00]">1.</span>
                  <span>Content & Kurikulum</span>
                </div>
              </div>

              <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
                <div className="space-y-4">
                  <section>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="text-lg font-extrabold text-white">Lesson Editor</h2>
                        <p className="text-xs text-white/50">
                          Pilih lesson di panel kanan, upload video / PDF / file skill ke Backblaze, lalu klik Save Lesson.
                        </p>
                      </div>
                      {selectedLesson ? (
                        <span className="rounded-full border border-[#D7FF00]/30 bg-[#D7FF00]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#D7FF00]">
                          Module #{selectedLesson.chapter.persistedId ?? "draft"} • Lesson #{selectedLesson.page.persistedId ?? "draft"}
                        </span>
                      ) : null}
                    </div>

                    {!selectedLesson ? (
                      <div className="mt-3 rounded-xl border border-dashed border-white/15 bg-[#141418] px-4 py-8 text-center text-sm font-medium text-white/55">
                        {FALLBACK_EMPTY_LESSON_MESSAGE}
                      </div>
                    ) : (
                      <div className="mt-3 space-y-3.5 rounded-2xl border border-white/10 bg-[#141418] p-4">
                        {/* Title + Linked Module compact row */}
                        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_200px] lg:items-end">
                          <label className="grid gap-1">
                            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-white/55">
                              Lesson Title
                            </span>
                            <input
                              value={selectedLesson.page.title}
                              onChange={(event) => handleLessonTitleChange(event.target.value)}
                              className="w-full rounded-xl border border-white/15 bg-[#0E0E12] px-3.5 py-2 text-sm font-semibold text-white placeholder:text-white/35 outline-none transition focus:border-[#D7FF00]"
                              placeholder="Masukkan judul lesson"
                            />
                          </label>

                          <div className="rounded-xl border border-white/10 bg-[#0E0E12] px-3 py-2">
                            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/45">
                              Linked Module
                            </p>
                            <p className="mt-0.5 truncate text-xs font-bold text-white">
                              {selectedLesson.chapter.title}
                            </p>
                          </div>
                        </div>

                        {/* Compact Content Type Pills */}
                        <div className="grid gap-2 md:grid-cols-3">
                          {LESSON_CONTENT_TYPE_OPTIONS.map((option) => {
                            const active = selectedLesson.page.contentType === option.value;
                            return (
                              <button
                                key={option.value}
                                type="button"
                                onClick={() => handleLessonTypeChange(option.value)}
                                className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition ${
                                  active
                                    ? "border-[#D7FF00] bg-[#D7FF00]/10 text-white"
                                    : "border-white/10 bg-[#0E0E12] text-white/75 hover:border-white/25 hover:text-white"
                                }`}
                              >
                                <span
                                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                                    active
                                      ? "bg-[#D7FF00] text-[#101010]"
                                      : "bg-white/10 text-white/75"
                                  }`}
                                >
                                  {option.value === "video" ? (
                                    <Video size={14} />
                                  ) : option.value === "file" ? (
                                    <FolderArchive size={14} />
                                  ) : (
                                    <FileText size={14} />
                                  )}
                                </span>
                                <div className="min-w-0">
                                  <span className="block text-xs font-extrabold leading-tight">
                                    {option.label}
                                  </span>
                                  <span className="block truncate text-[11px] text-white/50">
                                    {option.value === "video"
                                      ? "File .mp4"
                                      : option.value === "pdf"
                                        ? "Dokumen .pdf"
                                        : ".zip, .md, .json, dll"}
                                  </span>
                                </div>
                              </button>
                            );
                          })}
                        </div>

                        {/* Compact Asset Upload Bar */}
                        <div className="rounded-xl border border-white/10 bg-[#0E0E12] p-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <p className="text-xs font-extrabold text-white">
                                {getLessonTypeLabel(selectedLesson.page.contentType)} Asset
                              </p>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] ${
                                  uploadingLessonId === selectedLesson.page.id
                                    ? "bg-[#9B5CFF]/20 text-[#E7D9FF]"
                                    : selectedLesson.page.fileName
                                      ? "bg-[#D7FF00]/15 text-[#D7FF00]"
                                      : "bg-white/10 text-white/55"
                                }`}
                              >
                                {uploadingLessonId === selectedLesson.page.id
                                  ? "Uploading..."
                                  : selectedLesson.page.fileName
                                    ? "File siap"
                                    : "Belum ada file"}
                              </span>
                            </div>

                            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-white transition hover:border-[#D7FF00] hover:bg-[#D7FF00] hover:text-[#101010]">
                              <span>
                                {selectedLesson.page.fileName ? "Ganti File" : "Choose File"}
                              </span>
                              <input
                                key={`${selectedLesson.page.id}-${selectedLesson.page.contentType}`}
                                type="file"
                                accept={getFileAccept(selectedLesson.page.contentType)}
                                className="sr-only"
                                disabled={uploadingLessonId === selectedLesson.page.id}
                                onChange={(event) =>
                                  handleLessonFileChange(event.target.files?.[0] ?? null)
                                }
                              />
                            </label>
                          </div>

                          <div className="mt-2 space-y-1 rounded-lg border border-white/5 bg-white/[0.03] px-3 py-2 text-[11px] text-white/60">
                            <p className="truncate">
                              <span className="font-semibold text-white/85">File:</span>{" "}
                              {selectedLesson.page.fileName ?? "Belum ada file dipilih."}
                            </p>
                            {selectedLesson.page.contentUrl ? (
                              <p className="truncate">
                                <span className="font-semibold text-white/85">CDN:</span>{" "}
                                <a
                                  href={selectedLesson.page.contentUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-[#D7FF00]/85 hover:underline"
                                >
                                  {selectedLesson.page.contentUrl}
                                </a>
                              </p>
                            ) : null}
                          </div>
                        </div>

                        {/* Compact Description */}
                        <label className="grid gap-1">
                          <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-white/55">
                            Lesson Description
                          </span>
                          <textarea
                            value={selectedLesson.page.textContent}
                            onChange={(event) => handleLessonTextChange(event.target.value)}
                            rows={3}
                            className="min-h-[84px] w-full rounded-xl border border-white/15 bg-[#0E0E12] px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-[#D7FF00]"
                            placeholder="Tulis deskripsi, catatan, atau instruksi lesson di sini..."
                          />
                        </label>

                        {/* Compact Save Footer */}
                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                          <p className="text-xs font-medium text-white/55">
                            {savingLessonId === selectedLesson.page.id
                              ? "Sedang menyimpan lesson ke backend..."
                              : selectedLesson.page.isDraft
                                ? "Draft lokal — klik Save Lesson untuk simpan ke database."
                                : selectedLesson.page.isReadyToSync
                                  ? "Tersinkron dengan backend."
                                  : "Lesson belum diubah."}
                          </p>
                          <button
                            type="button"
                            onClick={handleSaveLessonDraft}
                            disabled={
                              savingLessonId === selectedLesson.page.id ||
                              uploadingLessonId === selectedLesson.page.id
                            }
                            className="rounded-full bg-[#D7FF00] px-5 py-2 text-xs font-extrabold text-[#101010] transition hover:brightness-110 disabled:cursor-wait disabled:opacity-60"
                          >
                            {savingLessonId === selectedLesson.page.id
                              ? "Saving..."
                              : "Save Lesson"}
                          </button>
                        </div>
                      </div>
                    )}
                  </section>
                </div>

                <aside className="rounded-2xl border border-white/10 bg-[#141418] p-3.5">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleAddChapter}
                      className="rounded-full bg-[#D7FF00] px-3.5 py-1.5 text-xs font-extrabold text-[#101010] transition hover:brightness-110"
                    >
                      + Add Chapter
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!chapters.length) {
                          handleAddChapter();
                          return;
                        }
                        handleAddPage(chapters[chapters.length - 1].id);
                      }}
                      className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-bold text-white transition hover:border-white/35 hover:bg-white/10"
                    >
                      + Add Page
                    </button>
                  </div>

                  <div className="mt-3 max-h-[680px] space-y-3 overflow-y-auto pr-1">
                    {!chapters.length ? (
                      <div className="rounded-xl border border-dashed border-white/15 bg-[#0E0E12] px-3 py-5 text-center text-xs text-white/50">
                        {FALLBACK_EMPTY_CHAPTER_MESSAGE}
                      </div>
                    ) : null}

                    {chapters.map((chapter) => (
                      <div
                        key={chapter.id}
                        className="rounded-xl border border-white/10 bg-[#0E0E12] p-3"
                      >
                        <div className="flex items-start justify-between gap-1.5">
                          <div className="flex min-w-0 flex-1 items-start gap-1.5">
                            <GripVertical size={14} className="mt-1.5 shrink-0 text-white/35" />
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <input
                                  value={chapter.title}
                                  onChange={(event) =>
                                    handleChapterTitleChange(chapter.id, event.target.value)
                                  }
                                  onKeyDown={(event) => {
                                    if (event.key === "Enter") {
                                      event.preventDefault();
                                      handleSaveChapterDraft(chapter.id);
                                      event.currentTarget.blur();
                                    }
                                  }}
                                  onBlur={() => {
                                    if (autoFocusChapterId === chapter.id) {
                                      setAutoFocusChapterId(null);
                                    }
                                  }}
                                  autoFocus={autoFocusChapterId === chapter.id}
                                  disabled={savingChapterId === chapter.id}
                                  className="w-full rounded-lg border border-transparent bg-transparent px-1.5 py-0.5 text-sm font-extrabold text-white outline-none transition focus:border-[#D7FF00]/50 focus:bg-white/5 disabled:opacity-60"
                                  placeholder="Masukkan judul chapter"
                                />
                                {chapter.isDraft ? (
                                  <span className="rounded-full bg-amber-400/15 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-300">
                                    Draft
                                  </span>
                                ) : chapter.isReadyToSync && !chapter.persistedId ? (
                                  <span className="rounded-full bg-[#D7FF00]/15 px-2 py-0.5 text-[10px] font-bold uppercase text-[#D7FF00]">
                                    Ready
                                  </span>
                                ) : null}
                              </div>
                              <p className="mt-0.5 px-1.5 text-[10px] text-white/40">
                                moduleId: {chapter.persistedId ?? "draft"}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteChapter(chapter.id)}
                            className="rounded-lg p-1 text-white/40 transition hover:bg-red-500/15 hover:text-red-400"
                            aria-label={`Delete ${chapter.title}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>

                        <div className="mt-2.5 space-y-1.5">
                          {chapter.pages.map((page) => {
                            const isSelected = page.id === selectedLessonId;
                            return (
                              <button
                                key={page.id}
                                type="button"
                                onClick={() => setSelectedLessonId(page.id)}
                                className={`block w-full rounded-lg border px-2.5 py-2 text-left transition ${
                                  isSelected
                                    ? "border-[#D7FF00]/60 bg-[#D7FF00]/10"
                                    : "border-white/10 bg-white/[0.03] hover:border-white/25"
                                }`}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0 flex-1">
                                    <p className="truncate text-xs font-bold text-white">
                                      {page.title}
                                    </p>
                                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] text-white/50">
                                      <span>{getLessonTypeLabel(page.contentType)}</span>
                                      {page.isDraft ? (
                                        <span className="rounded-full bg-amber-400/15 px-1.5 py-0.5 text-[9px] font-bold text-amber-300">
                                          Draft
                                        </span>
                                      ) : null}
                                    </div>
                                  </div>
                                  <span
                                    role="button"
                                    tabIndex={0}
                                    onClick={(event) => {
                                      event.stopPropagation();
                                      handleDeletePage(chapter.id, page.id);
                                    }}
                                    onKeyDown={(event) => {
                                      if (event.key === "Enter" || event.key === " ") {
                                        event.preventDefault();
                                        handleDeletePage(chapter.id, page.id);
                                      }
                                    }}
                                    className="rounded-md p-1 text-white/35 transition hover:bg-red-500/15 hover:text-red-400"
                                    aria-label={`Delete ${page.title}`}
                                  >
                                    <Trash2 size={13} />
                                  </span>
                                </div>
                              </button>
                            );
                          })}
                        </div>

                        <div className="mt-2.5 flex items-center justify-between border-t border-white/10 pt-2">
                          <button
                            type="button"
                            onClick={() => handleAddPage(chapter.id)}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#D7FF00] transition hover:underline"
                          >
                            <Plus size={13} />
                            Add Page
                          </button>
                          <span className="text-[10px] text-white/35">
                            {savingChapterId === chapter.id ? "Menyimpan..." : "Enter = simpan"}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </aside>
              </div>
            </div>
            )}
          </div>
        </section>
      </section>
    </main>
  );
}





















