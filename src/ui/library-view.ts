import { LIBRARY_PRESETS } from '../data/library-presets';
import type { LibraryCategory, LibraryPreset, LibraryPresetLocale } from '../types';
import { copyText } from '../core/clipboard';
import { getLang, t } from './i18n';
import { toast } from './notifications';
import { el } from './dom';

type LibraryFilter = LibraryCategory;

export interface LibraryViewOptions {
  onUseInAgent: (preset: LibraryPreset) => void;
}

const FILTERS: ReadonlyArray<{
  id: LibraryFilter;
  labelKey: 'libraryFilterCoding' | 'libraryFilterUi';
}> = [
  { id: 'coding', labelKey: 'libraryFilterCoding' },
  { id: 'ui', labelKey: 'libraryFilterUi' },
];

export class LibraryView {
  private readonly options: LibraryViewOptions;
  private readonly grid: HTMLElement;
  private readonly filterButtons = new Map<LibraryFilter, HTMLButtonElement>();
  private filter: LibraryFilter = 'coding';

  constructor(container: HTMLElement, options: LibraryViewOptions) {
    this.options = options;
    const zone = el('div', 'library-zone');
    const main = el('div', 'library-main');
    const head = el('div', 'library-head');
    const title = el('h2', 'library-title');
    title.dataset.i18n = 'libraryTitle';
    title.textContent = t('libraryTitle');
    const hint = el('p', 'library-hint');
    hint.dataset.i18n = 'libraryHint';
    hint.textContent = t('libraryHint');
    head.append(title, hint);
    this.grid = el('div', 'library-grid');
    main.append(head, this.grid);
    const filters = el('aside', 'library-filters');
    filters.setAttribute('role', 'group');
    filters.dataset.i18nAria = 'libraryFiltersAria';
    filters.setAttribute('aria-label', t('libraryFiltersAria'));
    for (const def of FILTERS) {
      const button = el('button', 'library-filter');
      button.type = 'button';
      button.dataset.i18n = def.labelKey;
      button.textContent = t(def.labelKey);
      button.setAttribute('aria-pressed', String(def.id === this.filter));
      button.classList.toggle('active', def.id === this.filter);
      button.addEventListener('click', () => this.setFilter(def.id));
      this.filterButtons.set(def.id, button);
      filters.appendChild(button);
    }
    zone.append(main, filters);
    container.replaceChildren(zone);
    this.renderCards();
  }

  refreshLanguage(): void {
    this.renderCards();
  }

  private setFilter(filter: LibraryFilter): void {
    if (this.filter === filter) return;
    this.filter = filter;
    for (const [id, button] of this.filterButtons) {
      const active = id === filter;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    }
    this.renderCards();
  }

  private renderCards(): void {
    const lang = getLang();
    this.grid.replaceChildren();
    const visible = LIBRARY_PRESETS.filter((preset) => preset.category === this.filter);
    if (visible.length === 0) {
      const empty = el('p', 'library-empty');
      empty.dataset.i18n = 'libraryEmpty';
      empty.textContent = t('libraryEmpty');
      this.grid.appendChild(empty);
      return;
    }
    for (const preset of visible) {
      this.grid.appendChild(this.renderCard(preset, preset.locales[lang]));
    }
  }

  private renderCard(preset: LibraryPreset, locale: LibraryPresetLocale): HTMLElement {
    const card = el('article', 'library-card');
    card.style.setProperty('--preset-accent', preset.accent);
    const preview = el('div', 'library-preview');
    if (preset.previewHtml) {
      const frame = document.createElement('iframe');
      frame.className = 'library-frame';
      frame.setAttribute('sandbox', 'allow-scripts');
      frame.setAttribute('loading', 'lazy');
      frame.title = locale.title;
      frame.srcdoc = preset.previewHtml;
      preview.appendChild(frame);
    } else {
      preview.classList.add('library-preview-skill');
      const badge = el('span', 'library-skill-badge');
      if (preset.icon) {
        const img = document.createElement('img');
        img.className = 'library-skill-icon';
        img.src = `${import.meta.env.BASE_URL}${preset.icon}`;
        img.alt = '';
        img.draggable = false;
        badge.appendChild(img);
      }
      const tokens = el('div', 'library-skill-lines');
      for (const token of locale.tokens) {
        const chip = el('span', 'library-skill-token');
        chip.textContent = token;
        tokens.appendChild(chip);
      }
      preview.append(badge, tokens);
    }
    const body = el('div', 'library-card-body');
    const chip = el('span', 'library-chip');
    chip.textContent = t(
      preset.category === 'coding' ? 'libraryCategoryCoding' : 'libraryCategoryUi',
    );
    const title = el('h3', 'library-card-title');
    title.textContent = locale.title;
    const desc = el('p', 'library-card-desc');
    desc.textContent = locale.description;
    const snippet = el('pre', 'library-snippet');
    snippet.textContent = locale.prompt;
    snippet.tabIndex = 0;
    snippet.setAttribute('aria-label', `${t('libraryPromptLabel')}: ${locale.title}`);
    const actions = el('div', 'library-card-actions');
    const copyBtn = el('button', 'btn btn-secondary');
    copyBtn.type = 'button';
    copyBtn.textContent = t('libraryCopyPrompt');
    copyBtn.addEventListener('click', () => {
      void this.copyPrompt(locale.prompt);
    });
    const useBtn = el('button', 'btn btn-primary');
    useBtn.type = 'button';
    useBtn.textContent = t('libraryUseInAgent');
    useBtn.addEventListener('click', () => this.options.onUseInAgent(preset));
    actions.append(copyBtn, useBtn);
    body.append(chip, title, desc, snippet, actions);
    card.append(preview, body);
    return card;
  }

  private async copyPrompt(prompt: string): Promise<void> {
    const copied = await copyText(prompt);
    if (copied) toast(t('copiedToClipboard'), 'success');
    else toast(t('copyFailed'), 'error');
  }
}