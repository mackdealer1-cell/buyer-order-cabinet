import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { order } from '../domain/order';
import { SCENARIOS, STAGES } from '../domain/status';
import { PaymentPanel } from './PaymentPanel';
import { PositionsTable } from './PositionsTable';

const text = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/[\u00a0\u202f\s]+/g, ' ');

describe('позиция без предложения', () => {
  it('объясняется словами и никогда не выглядит бесплатной', () => {
    for (const stage of STAGES) {
      const page = text(renderToStaticMarkup(<PositionsTable order={order} stage={stage} />));
      expect(page).toContain('Тройник DN160/110 45°');
      expect(page).not.toMatch(/(^|\s)0(,00)? ₽/);
      expect(page).not.toMatch(/null|NaN|undefined/);
    }
  });
});

describe('цены и счёт', () => {
  it('до подбора ни цен, ни счёта нет', () => {
    const { accepted } = SCENARIOS;
    expect(renderToStaticMarkup(<PositionsTable order={order} stage="accepted" />)).not.toContain('₽');
    const payment = renderToStaticMarkup(<PaymentPanel order={order} state={accepted} />);
    expect(payment).not.toContain('₽');
    expect(payment).not.toContain('download');
  });

  it('во время подбора итог подписан как неполный, счёт можно скачать', () => {
    const html = renderToStaticMarkup(<PaymentPanel order={order} state={SCENARIOS.matching} />);
    expect(text(html)).toContain('131 786 ₽');
    expect(text(html)).toContain('за 9 из 10 позиций');
    expect(html).toContain('download="Счёт-DEMO-853933.pdf"');
  });
});
