import type { CSSProperties } from 'react';
import { isMatched, type Order } from '../domain/order';
import { buildSteps, STAGE_LABEL, type Stage, type Step, type StepProgress } from '../domain/status';

interface Props {
  order: Order;
  stage: Stage;
}

const PROGRESS_LABEL: Record<StepProgress, string> = {
  passed: 'Готово',
  current: 'Сейчас',
  upcoming: 'Впереди',
};

/**
 * Этапы нарисованы как труба из отрезков с раструбами: заявка в примере на канализационные трубы.
 * Отрезок подбора заполнен ровно на долю подобранных позиций.
 */
export function ProgressPipe({ order, stage }: Props) {
  const matchedCount = order.items.filter(isMatched).length;
  const matchedShare = matchedCount / order.items.length;
  const steps = buildSteps(stage);

  const fill = (step: Step) => {
    if (step.progress === 'upcoming') return 0;
    if (step.stage === 'matching' && (stage === 'matching' || stage === 'decision')) return matchedShare;
    if (step.progress === 'passed' || step.stage === 'shipped') return 1;
    return step.stage === 'decision' ? 0 : 0.5;
  };

  const caption = (step: Step) => {
    if (step.stage === 'matching' && (stage === 'matching' || stage === 'decision')) {
      const count = `${matchedCount}\u00a0из\u00a0${order.items.length}`;
      return step.progress === 'current' ? `Сейчас, ${count}` : `Готово ${count}`;
    }
    if (step.stage === 'shipped' && step.progress === 'current') return 'Готово';
    return PROGRESS_LABEL[step.progress];
  };

  return (
    <section className="progress" aria-labelledby="progress-title">
      <h2 id="progress-title">Этапы обработки</h2>
      <ol className="pipe">
        {steps.map((step) => (
          <li
            key={step.stage}
            className={`pipe__step pipe__step--${step.progress} pipe__step--${step.stage}`}
            aria-current={step.progress === 'current' ? 'step' : undefined}
            style={{ '--fill': fill(step) } as CSSProperties}
          >
            <span className="pipe__segment" aria-hidden="true" />
            <span className="pipe__label">{STAGE_LABEL[step.stage]}</span>
            <span className="pipe__caption">{caption(step)}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
