import type { DirectoryNode } from '../types';

declare global {
  interface Window {
    showDirectoryPicker?: (options?: {
      id?: string;
      mode?: 'read' | 'readwrite';
      startIn?: FileSystemHandle | string;
    }) => Promise<FileSystemDirectoryHandle>;
  }
}

export function hasFileSystemAccess(): boolean {
  return typeof window.showDirectoryPicker === 'function';
}

export async function pickDirectory(
  mode: 'read' | 'readwrite',
): Promise<FileSystemDirectoryHandle | null> {
  if (!window.showDirectoryPicker) {
    throw new Error('File System Access API is unavailable');
  }
  try {
    return await window.showDirectoryPicker({ mode });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') return null;
    throw err;
  }
}

export function countDirectoryFiles(node: DirectoryNode): number {
  let count = 0;
  for (const child of node.children) {
    if (child.kind === 'file') count += 1;
    else count += countDirectoryFiles(child);
  }
  return count;
}