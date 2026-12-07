/**
 * Fallback archiver for browsers without File System Access API support
 * (Firefox, Safari, ...). Wraps JSZip and triggers a browser download.
 */

import JSZip from 'jszip';
import type { ParsedFile } from '../types';

/** Builds a `.zip` blob from the selected files. */
export async function createZipFromFiles(files: ParsedFile[]): Promise<Blob> {
  const zip = new JSZip();
  for (const file of files) {
    if (!file.selected) continue;
    zip.file(file.path, file.content);
  }
  return zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });
}

/** Triggers a browser download for the given blob. */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}