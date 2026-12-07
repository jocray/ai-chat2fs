/**
 * Lightweight toast notification system.
 */

export type ToastType = 'info' | 'success' | 'warning' | 'error';

interface ToastOptions {
  duration?: number;
}

const CONTAINER_ID = 'toast-container';

function getContainer(): HTMLElement {
  let container = document.getElementById(CONTAINER_ID);
  if (!container) {
    container = document.createElement('div');
    container.id = CONTAINER_ID;
    container.className = 'toast-container';
    container.setAttribute('aria-live', 'polite');
    document.body.appendChild(container);
  }
  return container;
}

export function toast(message: string, type: ToastType = 'info', options: ToastOptions = {}): void {
  const duration = options.duration ?? 3500;
  const container = getContainer();

  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.setAttribute('role', type === 'error' ? 'alert' : 'status');
  el.textContent = message;

  container.appendChild(el);

  requestAnimationFrame(() => {
    el.classList.add('toast-visible');
  });

  const remove = (): void => {
    el.classList.remove('toast-visible');
    setTimeout(() => {
      el.remove();
    }, 250);
  };

  const timer = window.setTimeout(remove, duration);

  el.addEventListener('click', () => {
    window.clearTimeout(timer);
    remove();
  });
}