export type ThemeMode = 'light' | 'dark';

export interface ToastOptions {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  durationMs?: number;
  tone?: 'default' | 'success' | 'warning';
}

export function showToast(options: ToastOptions): void {
  const region = document.querySelector<HTMLElement>('[data-toast-region]');
  if (!region) {
    return;
  }

  const toast = document.createElement('div');
  toast.className = 'dr-toast';
  if (options.tone && options.tone !== 'default') {
    toast.dataset.tone = options.tone;
  }

  const text = document.createElement('span');
  text.className = 'dr-toast__message';
  text.textContent = options.message;
  toast.append(text);

  let dismissed = false;
  const dismiss = () => {
    if (dismissed) {
      return;
    }
    dismissed = true;
    toast.classList.add('is-leaving');
    window.setTimeout(() => {
      toast.remove();
    }, 180);
  };

  if (options.actionLabel && options.onAction) {
    const actionBtn = document.createElement('button');
    actionBtn.type = 'button';
    actionBtn.className = 'dr-toast__action';
    actionBtn.textContent = options.actionLabel;
    actionBtn.addEventListener('click', () => {
      options.onAction?.();
      dismiss();
    });
    toast.append(actionBtn);
  }

  region.append(toast);

  const duration = options.durationMs ?? (options.onAction ? 4200 : 2800);
  window.setTimeout(dismiss, duration);
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // 降级到传统选区复制
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', 'true');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.append(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
}

export function applyTheme(
  next: ThemeMode,
  options?: {
    withUndo?: boolean;
    undoLabel?: string;
    message?: string;
  }
): void {
  const previous: ThemeMode =
    document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';

  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem('dr-theme', next);
  } catch {
    // ignored
  }

  if (options?.withUndo && previous !== next && options.message) {
    showToast({
      message: options.message,
      actionLabel: options.undoLabel ?? '撤销',
      onAction: () => {
        applyTheme(previous);
      }
    });
  }
}
