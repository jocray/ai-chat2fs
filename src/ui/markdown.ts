export interface MarkdownOptions {
  copyLabel: string;
  copiedLabel: string;
  failedLabel: string;
  onCopy: (text: string) => Promise<boolean>;
}

function findItalicEnd(text: string, from: number): number {
  for (let i = from; i < text.length; i++) {
    if (text[i] !== '*') continue;
    if (text[i + 1] === '*' || text[i - 1] === '*') continue;
    if (i === from) continue;
    return i;
  }
  return -1;
}

function appendInline(parent: HTMLElement, text: string): void {
  let index = 0;
  let plain = '';
  const flush = (): void => {
    if (plain) {
      parent.appendChild(document.createTextNode(plain));
      plain = '';
    }
  };
  while (index < text.length) {
    const char = text[index];
    if (char === '`') {
      const end = text.indexOf('`', index + 1);
      if (end > index + 1) {
        flush();
        const code = document.createElement('code');
        code.className = 'md-inline-code';
        code.textContent = text.slice(index + 1, end);
        parent.appendChild(code);
        index = end + 1;
        continue;
      }
    }
    if (char === '*' && text[index + 1] === '*') {
      const end = text.indexOf('**', index + 2);
      if (end > index + 2) {
        flush();
        const strong = document.createElement('strong');
        appendInline(strong, text.slice(index + 2, end));
        parent.appendChild(strong);
        index = end + 2;
        continue;
      }
    }
    if (char === '*') {
      const end = findItalicEnd(text, index + 1);
      if (end !== -1) {
        flush();
        const em = document.createElement('em');
        appendInline(em, text.slice(index + 1, end));
        parent.appendChild(em);
        index = end + 1;
        continue;
      }
    }
    plain += char;
    index += 1;
  }
  flush();
}

function renderCodeBlock(code: string, lang: string, options: MarkdownOptions): HTMLElement {
  const wrap = document.createElement('div');
  wrap.className = 'md-code-block';
  const head = document.createElement('div');
  head.className = 'md-code-head';
  const badge = document.createElement('span');
  badge.className = 'md-code-lang';
  badge.textContent = lang || 'text';
  head.appendChild(badge);
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'md-code-copy';
  const label = document.createElement('span');
  label.textContent = options.copyLabel;
  button.appendChild(label);
  let resetTimer = 0;
  button.addEventListener('click', async () => {
    const ok = await options.onCopy(code);
    label.textContent = ok ? options.copiedLabel : options.failedLabel;
    button.classList.toggle('md-code-copy-done', ok);
    window.clearTimeout(resetTimer);
    resetTimer = window.setTimeout(() => {
      label.textContent = options.copyLabel;
      button.classList.remove('md-code-copy-done');
    }, 1600);
  });
  head.appendChild(button);
  wrap.appendChild(head);
  const pre = document.createElement('pre');
  pre.className = 'md-code-pre';
  const codeEl = document.createElement('code');
  codeEl.textContent = code;
  pre.appendChild(codeEl);
  wrap.appendChild(pre);
  return wrap;
}

function isBlockStart(line: string): boolean {
  return (
    /^\s*(`{3,}|~{3,})\s*(\S*)\s*$/.test(line) ||
    /^(#{1,6})\s+/.test(line) ||
    /^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line) ||
    /^\s*>\s?/.test(line) ||
    /^\s*[-*+]\s+/.test(line) ||
    /^\s*\d+[.)]\s+/.test(line)
  );
}

export function renderMarkdown(text: string, options: MarkdownOptions): HTMLElement {
  const root = document.createElement('div');
  root.className = 'md-body';
  const lines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i += 1;
      continue;
    }
    const fence = line.match(/^\s*(`{3,}|~{3,})\s*(\S*)\s*$/);
    if (fence) {
      const marker = fence[1];
      const lang = fence[2] ?? '';
      const body: string[] = [];
      i += 1;
      while (i < lines.length) {
        const close = lines[i].match(/^\s*(`{3,}|~{3,})\s*$/);
        if (close && close[1][0] === marker[0] && close[1].length >= marker.length) {
          i += 1;
          break;
        }
        body.push(lines[i]);
        i += 1;
      }
      root.appendChild(renderCodeBlock(body.join('\n'), lang, options));
      continue;
    }
    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      const level = Math.min(heading[1].length, 3);
      const el = document.createElement(`h${Math.min(heading[1].length + 2, 6)}`);
      el.className = `md-heading md-heading-${level}`;
      appendInline(el, heading[2].trim());
      root.appendChild(el);
      i += 1;
      continue;
    }
    if (/^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      const hr = document.createElement('hr');
      hr.className = 'md-hr';
      root.appendChild(hr);
      i += 1;
      continue;
    }
    if (/^\s*>\s?/.test(line)) {
      const quoteLines: string[] = [];
      while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
        quoteLines.push(lines[i].replace(/^\s*>\s?/, ''));
        i += 1;
      }
      const quote = document.createElement('blockquote');
      quote.className = 'md-quote';
      appendInline(quote, quoteLines.join('\n'));
      root.appendChild(quote);
      continue;
    }
    if (/^\s*[-*+]\s+/.test(line)) {
      const list = document.createElement('ul');
      list.className = 'md-list';
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        const li = document.createElement('li');
        appendInline(li, lines[i].replace(/^\s*[-*+]\s+/, ''));
        list.appendChild(li);
        i += 1;
      }
      root.appendChild(list);
      continue;
    }
    if (/^\s*\d+[.)]\s+/.test(line)) {
      const list = document.createElement('ol');
      list.className = 'md-list';
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) {
        const li = document.createElement('li');
        appendInline(li, lines[i].replace(/^\s*\d+[.)]\s+/, ''));
        list.appendChild(li);
        i += 1;
      }
      root.appendChild(list);
      continue;
    }
    const paragraph: string[] = [];
    while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i])) {
      paragraph.push(lines[i]);
      i += 1;
    }
    const p = document.createElement('p');
    p.className = 'md-paragraph';
    appendInline(p, paragraph.join('\n'));
    root.appendChild(p);
  }
  return root;
}