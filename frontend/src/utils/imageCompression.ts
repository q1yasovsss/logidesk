import imageCompression from 'browser-image-compression';

/**
 * Compresses driver documents and CMR photos in browser before upload (§3.2: max 1200px, ~200-300 KB).
 */
export async function compressDocumentImage(file: File): Promise<File> {
  if (!file.type.startsWith('image/')) {
    return file;
  }

  // Skip compression if already under 240 KB
  if (file.size <= 240 * 1024) {
    return file;
  }

  try {
    const compressedBlob = await imageCompression(file, {
      maxSizeMB: 0.28,
      maxWidthOrHeight: 1200,
      useWebWorker: true,
      initialQuality: 0.82,
    });

    return new File([compressedBlob], file.name, {
      type: compressedBlob.type || file.type,
      lastModified: Date.now(),
    });
  } catch {
    return file;
  }
}

export function fileToDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Fayl oxuna bilmədi.'));
    reader.readAsDataURL(file);
  });
}

export async function dataUrlToFile(dataUrl: string, fileName: string): Promise<File> {
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  return new File([blob], fileName, { type: blob.type || 'image/jpeg' });
}
