/**
 * Shared type definitions for ai-chat2fs.
 */

/** A single file parsed from an AI reply (or staged for export). */
export interface ParsedFile {
  /** Unique identifier, stable for the current session. */
  id: string;
  /** Relative path, e.g. `src/core/parser.ts`. Always uses `/` separators. */
  path: string;
  /** Detected or inferred language (e.g. `typescript`, `python`). */
  language: string;
  /** Raw text content. */
  content: string;
  /** Whether the file is selected for writing / archiving. */
  selected: boolean;
}

/** A node in the file tree built from parsed files. */
export interface TreeNode {
  name: string;
  kind: 'file' | 'directory';
  /** Path of the node relative to the project root. */
  path: string;
  /** Populated only for directories. */
  children?: TreeNode[];
  /** Populated only for files. */
  file?: ParsedFile;
}

/** A node used when reading an actual directory from disk. */
export interface DirectoryNode {
  name: string;
  kind: 'directory';
  children: Array<DirectoryNode | FileNode>;
}

export interface FileNode {
  name: string;
  kind: 'file';
  handle: FileSystemFileHandle;
}

/** Output format for the `Folder -> Chat` mode. */
export type PackFormat = 'markdown' | 'xml';

/** Supported UI languages. */
export type Language = 'en' | 'ru';

/** Result of a write operation. */
export interface WriteResult {
  written: number;
  skipped: number;
  errors: Array<{ path: string; message: string }>;
}