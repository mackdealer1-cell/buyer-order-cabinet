import { useEffect, useRef, useState } from 'react';
import { DecisionPanel } from './components/DecisionPanel';
import { DemoPanel } from './components/DemoPanel';
import { Overview } from './components/Overview';
import { PayerDetails } from './components/PayerDetails';
import { PaymentPanel } from './components/PaymentPanel';
import { PositionsTable } from './components/PositionsTable';
import { ProgressPipe } from './components/ProgressPipe';
import { decisionNotice } from './domain/content';
import { order } from './domain/order';
import {
  resolveDecision,
  SCENARIOS,
  STAGE_LABEL,
  stateFromOrder,
  type Decision,
  type Stage,
} from './domain/status';
import { useStage } from './useStage';

const initialState = stateFromOrder(order);

export function App() {
  const [stage, goTo] = useStage(initialState.stage);
  const [decision, setDecision] = useState<Decision | null>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const state = SCENARIOS[stage];

  useEffect(() => {
    document.title = `${STAGE_LABEL[stage]}: заявка № ${order.number}`;
  }, [stage]);

  // После выбора блок с кнопками исчезает, поэтому переносим фокус на новый статус.
  useEffect(() => {
    if (decision) headlineRef.current?.focus();
  }, [decision]);

  const showStage = (next: Stage) => {
    setDecision(null);
    goTo(next);
  };

  const decide = (next: Decision) => {
    goTo(resolveDecision(next));
    setDecision(next);
  };

  // По кнопке «Назад» этап меняется без нас, тогда подтверждение уже не к месту.
  const notice =
    decision && resolveDecision(decision) === stage ? decisionNotice(order, decision) : null;

  return (
    <>
      <DemoPanel current={stage} onSelect={showStage} />
      <main className="sheet">
        <header className="sheet__head">
          <h1>Заявка № {order.number}</h1>
          <p>{order.payer.name}</p>
        </header>

        <div className="sheet__top">
          <Overview
            order={order}
            state={state}
            notice={notice}
            onUndo={() => showStage('decision')}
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
