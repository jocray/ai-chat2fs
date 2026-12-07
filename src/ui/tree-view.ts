/**
 * Interactive file tree with per-file and per-folder selection,
 * collapsed folders and a click-to-preview callback.
 */

import type { ParsedFile, TreeNode } from '../types';

interface TreeViewOptions {
  onFileClick?: (file: ParsedFile) => void;
  onSelectionChange?: () => void;
}

function buildTree(files: ParsedFile[]): TreeNode {
  const root: TreeNode = { name: '', kind: 'directory', path: '', children: [] };
  for (const file of files) {
    const parts = file.path.split('/');
    let cursor = root;
    for (let i = 0; i < parts.length - 1; i++) {
      const part = parts[i];
      const partialPath = parts.slice(0, i + 1).join('/');
      let dir = (cursor.children ?? []).find(
        (c) => c.kind === 'directory' && c.name === part,
      );
      if (!dir) {
        dir = { name: part, kind: 'directory', path: partialPath, children: [] };
        cursor.children!.push(dir);
      }
      cursor = dir;
    }
    cursor.children!.push({
      name: parts[parts.length - 1],
      kind: 'file',
      path: file.path,
      file,
    });
  }
  sortTree(root);
  return root;
}

function sortTree(node: TreeNode): void {
  if (!node.children) return;
  node.children.sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === 'directory' ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
  for (const child of node.children) {
    if (child.kind === 'directory') sortTree(child);
  }
}

function collectFiles(node: TreeNode): ParsedFile[] {
  if (node.kind === 'file') return node.file ? [node.file] : [];
  const out: ParsedFile[] = [];
  for (const child of node.children ?? []) {
    out.push(...collectFiles(child));
  }
  return out;
}

export class FileTreeView {
  private readonly container: HTMLElement;
  private readonly options: TreeViewOptions;
  private files: ParsedFile[] = [];
  private root: TreeNode | null = null;
  private readonly collapsed = new Set<string>();

  constructor(container: HTMLElement, options: TreeViewOptions = {}) {
    this.container = container;
    this.options = options;
  }

  setFiles(files: ParsedFile[]): void {
    this.files = files;
    this.root = buildTree(files);
    this.collapsed.clear();
    this.render();
  }

  clear(): void {
    this.files = [];
    this.root = null;
    this.container.innerHTML = '';
  }

  selectAll(selected: boolean): void {
    for (const file of this.files) file.selected = selected;
    this.render();
    this.options.onSelectionChange?.();
  }

  getSelectedCount(): number {
    return this.files.filter((f) => f.selected).length;
  }

  getTotalCount(): number {
    return this.files.length;
  }

  private render(): void {
    this.container.innerHTML = '';
    if (!this.root || (this.root.children ?? []).length === 0) return;
    this.container.appendChild(this.renderNode(this.root, 0));
  }

  private renderNode(node: TreeNode, depth: number): HTMLElement {
    return node.kind === 'directory' ? this.renderDirectory(node, depth) : this.renderFile(node, depth);
  }

  private renderFile(node: TreeNode, depth: number): HTMLElement {
    const file = node.file!;
    const row = document.createElement('div');
    row.className = 'tree-row tree-file';
    row.style.paddingLeft = `${depth * 16 + 24}px`;
    row.tabIndex = 0;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'tree-checkbox';
    checkbox.checked = file.selected;
    checkbox.addEventListener('change', () => {
      file.selected = checkbox.checked;
      this.options.onSelectionChange?.();
    });
    row.appendChild(checkbox);

    const label = document.createElement('span');
    label.className = 'tree-label';
    label.textContent = node.name;
    row.appendChild(label);

    const lang = document.createElement('span');
    lang.className = 'tree-lang';
    lang.textContent = file.language;
    row.appendChild(lang);

    row.addEventListener('click', (event) => {
      if (event.target === checkbox) return;
      this.options.onFileClick?.(file);
    });

    return row;
  }

  private renderDirectory(node: TreeNode, depth: number): HTMLElement {
    const wrapper = document.createElement('div');
    wrapper.className = 'tree-dir-wrapper';

    const row = document.createElement('div');
    row.className = 'tree-row tree-dir';
    row.style.paddingLeft = `${depth * 16}px`;
    row.tabIndex = 0;

    const isCollapsed = this.collapsed.has(node.path);
    const chevron = document.createElement('span');
    chevron.className = 'tree-chevron';
    chevron.textContent = isCollapsed ? '▸' : '▾';
    row.appendChild(chevron);

    const descendants = collectFiles(node);
    const allSelected = descendants.length > 0 && descendants.every((f) => f.selected);
    const someSelected = descendants.some((f) => f.selected);

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'tree-checkbox';
    checkbox.checked = allSelected;
    checkbox.indeterminate = someSelected && !allSelected;
    checkbox.addEventListener('click', (event) => event.stopPropagation());
    checkbox.addEventListener('change', () => {
      for (const file of descendants) file.selected = checkbox.checked;
      this.render();
      this.options.onSelectionChange?.();
    });
    row.appendChild(checkbox);

    const label = document.createElement('span');
    label.className = 'tree-label tree-label-dir';
    label.textContent = node.name;
    row.appendChild(label);

    const count = document.createElement('span');
    count.className = 'tree-count';
    count.textContent = String(descendants.length);
    row.appendChild(count);

    row.addEventListener('click', (event) => {
      if (event.target === checkbox) return;
      if (this.collapsed.has(node.path)) {
        this.collapsed.delete(node.path);
      } else {
        this.collapsed.add(node.path);
      }
      this.render();
    });

    wrapper.appendChild(row);

    if (!isCollapsed) {
      for (const child of node.children ?? []) {
        wrapper.appendChild(this.renderNode(child, depth + 1));
      }
    }

    return wrapper;
  }
}