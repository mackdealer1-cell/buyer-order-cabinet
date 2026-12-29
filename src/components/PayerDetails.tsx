import type { Order } from '../domain/order';

export function PayerDetails({ order }: { order: Order }) {
  const { payer } = order;
  return (
    <section className="payer" aria-labelledby="payer-title">
      <h2 id="payer-title">Плательщик</h2>
      <dl>
        <div>
          <dt>Организация</dt>
          <dd>{payer.name}</dd>
        </div>
        <div>
          <dt>ИНН</dt>
          <dd>{payer.inn}</dd>
        </div>
        <div>
          <dt>КПП</dt>
          <dd>{payer.kpp}</dd>
        </div>
        <div>
          <dt>Адрес</dt>
          <dd>{payer.address}</dd>
        </div>
        <div>
          <dt>Почта</dt>
          <dd>{payer.email}</dd>
        </div>
      </dl>
      <p className="payer__note">{payer.note}</p>
    </section>
  );
}
