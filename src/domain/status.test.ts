import { describe, expect, it } from 'vitest';
import { order, type Order } from './order';
import {
  buildSteps,
  resolveDecision,
  SCENARIOS,
  STAGES,
  stateFromOrder,
  TRANSITIONS,
} from './status';

describe('исходное состояние', () => {
  it('из учебных данных: идёт подбор, счёт ждёт оплаты', () => {
    expect(stateFromOrder(order)).toEqual({ stage: 'matching', payment: 'awaiting' });
  });

  it('без подобранных позиций заявка только принята, счёта нет', () => {
    const fresh: Order = { ...order, items: order.items.filter((item) => item.status === 'pending') };
    expect(stateFromOrder(fresh)).toEqual({ stage: 'accepted', payment: 'notIssued' });
  });

  it('когда подобрано всё, состав согласован', () => {
    const complete: Order = { ...order, items: order.items.filter((item) => item.status === 'matched') };
    expect(stateFromOrder(complete).stage).toBe('agreed');
  });
});

describe('переходы', () => {
  it('решение покупателя ведёт на разрешённый этап', () => {
    expect(resolveDecision('proceedWithout')).toBe('agreed');
    expect(resolveDecision('keepSearching')).toBe('matching');
    expect(TRANSITIONS.decision).toEqual(expect.arrayContaining(['agreed', 'matching']));
  });

  it('к отгрузке заявка переходит только оплаченной', () => {
    for (const stage of STAGES) {
      const { payment } = SCENARIOS[stage];
      if (stage === 'preparing' || stage === 'shipped') expect(payment).toBe('paid');
      else expect(payment).not.toBe('paid');
    }
  });
});

describe('шаги обработки', () => {
  it('«Нужно ваше решение» видно, только когда оно нужно', () => {
    expect(buildSteps('matching').map((step) => step.stage)).not.toContain('decision');
    expect(buildSteps('agreed').map((step) => step.stage)).not.toContain('decision');
    expect(buildSteps('decision').find((step) => step.stage === 'decision')?.progress).toBe('current');
  });
});
