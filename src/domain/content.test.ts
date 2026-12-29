import { describe, expect, it } from 'vitest';
import { decisionNotice, stageContent, totalContent } from './content';
import { order, type Order, type PendingItem } from './order';
import { SCENARIOS, STAGES } from './status';

const plain = (value: string) => value.replace(/[\u00a0\u202f\u2060\s]+/g, ' ');

const pendingItem = order.items.find((item) => item.status === 'pending') as PendingItem;
const allMatched: Order = { ...order, items: order.items.filter((item) => item.status === 'matched') };
const twoPending: Order = { ...order, items: [...order.items, { ...pendingItem, id: 11 }] };

describe('тексты зависят от числа позиций без предложения', () => {
  it('когда подобрано всё, о пропущенной позиции речи нет', () => {
    expect(plain(stageContent(allMatched, SCENARIOS.agreed).now)).toBe('В заказе 9 позиций.');
    expect(totalContent(allMatched, SCENARIOS.agreed)?.explanation).toBe('Все позиции заявки вошли в заказ.');
  });

  it('несколько позиций называются во множественном числе', () => {
    expect(plain(stageContent(twoPending, SCENARIOS.decision).headline)).toBe('Не удалось найти 2 позиции');
    expect(plain(stageContent(twoPending, SCENARIOS.agreed).now)).toContain('Позиции 10, 11 в него не входят.');
    expect(decisionNotice(twoPending, 'proceedWithout')).toContain('без позиций 10, 11');
  });

  it('ни в одном состоянии нет пустых подстановок', () => {
    for (const data of [order, allMatched, twoPending]) {
      for (const stage of STAGES) {
        const { headline, now, action, next } = stageContent(data, SCENARIOS[stage]);
        const total = totalContent(data, SCENARIOS[stage]);
        const all = [headline, now, action?.text, next, total?.scope, total?.explanation].filter(Boolean).join(' ');
        expect(all).not.toMatch(/undefined|null|NaN/);
      }
    }
  });
});

describe('оплата', () => {
  it('если заявка оплачена до конца подбора, говорим о доплате, а не об оплате', () => {
    const paid = totalContent(order, { stage: 'matching', payment: 'paid' });
    expect(paid?.explanation).toContain('Доплату выставим отдельно');
  });
});
