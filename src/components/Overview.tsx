import type { ReactNode, Ref } from 'react';
import { stageContent } from '../domain/content';
import type { Order } from '../domain/order';
import type { OrderState } from '../domain/status';

interface Props {
  order: Order;
  state: OrderState;
  notice: string | null;
  /** null, если пересматривать нечего. */
  onReconsider: (() => void) | null;
  headlineRef: Ref<HTMLHeadingElement>;
  children?: ReactNode;
}

export function Overview({ order, state, notice, onReconsider, headlineRef, children }: Props) {
  const content = stageContent(order, state);

  return (
    <section className="overview" aria-label="Состояние заявки">
      <div role="status">
        {notice && <p className="notice">{notice}</p>}
      </div>

      <h2 className="overview__headline" ref={headlineRef} tabIndex={-1}>
        {content.headline}
      </h2>
      <p className="overview__now">{content.now}</p>
      {onReconsider && (
        <button type="button" className="link-button overview__reconsider" onClick={onReconsider}>
          Изменить решение
        </button>
      )}

      {children}

      <dl className="overview__steps">
        {content.action && (
          <div className={content.action.required ? 'is-required' : undefined}>
            <dt>{content.action.required ? 'Сейчас нужно от вас' : 'От вас'}</dt>
            <dd>{content.action.text}</dd>
          </div>
        )}
        <div>
          <dt>Что дальше</dt>
          <dd>{content.next}</dd>
        </div>
      </dl>
    </section>
  );
}
