import { flushSync } from 'react-dom';

const reducedMotion = '(prefers-reduced-motion: reduce)';

/** Плавная смена этапа. Если браузер не умеет или анимации отключены, экран меняется сразу. */
export function withTransition(update: () => void): void {
  if (!document.startViewTransition || window.matchMedia(reducedMotion).matches) {
    update();
    return;
  }
  const transition = document.startViewTransition(() => flushSync(update));
  // Быстрые клики прерывают прошлую анимацию, это не ошибка.
  transition.ready.catch(() => {});
}
