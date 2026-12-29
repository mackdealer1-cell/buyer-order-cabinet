import { describe, expect, it } from 'vitest';
import { isMatched, isPending, matchedTotalKopecks, order, shippingGroups } from './order';

describe('данные заявки', () => {
  it('сумма позиций совпадает с итогом заявки: 131 786 ₽', () => {
    expect(matchedTotalKopecks(order.items)).toBe(order.totalKopecks);
    expect(order.totalKopecks).toBe(13_178_600);
  });

  it('в каждой строке количество × цена равно сумме', () => {
    for (const item of order.items.filter(isMatched)) {
      expect(item.quantity * item.unitPriceKopecks, `позиция ${item.id}`).toBe(item.lineTotalKopecks);
    }
  });

  it('счётчики подбора совпадают с позициями', () => {
    expect(order.items).toHaveLength(order.totalCount);
    expect(order.items.filter(isMatched)).toHaveLength(order.processedCount);
    expect(order.items.filter(isPending).map((item) => item.id)).toEqual([10]);
  });

  it('группирует позиции по сроку отгрузки', () => {
    expect(shippingGroups(order.items)).toEqual([
      { eta: '2-3 рабочих дня после оплаты', count: 7 },
      { eta: '5-7 рабочих дней после оплаты', count: 2 },
    ]);
  });
});
