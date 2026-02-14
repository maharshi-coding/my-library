import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(date));
}

export function getReadingPercentage(pagesRead: number, totalPages: number) {
  if (!totalPages || totalPages === 0) return 0;
  return Math.round((pagesRead / totalPages) * 100);
}

// Nicely formatted status labels from enum values like "WANT_TO_READ"
export function formatBookStatus(status?: string | null) {
  if (!status) return '';
  const normalized = status.toUpperCase();
  switch (normalized) {
    case 'WANT_TO_READ':
      return 'Want to read';
    case 'READING':
      return 'Reading';
    case 'COMPLETED':
      return 'Completed';
    default:
      return normalized
        .toLowerCase()
        .split('_')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
  }
}

/**
 * Build a full URL to a file stored on the backend.
 *
 * The backend stores uploaded files with paths like `/uploads/<filename>`,
 * but files are actually served from the `/api/upload/file/:filename` route.
 *
 * This helper converts:
 *   `/uploads/123-file.pdf` -> `${BACKEND_URL}/api/upload/file/123-file.pdf`
 *
 * If the path is already an absolute URL (starts with http), it is returned unchanged.
 */
export function getBackendFileUrl(filePath?: string | null) {
  if (!filePath) return '';

  // If it's already an absolute URL (e.g. Google Books, Cloudinary), just return it
  if (filePath.startsWith('http://') || filePath.startsWith('https://')) {
    return filePath;
  }

  const backendBase = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';

  // Handle paths stored as `/uploads/<filename>`
  if (filePath.startsWith('/uploads/')) {
    const filename = filePath.split('/').pop();
    if (!filename) return '';
    return `${backendBase}/api/upload/file/${filename}`;
  }

  // Fallback: treat as a relative path on the backend
  return `${backendBase}${filePath}`;
}

