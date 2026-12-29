import { isMatched, isPending, type Order } from './order';

/** Обработка заявки: что делает торговая компания. */
export type Stage = 'accepted' | 'matching' | 'decision' | 'agreed' | 'preparing' | 'shipped';

/** Оплата живёт отдельно: счёт может ждать оплаты, пока подбор ещё идёт. */
export type Payment = 'notIssued' | 'awaiting' | 'paid';

export interface OrderState {
  stage: Stage;
  payment: Payment;
}

export const STAGE_LABEL: Record<Stage, string> = {
  accepted: 'Заявка принята',
  matching: 'Подбираем товары',
  decision: 'Нужно ваше решение',
  agreed: 'Состав согласован',
  preparing: 'Готовим к отгрузке',
  shipped: 'Отгружено',
};

export const PAYMENT_LABEL: Record<Payment, string> = {
  notIssued: 'Счёт ещё не выставлен',
  awaiting: 'Ожидает оплаты',
  paid: 'Оплачено',
};

/** Состояния для режима демонстрации. Ключ совпадает со значением ?state= в адресе. */
export const SCENARIOS: Record<Stage, OrderState> = {
  accepted: { stage: 'accepted', payment: 'notIssued' },
  matching: { stage: 'matching', payment: 'awaiting' },
  decision: { stage: 'decision', payment: 'awaiting' },
  agreed: { stage: 'agreed', payment: 'awaiting' },
  preparing: { stage: 'preparing', payment: 'paid' },
  shipped: { stage: 'shipped', payment: 'paid' },
};

export const STAGES = Object.keys(SCENARIOS) as Stage[];

export function isStage(value: string | null): value is Stage {
  return value !== null && (STAGES as string[]).includes(value);
}

/** Куда заявка может перейти с каждого этапа. */
export const TRANSITIONS: Record<Stage, Stage[]> = {
  accepted: ['matching'],
  matching: ['decision', 'agreed'],
  decision: ['matching', 'agreed'],
  // Пока счёт не оплачен, покупатель может передумать.
  agreed: ['preparing', 'decision'],
  preparing: ['shipped'],
  shipped: [],
};

export function canMove(from: Stage, to: Stage): boolean {
  return TRANSITIONS[from].includes(to);
}

export type Decision = 'proceedWithout' | 'keepSearching';

export function isDecision(value: unknown): value is Decision {
  return value === 'proceedWithout' || value === 'keepSearching';
}

export function resolveDecision(decision: Decision): Stage {
  return decision === 'proceedWithout' ? 'agreed' : 'matching';
}

/** Исходное состояние берём из данных заявки, а не задаём руками. */
export function stateFromOrder(order: Order): OrderState {
  const hasMatched = order.items.some(isMatched);
  const hasPending = order.items.some(isPending);
  const paid = order.paymentStatus === 'paid';

  if (!hasMatched) return SCENARIOS.accepted;
  if (hasPending) return { stage: 'matching', payment: paid ? 'paid' : 'awaiting' };
  return paid ? SCENARIOS.preparing : SCENARIOS.agreed;
}

export type StepProgress = 'passed' | 'current' | 'upcoming';

export interface Step {
  stage: Stage;
  progress: StepProgress;
}

/** Шаг «Нужно ваше решение» виден, только когда решение действительно нужно. */
export function buildSteps(current: Stage): Step[] {
  const visible = STAGES.filter((stage) => stage !== 'decision' || current === 'decision');
  const currentIndex = visible.indexOf(current);
  return visible.map((stage, index) => ({
    stage,
    progress: index < currentIndex ? 'passed' : index === currentIndex ? 'current' : 'upcoming',
  }));
}
