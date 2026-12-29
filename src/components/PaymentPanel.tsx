import { totalContent } from '../domain/content';
import { formatMoney } from '../domain/format';
import { matchedTotalKopecks, type Order } from '../domain/order';
import { PAYMENT_LABEL, type OrderState } from '../domain/status';
import { PaymentIcon } from './icons';

interface Props {
  order: Order;
  state: OrderState;
}

export function PaymentPanel({ order, state }: Props) {
  const total = totalContent(order, state);

  return (
    <section className="payment" aria-labelledby="payment-title">
      <h2 id="payment-title">Оплата</h2>
      <p className={`payment__status payment__status--${state.payment}`}>
        <PaymentIcon payment={state.payment} />
        {PAYMENT_LABEL[state.payment]}
      </p>

      {total ? (
        <>
          <p className="payment__total">{formatMoney(matchedTotalKopecks(order.items))}</p>
          <p className="payment__scope">{total.scope}</p>
          <p className="payment__note">{total.explanation}</p>
          <a
            className="button button--primary"
            href={`/invoice-${order.invoice.number}.pdf`}
            download={`Счёт-${order.invoice.number}.pdf`}
          >
            Скачать счёт, PDF
          </a>
          <p className="payment__training">Это прототип: счёт № {order.invoice.number} учебный, не для реальных платежей.</p>
        </>
      ) : (
        <p className="payment__note">
          Сумма и счёт появятся здесь, когда подберём первые товары.
        </p>
      )}
      <div className={total ? 'payment__paper' : 'payment__paper payment__paper--empty'} aria-hidden="true">
        <div />
      </div>
    </section>
  );
}
