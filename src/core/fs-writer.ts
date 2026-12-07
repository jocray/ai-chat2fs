/**
 * Writes parsed files directly into a user-chosen directory using the
 * File System Access API. Every file's parent chain is created on demand,
 * so users never have to pre-create folders manually.
 */

import type { ParsedFile, WriteResult } from '../types';

interface WriteOptions {
  onProgress?: (info: { path: string; index: number; total: number }) => void;
}

async function ensureFileHandle(
  root: FileSystemDirectoryHandle,
  path: string,
): Promise<FileSystemFileHandle> {
  const parts = path.split('/').filter(Boolean);
  if (parts.length === 0) throw new Error(`Invalid path: ${path}`);
  const fileName = parts.pop() as string;
  let dir = root;
  for (const part of parts) {
    dir = await dir.getDirectoryHandle(part, { create: true });
  }
  return dir.getFileHandle(fileName, { create: true });
}

async function writeSingleFile(
  root: FileSystemDirectoryHandle,
  path: string,
  content: string,
): Promise<void> {
  const handle = await ensureFileHandle(root, path);
  const writable = await handle.createWritable();
  try {
    await writable.write(content);
  } finally {
    await writable.close();
  }
}

/**
 * Writes the selected {@link ParsedFile}s into `root`.
 * Non-selected files are silently skipped.
 */
export async function writeFilesToDirectory(
  root: FileSystemDirectoryHandle,
  files: ParsedFile[],
  options: WriteOptions = {},
): Promise<WriteResult> {
  const selected = files.filter((f) => f.selected);
  const total = selected.length;
  const result: WriteResult = { written: 0, skipped: 0, errors: [] };

  let index = 0;
  for (const file of selected) {
    index++;
    options.onProgress?.({ path: file.path, index, total });
    try {
      await writeSingleFile(root, file.path, file.content);
      result.written++;
    } catch (err) {
      result.skipped++;
      result.errors.push({
        path: file.path,
        message: err instanceof Error ? err.message : String(err),
      });
    }
  }

  return result;
}