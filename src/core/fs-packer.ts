/**
 * Reads a user-selected directory recursively (respecting ignore rules)
 * and packs every text file into a single prompt-friendly payload.
 */
import type { DirectoryNode, FileNode } from '../types';
import { shouldIgnoreDirectory, shouldIgnoreFile, languageFromPath } from './ignore';

const DEFAULT_MAX_FILE_SIZE = 1024 * 1024; // 1 MiB per file

interface PackOptions {
  /** Skip files larger than this (in bytes). Default: 1 MiB. */
  maxFileSize?: number;
  /** Called after each file is read. */
  onProgress?: (info: { path: string; index: number; total: number }) => void;
}

interface CollectedFile {
  path: string;
  content: string;
}

async function listEntries(handle: FileSystemDirectoryHandle): Promise<Array<[string, FileSystemHandle]>> {
  const out: Array<[string, FileSystemHandle]> = [];
  // `entries()` is part of the File System Access spec but may be missing from
  // older TypeScript DOM libs, so we safely cast here.
  const iterator = (handle as unknown as {
    entries(): AsyncIterableIterator<[string, FileSystemHandle]>;
  }).entries();
  for await (const entry of iterator) {
    out.push(entry);
  }
  return out;
}

export async function readDirectoryRecursive(
  root: FileSystemDirectoryHandle,
  onProgress?: (info: { path: string; index: number; total: number }) => void,
): Promise<DirectoryNode> {
  const node: DirectoryNode = {
    name: root.name,
    kind: 'directory',
    children: [],
  };

  let index = 0;
  await walk(root, node, () => {
    index++;
    onProgress?.({ path: node.name, index, total: 0 });
  });

  sortChildren(node);
  return node;
}

async function walk(
  handle: FileSystemDirectoryHandle,
  parent: DirectoryNode,
  onFile: () => void,
): Promise<void> {
  const entries = await listEntries(handle);

  for (const [name, childHandle] of entries) {
    if (childHandle.kind === 'directory') {
      if (shouldIgnoreDirectory(name)) continue;

      const subNode: DirectoryNode = {
        name,
        kind: 'directory',
        children: [],
      };

      await walk(childHandle as FileSystemDirectoryHandle, subNode, onFile);
      sortChildren(subNode);
      parent.children.push(subNode);
    } else {
      if (shouldIgnoreFile(name)) continue;

      parent.children.push({
        name,
        kind: 'file',
        handle: childHandle as FileSystemFileHandle,
      });
      onFile();
    }
  }
}

function sortChildren(node: DirectoryNode): void {
  node.children.sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === 'directory' ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
}

async function collectFiles(
  node: DirectoryNode,
  basePath: string,
  out: CollectedFile[],
  maxSize: number,
  onProgress?: (info: { path: string; index: number; total: number }) => void,
): Promise<void> {
  for (const child of node.children) {
    const path = basePath ? `${basePath}/${child.name}` : child.name;

    if (child.kind === 'file') {
      const fileNode = child as FileNode;
      try {
        const file = await fileNode.handle.getFile();
        if (file.size > maxSize) continue;
        const content = await file.text();
        out.push({ path, content });
        onProgress?.({ path, index: out.length, total: 0 });
      } catch (err) {
        console.warn(`Failed to read ${path}`, err);
      }
    } else {
      await collectFiles(child, path, out, maxSize, onProgress);
    }
  }
}

function renderTree(node: DirectoryNode): string {
  const lines: string[] = [`${node.name}/`];
  renderChildren(node.children, '  ', lines);
  return lines.join('\n');
}

function renderChildren(children: DirectoryNode['children'], prefix: string, lines: string[]): void {
  children.forEach((child, i) => {
    const isLast = i === children.length - 1;
    const connector = isLast ? '└── ' : '├── ';
    const suffix = child.kind === 'directory' ? '/' : '';
    lines.push(`${prefix}${connector}${child.name}${suffix}`);

    if (child.kind === 'directory') {
      renderChildren(child.children, prefix + (isLast ? '    ' : '│   '), lines);
    }
  });
}

function fenceForPath(path: string): string {
  const lang = languageFromPath(path);
  return '```' + (lang === 'text' ? '' : lang);
}

export async function packFilesAsMarkdown(
  root: DirectoryNode,
  options: PackOptions = {},
): Promise<string> {
  const maxSize = options.maxFileSize ?? DEFAULT_MAX_FILE_SIZE;
  const files: CollectedFile[] = [];
  await collectFiles(root, '', files, maxSize, options.onProgress);

  const out: string[] = [];
  out.push(`# Project: ${root.name}`);
  out.push('');
  out.push('## File tree');
  out.push('');
  out.push('```');
  out.push(renderTree(root));
  out.push('```');
  out.push('');
  out.push('## Files');
  out.push('');

  for (const file of files) {
    out.push(`### ${file.path}`);
    out.push('');
    out.push(fenceForPath(file.path));
    out.push(file.content.replace(/\n+$/, ''));
    out.push('```');
    out.push('');
  }

  return out.join('\n');
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeXmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export async function packFilesAsXml(
  root: DirectoryNode,
  options: PackOptions = {},
): Promise<string> {
  const maxSize = options.maxFileSize ?? DEFAULT_MAX_FILE_SIZE;
  const files: CollectedFile[] = [];
  await collectFiles(root, '', files, maxSize, options.onProgress);

  const out: string[] = [];
  out.push('<project>');
  out.push(`  <name>${escapeXml(root.name)}</name>`);
  out.push('  <tree>');
  out.push(escapeXml(renderTree(root)));
  out.push('  </tree>');
  out.push('  <files>');

  for (const file of files) {
    out.push(`    <file path="${escapeXmlAttr(file.path)}">`);
    out.push(escapeXml(file.content.replace(/\n+$/, '')));
    out.push('    </file>');
  }

  out.push('  </files>');
  out.push('</project>');

  return out.join('\n');
}