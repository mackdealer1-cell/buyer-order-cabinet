import { expect, it } from 'vitest';
import { countPositions, formatEta, formatMoney } from './format';

const plain = (text: string) => text.replace(/[\u00a0\u202f]/g, ' ').replaceAll('\u2060', '');

it('деньги: копейки видны, только если они есть', () => {
  expect(plain(formatMoney(13_178_600))).toBe('131 786 ₽');
  expect(plain(formatMoney(41_050))).toBe('410,50 ₽');
});

it('склоняет позиции', () => {
  expect([1, 2, 9, 11, 21].map((count) => plain(countPositions(count)))).toEqual([
    '1 позиция',
    '2 позиции',
    '9 позиций',
    '11 позиций',
    '21 позиция',
  ]);
});

it('срок отгрузки пишет с тире', () => {
  expect(plain(formatEta('5-7 рабочих дней после оплаты'))).toBe('5–7 рабочих дней после оплаты');
});
