/**
 * Reads a user-selected directory recursively (respecting ignore rules)
 * and packs every text file into a single prompt-friendly payload.
 * Supports both the File System Access API and a plain FileList fallback.
 */
import type { DirectoryNode, FileNode } from '../types';
import { shouldIgnoreDirectory, shouldIgnoreFile, languageFromPath } from './ignore';

const DEFAULT_MAX_FILE_SIZE = 1024 * 1024;

interface PackOptions {
  maxFileSize?: number;
  onProgress?: (info: { path: string; index: number; total: number }) => void;
}

interface FileListTreeOptions {
  maxFileSize?: number;
  rootName?: string;
}

interface CollectedFile {
  path: string;
  content: string;
}

async function listEntries(
  handle: FileSystemDirectoryHandle,
): Promise<Array<[string, FileSystemHandle]>> {
  const out: Array<[string, FileSystemHandle]> = [];
  const iterator = (
    handle as unknown as {
      entries(): AsyncIterableIterator<[string, FileSystemHandle]>;
    }
  ).entries();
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
      const subNode: DirectoryNode = { name, kind: 'directory', children: [] };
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

function sortTree(node: DirectoryNode): void {
  sortChildren(node);
  for (const child of node.children) {
    if (child.kind === 'directory') sortTree(child);
  }
}

function relativePathOf(file: File): string {
  const withRelativePath = file as File & { webkitRelativePath?: string };
  const relative = withRelativePath.webkitRelativePath;
  return relative && relative.trim().length > 0 ? relative : file.name;
}

function pathSegmentsOf(file: File): string[] {
  return relativePathOf(file)
    .split(/[\\/]+/)
    .filter((segment) => segment.length > 0 && segment !== '.' && segment !== '..');
}

function detectRootName(files: readonly File[]): string | null {
  for (const file of files) {
    const segments = pathSegmentsOf(file);
    if (segments.length > 1) return segments[0];
  }
  return null;
}

function ensureChildDirectory(parent: DirectoryNode, name: string): DirectoryNode {
  for (const child of parent.children) {
    if (child.kind === 'directory' && child.name === name) return child;
  }
  const created: DirectoryNode = { name, kind: 'directory', children: [] };
  parent.children.push(created);
  return created;
}

function pruneEmptyDirectories(node: DirectoryNode): void {
  const kept: Array<DirectoryNode | FileNode> = [];
  for (const child of node.children) {
    if (child.kind === 'directory') {
      pruneEmptyDirectories(child);
      if (child.children.length === 0) continue;
    }
    kept.push(child);
  }
  node.children = kept;
}

/**
 * Builds a virtual {@link DirectoryNode} from a `webkitdirectory` FileList,
 * applying exactly the same ignore rules and size limit as the native reader.
 */
export function buildTreeFromFileList(
  files: FileList | readonly File[],
  options: FileListTreeOptions = {},
): DirectoryNode {
  const maxSize = options.maxFileSize ?? DEFAULT_MAX_FILE_SIZE;
  const entries = Array.from(files);
  const rootName = options.rootName ?? detectRootName(entries) ?? 'project';
  const root: DirectoryNode = { name: rootName, kind: 'directory', children: [] };

  for (const file of entries) {
    let segments = pathSegmentsOf(file);
    if (segments.length > 1 && segments[0] === rootName) segments = segments.slice(1);
    if (segments.length === 0) continue;

    const fileName = segments[segments.length - 1];
    const directorySegments = segments.slice(0, -1);

    if (shouldIgnoreFile(fileName)) continue;
    if (file.size > maxSize) continue;
    if (directorySegments.some((segment) => shouldIgnoreDirectory(segment))) continue;

    let cursor = root;
    for (const segment of directorySegments) {
      cursor = ensureChildDirectory(cursor, segment);
    }
    if (cursor.children.some((child) => child.kind === 'file' && child.name === fileName)) continue;

    cursor.children.push({ name: fileName, kind: 'file', file });
  }

  pruneEmptyDirectories(root);
  sortTree(root);
  return root;
}

async function resolveFile(node: FileNode): Promise<File> {
  if (node.file) return node.file;
  if (node.handle) return node.handle.getFile();
  throw new Error(`No readable source for ${node.name}`);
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
      try {
        const file = await resolveFile(child);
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

function renderChildren(
  children: DirectoryNode['children'],
  prefix: string,
  lines: string[],
): void {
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

function fenceSequenceFor(content: string): string {
  let longestRun = 0;
  for (const match of content.matchAll(/`{3,}/g)) {
    longestRun = Math.max(longestRun, match[0].length);
  }
  return '`'.repeat(Math.max(3, longestRun + 1));
}

function languageSuffixFor(path: string): string {
  const language = languageFromPath(path);
  return language === 'text' ? '' : language;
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
    const body = file.content.replace(/\n+$/, '');
    const fence = fenceSequenceFor(body);
    out.push(`### ${file.path}`);
    out.push('');
    out.push(fence + languageSuffixFor(file.path));
    out.push(body);
    out.push(fence);
    out.push('');
  }

  return out.join('\n');
}

function escapeXml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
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