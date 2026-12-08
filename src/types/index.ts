/**
 * Shared type definitions for ai-chat2fs.
 */

export interface ParsedFile {
  id: string;
  path: string;
  language: string;
  content: string;
  selected: boolean;
}

export interface TreeNode {
  name: string;
  kind: 'file' | 'directory';
  path: string;
  children?: TreeNode[];
  file?: ParsedFile;
}

export interface DirectoryNode {
  name: string;
  kind: 'directory';
  children: Array<DirectoryNode | FileNode>;
}

export interface FileNode {
  name: string;
  kind: 'file';
  handle?: FileSystemFileHandle;
  file?: File;
}

export type PackFormat = 'markdown' | 'xml';

export type Language = 'en' | 'ru';

export interface WriteResult {
  written: number;
  skipped: number;
  errors: Array<{ path: string; message: string }>;
}