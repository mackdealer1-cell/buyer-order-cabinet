import type { MouseEvent } from 'react';
import { STAGE_LABEL, STAGES, type Stage } from '../domain/status';
import { stageHref } from '../useStage';

interface Props {
  current: Stage;
  onSelect: (stage: Stage) => void;
}

/** Не часть кабинета: помогает посмотреть заявку на каждом этапе. */
export function DemoPanel({ current, onSelect }: Props) {
  const follow = (event: MouseEvent<HTMLAnchorElement>, stage: Stage) => {
    // Ctrl/Cmd-клик должен открывать состояние в новой вкладке, как обычная ссылка.
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    onSelect(stage);
  };

  return (
    <aside className="demo" aria-label="Режим демонстрации">
      <p className="demo__about">
        <strong>Режим демонстрации.</strong> Посмотрите заявку на каждом этапе. В рабочем кабинете этой панели нет.
      </p>
      <nav className="demo__links" aria-label="Этап заявки">
        {STAGES.map((stage) => (
          <a
            key={stage}
            href={stageHref(stage)}
            aria-current={stage === current ? 'true' : undefined}
            onClick={(event) => follow(event, stage)}
          >
            {STAGE_LABEL[stage]}
          </a>
        ))}
      </nav>
      <label className="demo__select">
        Этап
        <select value={current} onChange={(event) => onSelect(event.target.value as Stage)}>
          {STAGES.map((stage) => (
            <option key={stage} value={stage}>
              {STAGE_LABEL[stage]}
            </option>
          ))}
        </select>
      </label>
    </aside>
  );
}
