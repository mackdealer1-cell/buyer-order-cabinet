import { pendingWords } from '../domain/content';
import { countPositions, formatMoney } from '../domain/format';
import { isMatched, isPending, matchedTotalKopecks, type Order } from '../domain/order';
import type { Decision } from '../domain/status';

interface Props {
  order: Order;
  onDecide: (decision: Decision) => void;
}

export function DecisionPanel({ order, onDecide }: Props) {
  const pending = order.items.filter(isPending);
  if (pending.length === 0) return null;

  const words = pendingWords(pending);

  const matchedCount = order.items.filter(isMatched).length;
  const total = formatMoney(matchedTotalKopecks(order.items));

  return (
    <section className="decision" aria-labelledby="decision-title">
      <h2 id="decision-title">Нужно ваше решение: что делать {words.about}?</h2>
      <div className="decision__options">
        <div>
          <button
            type="button"
            className="button button--light"
            aria-describedby="option-proceed"
            onClick={() => onDecide('proceedWithout')}
          >
            Продолжить {words.withoutThem}
          </button>
          <p id="option-proceed">
            В заказе останется {countPositions(matchedCount)}. Сумма {total} станет окончательной, счёт можно
            будет оплатить.
          </p>
        </div>
        <div>
          <button
            type="button"
            className="button button--outline"
            aria-describedby="option-search"
            onClick={() => onDecide('keepSearching')}
          >
            Искать дальше
          </button>
          <p id="option-search">
            Вернём {words.noun} в подбор. Когда товар найдётся, пока неизвестно. Сумма после этого вырастет.
          </p>
        </div>
      </div>
    </section>
  );
}
