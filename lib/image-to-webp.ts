export type ConvertToWebpOptions = {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
};

const CONVERTIBLE_IMAGE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
]);

function toWebpFilename(originalName: string): string {
  const trimmed = originalName.trim() || "image";
  const base = trimmed.replace(/\.[^.]+$/, "");
  return `${base}.webp`;
}

/**
 * Converts PNG/JPG (or oversized WebP) files to lightweight WebP in the browser
 * before uploading. Leaves videos, GIFs, and SVGs untouched.
 */
export async function convertImageToWebp(
  file: File,
  options: ConvertToWebpOptions = {}
): Promise<{ file: File; converted: boolean; originalBytes: number; finalBytes: number }> {
  const originalBytes = file.size;
  const mime = (file.type || "").toLowerCase();

  if (
    typeof window === "undefined" ||
    !CONVERTIBLE_IMAGE_TYPES.has(mime)
  ) {
    return { file, converted: false, originalBytes, finalBytes: originalBytes };
  }

  const maxWidth = options.maxWidth ?? 1600;
  const maxHeight = options.maxHeight ?? 1600;
  const quality = options.quality ?? 0.84;

  try {
    const objectUrl = URL.createObjectURL(file);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error("Gagal membaca gambar."));
        el.src = objectUrl;
      });

      const srcW = img.naturalWidth || img.width;
      const srcH = img.naturalHeight || img.height;
      if (!srcW || !srcH) {
        return { file, converted: false, originalBytes, finalBytes: originalBytes };
      }

      // Skip already-compact WebP that fits within dimensions
      if (mime === "image/webp" && srcW <= maxWidth && srcH <= maxHeight && file.size <= 350 * 1024) {
        return { file, converted: false, originalBytes, finalBytes: originalBytes };
      }

      const scale = Math.min(1, maxWidth / srcW, maxHeight / srcH);
      const targetW = Math.max(1, Math.round(srcW * scale));
      const targetH = Math.max(1, Math.round(srcH * scale));

      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        return { file, converted: false, originalBytes, finalBytes: originalBytes };
      }

      ctx.drawImage(img, 0, 0, targetW, targetH);

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/webp", quality)
      );

      if (!blob || blob.type !== "image/webp") {
        return { file, converted: false, originalBytes, finalBytes: originalBytes };
      }

      // If input was already WebP and re-encoding made it larger, keep original
      if (mime === "image/webp" && blob.size >= file.size) {
        return { file, converted: false, originalBytes, finalBytes: originalBytes };
      }

      const webpFile = new File([blob], toWebpFilename(file.name), {
        type: "image/webp",
        lastModified: Date.now(),
      });

      return {
        file: webpFile,
        converted: true,
        originalBytes,
        finalBytes: webpFile.size,
      };
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  } catch {
    return { file, converted: false, originalBytes, finalBytes: originalBytes };
  }
}
