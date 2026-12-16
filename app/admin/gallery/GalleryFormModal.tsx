"use client";

import { useEffect, useState } from "react";
import { Upload } from "lucide-react";
import { toast } from "sonner";
import { getCsrfToken } from "@/lib/csrf";
import type { GalleryItem } from "./types";

type Props = {
  open: boolean;
  item?: GalleryItem | null;
  onClose: () => void;
  onSuccess: () => void;
};

export default function GalleryFormModal({
  open,
  item,
  onClose,
  onSuccess,
}: Props) {
  const isEditMode = Boolean(item);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Motion Graphics");
  const [styleTag, setStyleTag] = useState("");
  const [mediaType, setMediaType] = useState<"image" | "video">("image");
  const [previewUrl, setPreviewUrl] = useState("");
  const [b2FileId, setB2FileId] = useState<string | null>(null);
  const [b2FileName, setB2FileName] = useState<string | null>(null);
  const [b2BucketId, setB2BucketId] = useState<string | null>(null);
  const [promptText, setPromptText] = useState("");
  const [notes, setNotes] = useState("");
  const [position, setPosition] = useState("1");
  const [isPreview, setIsPreview] = useState(false);
  const [isPublished, setIsPublished] = useState(true);

  useEffect(() => {
    if (!open) return;

    if (item) {
      setTitle(item.title);
      setCategory(item.category);
      setStyleTag(item.style_tag ?? "");
      setMediaType(item.media_type);
      setPreviewUrl(item.preview_url);
      setB2FileId(item.b2_file_id);
      setB2FileName(item.b2_file_name);
      setB2BucketId(item.b2_bucket_id);
      setPromptText(item.prompt_text);
      setNotes(item.notes ?? "");
      setPosition(String(item.position ?? 1));
      setIsPreview(item.is_preview);
      setIsPublished(item.is_published);
      return;
    }

    setTitle("");
    setCategory("Motion Graphics");
    setStyleTag("");
    setMediaType("image");
    setPreviewUrl("");
    setB2FileId(null);
    setB2FileName(null);
    setB2BucketId(null);
    setPromptText("");
    setNotes("");
    setPosition("1");
    setIsPreview(false);
    setIsPublished(true);
  }, [open, item]);

  const handleUploadMedia = async (file: File) => {
    setUploading(true);
    try {
      const apiBaseUrl =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
        "http://localhost:4000";

      const formData = new FormData();
      formData.append("media", file);
      formData.append("category", category.trim() || "general");

      const res = await fetch(`${apiBaseUrl}/api/v1/gallery/upload`, {
        method: "POST",
        credentials: "include",
        headers: {
          "x-csrf-token": getCsrfToken(),
        },
        body: formData,
      });

      const json = (await res.json()) as {
        ok: boolean;
        message?: string;
        data?: {
          media_type: "image" | "video";
          preview_url: string;
          file_id: string;
          file_name: string;
          bucket_id: string;
        };
      };

      if (!res.ok || !json.ok || !json.data) {
        toast.error(json?.message ?? "Gagal upload preview ke Backblaze.");
        return;
      }

      setMediaType(json.data.media_type);
      setPreviewUrl(json.data.preview_url);
      setB2FileId(json.data.file_id);
      setB2FileName(json.data.file_name);
      setB2BucketId(json.data.bucket_id);
      toast.success("Preview berhasil diupload ke Backblaze.");
    } catch (error) {
      console.error(error);
      toast.error("Terjadi error saat upload preview.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || uploading) return;

    if (!title.trim() || !category.trim() || !previewUrl.trim() || !promptText.trim()) {
      toast.error("Title, Category, Preview URL, dan Prompt wajib diisi.");
      return;
    }

    setSubmitting(true);
    try {
      const apiBaseUrl =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
        "http://localhost:4000";

      const endpoint = isEditMode
        ? `${apiBaseUrl}/api/v1/gallery/${item?.id}`
        : `${apiBaseUrl}/api/v1/gallery`;

      const res = await fetch(endpoint, {
        method: isEditMode ? "PATCH" : "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "x-csrf-token": getCsrfToken(),
        },
        body: JSON.stringify({
          title: title.trim(),
          category: category.trim(),
          style_tag: styleTag.trim() || null,
          media_type: mediaType,
          preview_url: previewUrl.trim(),
          b2_file_id: b2FileId,
          b2_file_name: b2FileName,
          b2_bucket_id: b2BucketId,
          prompt_text: promptText.trim(),
          notes: notes.trim() || null,
          position: Math.max(1, Number(position) || 1),
          is_preview: isPreview,
          is_published: isPublished,
        }),
      });

      const json = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !json.ok) {
        toast.error(json?.message ?? "Gagal menyimpan item galeri.");
        return;
      }

      toast.success(
        isEditMode
          ? "Item galeri berhasil diperbarui."
          : "Item galeri berhasil ditambahkan."
      );
      onSuccess();
      onClose();
    } catch (error) {
      console.error(error);
      toast.error("Terjadi error saat menyimpan item galeri.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="dashboard-shell fixed inset-0 z-50 flex items-center justify-center px-4 py-6"
      role="dialog"
      aria-modal="true"
    >
      <button
        type="button"
        aria-label="Close modal"
        className="absolute inset-0 bg-[#111111]/55 backdrop-blur-[2px]"
        onClick={() => !submitting && !uploading && onClose()}
      />

      <div className="relative max-h-[calc(100dvh-2rem)] w-full max-w-2xl overflow-y-auto rounded-3xl border-2 border-[#111111] bg-white text-[#111111] shadow-[6px_6px_0px_#111111]">
        <div className="sticky top-0 z-10 flex items-start justify-between border-b border-[#111111]/12 bg-white p-5">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#FF5C28]">
              GALERI PROMPT
            </p>
            <h3 className="mt-1 text-xl font-extrabold text-[#111111]">
              {isEditMode ? "Edit Gaya & Prompt" : "Tambah Gaya & Prompt Baru"}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting || uploading}
            className="rounded-full border border-[#111111]/15 px-3 py-1.5 text-xs font-bold text-[#111111] hover:border-[#111111] disabled:opacity-40"
          >
            Close
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="grid gap-1.5">
              <span className="text-xs font-bold text-[#52524C]">Judul Gaya</span>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Kinetic Typography Bold"
                className="w-full rounded-xl border border-white/15 bg-[#0E0E13] px-3.5 py-2.5 text-sm text-[#F5F5F5] outline-none placeholder:text-[#71717A] focus:border-[#D7FF00]"
              />
            </label>

            <label className="grid gap-1.5">
              <span className="text-xs font-bold text-[#52524C]">Kategori</span>
              <input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Motion Graphics / Motion 3D / Blender"
                className="w-full rounded-xl border border-white/15 bg-[#0E0E13] px-3.5 py-2.5 text-sm text-[#F5F5F5] outline-none placeholder:text-[#71717A] focus:border-[#D7FF00]"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <label className="grid gap-1.5">
              <span className="text-xs font-bold text-[#52524C]">
                Style Tag (opsional)
              </span>
              <input
                value={styleTag}
                onChange={(e) => setStyleTag(e.target.value)}
                placeholder="Contoh: Reels 9:16"
                className="w-full rounded-xl border border-white/15 bg-[#0E0E13] px-3.5 py-2.5 text-sm text-[#F5F5F5] outline-none placeholder:text-[#71717A] focus:border-[#D7FF00]"
              />
            </label>

            <label className="grid gap-1.5">
              <span className="text-xs font-bold text-[#52524C]">Tipe Media</span>
              <select
                value={mediaType}
                onChange={(e) =>
                  setMediaType(e.target.value as "image" | "video")
                }
                className="w-full rounded-xl border border-white/15 bg-[#0E0E13] px-3.5 py-2.5 text-sm text-[#F5F5F5] outline-none placeholder:text-[#71717A] focus:border-[#D7FF00]"
              >
                <option value="image">Image</option>
                <option value="video">Video</option>
              </select>
            </label>

            <label className="grid gap-1.5">
              <span className="text-xs font-bold text-[#52524C]">Urutan</span>
              <input
                type="number"
                min={1}
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#0E0E13] px-3.5 py-2.5 text-sm text-[#F5F5F5] outline-none placeholder:text-[#71717A] focus:border-[#D7FF00]"
              />
            </label>
          </div>

          <div className="rounded-2xl border border-[#111111]/15 bg-[#F7F6F2] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#111111]">
                Preview Media (Upload ke Backblaze atau tempel URL)
              </span>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#111111] bg-[#111111] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#FF5C28] hover:border-[#FF5C28]">
                <Upload size={13} />
                {uploading ? "Uploading..." : "Upload Gambar/Video"}
                <input
                  type="file"
                  accept="image/*,video/mp4,video/webm,video/quicktime"
                  className="hidden"
                  disabled={uploading}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleUploadMedia(f);
                    e.currentTarget.value = "";
                  }}
                />
              </label>
            </div>
            <input
              value={previewUrl}
              onChange={(e) => setPreviewUrl(e.target.value)}
              placeholder="https://..."
              className="mt-3 w-full rounded-xl border border-white/15 bg-[#0E0E13] px-3.5 py-2 text-sm text-[#F5F5F5] outline-none placeholder:text-[#71717A] focus:border-[#D7FF00]"
            />
          </div>

          <label className="grid gap-1.5">
            <span className="text-xs font-bold text-[#52524C]">
              Teks Prompt (siap disalin member)
            </span>
            <textarea
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
              rows={5}
              placeholder="Tulis prompt lengkap di sini..."
              className="w-full rounded-xl border border-white/15 bg-[#0E0E13] px-3.5 py-2.5 font-mono text-xs text-[#F5F5F5] outline-none placeholder:text-[#71717A] focus:border-[#D7FF00]"
            />
          </label>

          <label className="grid gap-1.5">
            <span className="text-xs font-bold text-[#52524C]">
              Catatan / Tips (opsional)
            </span>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="Tips rasio aspek, model AI, atau pengaturan tambahan..."
              className="w-full rounded-xl border border-white/15 bg-[#0E0E13] px-3.5 py-2.5 text-sm text-[#F5F5F5] outline-none placeholder:text-[#71717A] focus:border-[#D7FF00]"
            />
          </label>

          <div className="flex flex-wrap items-center gap-6 pt-1">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-[#111111]">
              <input
                type="checkbox"
                checked={isPreview}
                onChange={(e) => setIsPreview(e.target.checked)}
                className="h-4 w-4 accent-[#FF5C28]"
              />
              Buka sebagai teaser gratis (tanpa login)
            </label>

            <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-[#111111]">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="h-4 w-4 accent-[#FF5C28]"
              />
              Published
            </label>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-[#111111]/10 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting || uploading}
              className="rounded-full border border-[#111111]/20 px-4 py-2 text-sm font-bold text-[#111111] hover:border-[#111111]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || uploading}
              className="rounded-full border-2 border-[#111111] bg-[#FF5C28] px-5 py-2 text-sm font-extrabold text-white shadow-[3px_3px_0px_#111111] transition hover:bg-[#E24A19] disabled:opacity-50"
            >
              {submitting
                ? "Menyimpan..."
                : isEditMode
                  ? "Update Gaya"
                  : "Simpan Gaya"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
