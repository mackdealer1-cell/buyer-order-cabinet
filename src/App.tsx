import { useEffect, useRef } from 'react';
import { DecisionPanel } from './components/DecisionPanel';
import { DemoPanel } from './components/DemoPanel';
import { Overview } from './components/Overview';
import { PayerDetails } from './components/PayerDetails';
import { PaymentPanel } from './components/PaymentPanel';
import { PositionsTable } from './components/PositionsTable';
import { ProgressPipe } from './components/ProgressPipe';
import { decisionNotice } from './domain/content';
import { isPending, order } from './domain/order';
import {
  canMove,
  resolveDecision,
  SCENARIOS,
  STAGE_LABEL,
  stateFromOrder,
  type Decision,
} from './domain/status';
import { useStage } from './useStage';

const initialState = stateFromOrder(order);
const hasPending = order.items.some(isPending);

export function App() {
  const [{ stage, decision, fromUrl }, goTo] = useStage(initialState.stage);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const moveFocus = useRef(false);
  const state = fromUrl ? SCENARIOS[stage] : initialState;

  useEffect(() => {
    document.title = `${STAGE_LABEL[stage]}: заявка № ${order.number}`;
    // Нажатая кнопка исчезает вместе с этапом, поэтому переносим фокус на новый статус.
    if (moveFocus.current) headlineRef.current?.focus();
    moveFocus.current = false;
  }, [stage]);

  const decide = (next: Decision) => {
    const target = resolveDecision(next);
    if (!canMove(stage, target)) return;
    moveFocus.current = true;
    goTo(target, next);
  };

  const reconsider = () => {
    moveFocus.current = true;
    goTo('decision');
  };

  // До оплаты состав можно пересмотреть, даже если страницу открыли заново.
  const canReconsider = hasPending && (stage === 'agreed' || decision !== null);

  return (
    <>
      <DemoPanel current={stage} onSelect={(next) => goTo(next)} />
      <main className="sheet">
        <header className="sheet__head">
          <h1>Заявка № {order.number}</h1>
          <p>{order.payer.name}</p>
        </header>

        <div className="sheet__top" data-stage={stage}>
          <Overview
            order={order}
            state={state}
            notice={decision && decisionNotice(order, decision)}
            onReconsider={canReconsider ? reconsider : null}
            headlineRef={headlineRef}
          >
            {stage === 'decision' && <DecisionPanel order={order} onDecide={decide} />}
          </Overview>
          <PaymentPanel order={order} state={state} />
          <ProgressPipe order={order} stage={stage} />
        </div>

        <PositionsTable order={order} stage={stage} />
        <PayerDetails order={order} />
      </main>
    </>
  );
}
