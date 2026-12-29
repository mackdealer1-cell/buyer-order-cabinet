import { useCallback, useEffect, useState } from 'react';
import { isDecision, isStage, resolveDecision, type Decision, type Stage } from './domain/status';
import { withTransition } from './transition';

const PARAM = 'state';

export function stageHref(stage: Stage): string {
  return `?${PARAM}=${stage}`;
}

export interface StageView {
  stage: Stage;
  /** Решение, которое привело на этот этап. Нужно, чтобы показать подтверждение. */
  decision: Decision | null;
  /** Этап выбран в адресе. Если нет, состояние целиком берётся из данных заявки. */
  fromUrl: boolean;
}

function readView(fallback: Stage): StageView {
  const value = new URLSearchParams(window.location.search).get(PARAM);
  const stage = isStage(value) ? value : fallback;
  const saved: unknown = window.history.state?.decision;
  const decision = isDecision(saved) && resolveDecision(saved) === stage ? saved : null;
  return { stage, decision, fromUrl: isStage(value) };
}

/**
 * Этап хранится в адресе, решение покупателя рядом, в записи истории браузера.
 * Поэтому на состояние можно дать ссылку, а «Назад» и обновление страницы показывают то же самое.
 */
export function useStage(fallback: Stage): [StageView, (stage: Stage, decision?: Decision) => void] {
  const [view, setView] = useState(() => readView(fallback));

  useEffect(() => {
    const syncFromHistory = (event: PopStateEvent) => {
      const update = () => setView(readView(fallback));
      // При жесте «назад» браузер уже показал свою анимацию, вторая не нужна.
      if (event.hasUAVisualTransition) update();
      else withTransition(update);
    };
    window.addEventListener('popstate', syncFromHistory);
    return () => window.removeEventListener('popstate', syncFromHistory);
  }, [fallback]);

  const goTo = useCallback(
    (next: Stage, decision?: Decision) => {
      if (next === readView(fallback).stage) return;
      window.history.pushState(decision ? { decision } : null, '', stageHref(next));
      withTransition(() => setView(readView(fallback)));
    },
    [fallback],
  );

  return [view, goTo];
}
