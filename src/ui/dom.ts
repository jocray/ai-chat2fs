export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = className;
  return node;
}

export function icon(name: string, className = ''): HTMLSpanElement {
  const span = document.createElement('span');
  span.className = className ? `ui-icon ${className}` : 'ui-icon';
  span.style.setProperty(
    '--icon-url',
    `url('${import.meta.env.BASE_URL}image/icons/${name}.svg')`,
  );
  span.setAttribute('aria-hidden', 'true');
  return span;
}