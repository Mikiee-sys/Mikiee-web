export interface ProcessedLocalPhoto {
  blob: Blob;
  mimeType: string;
  size: number;
}

const DEFAULT_MAX_DIMENSION = 1600;
const DEFAULT_QUALITY = 0.82;

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("image_decode_failed"));
    img.src = src;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

/**
 * 浏览器端压缩图片并经由 Canvas 重绘剥离 EXIF/GPS 等元数据。
 * 优先导出 WebP；若浏览器不支持则回退 JPEG。
 */
export async function compressAndStripPhoto(
  file: File,
  options?: { maxDimension?: number; quality?: number },
): Promise<ProcessedLocalPhoto> {
  const maxDimension = options?.maxDimension ?? DEFAULT_MAX_DIMENSION;
  const quality = options?.quality ?? DEFAULT_QUALITY;

  if (typeof document === "undefined" || typeof URL === "undefined") {
    return { blob: file, mimeType: file.type || "application/octet-stream", size: file.size };
  }

  const tempUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(tempUrl);
    const width = img.naturalWidth || img.width;
    const height = img.naturalHeight || img.height;
    if (width <= 0 || height <= 0) {
      return {
        blob: file,
        mimeType: file.type || "application/octet-stream",
        size: file.size,
      };
    }

    const scale = Math.min(1, maxDimension / Math.max(width, height));
    const targetWidth = Math.max(1, Math.round(width * scale));
    const targetHeight = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return {
        blob: file,
        mimeType: file.type || "application/octet-stream",
        size: file.size,
      };
    }

    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    const webpBlob = await canvasToBlob(canvas, "image/webp", quality);
    if (webpBlob && webpBlob.type === "image/webp") {
      return { blob: webpBlob, mimeType: webpBlob.type, size: webpBlob.size };
    }

    const jpegBlob = await canvasToBlob(canvas, "image/jpeg", quality);
    if (jpegBlob) {
      return { blob: jpegBlob, mimeType: jpegBlob.type, size: jpegBlob.size };
    }

    return {
      blob: file,
      mimeType: file.type || "application/octet-stream",
      size: file.size,
    };
  } catch {
    return {
      blob: file,
      mimeType: file.type || "application/octet-stream",
      size: file.size,
    };
  } finally {
    URL.revokeObjectURL(tempUrl);
  }
}
