import { useCallback, useEffect, useState } from 'react';
import { isStage, type Stage } from './domain/status';

const PARAM = 'state';

export function stageHref(stage: Stage): string {
  return `?${PARAM}=${stage}`;
}

function readStage(fallback: Stage): Stage {
  const value = new URLSearchParams(window.location.search).get(PARAM);
  return isStage(value) ? value : fallback;
}

/** Этап хранится в адресе: на любое состояние можно дать ссылку, кнопка «Назад» работает. */
export function useStage(fallback: Stage): [Stage, (stage: Stage) => void] {
  const [stage, setStage] = useState(() => readStage(fallback));

  useEffect(() => {
    const syncFromUrl = () => setStage(readStage(fallback));
    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, [fallback]);

  const goTo = useCallback((next: Stage) => {
    window.history.pushState(null, '', stageHref(next));
    setStage(next);
  }, []);

  return [stage, goTo];
}
