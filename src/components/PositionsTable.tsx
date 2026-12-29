import { pendingView } from '../domain/content';
import { countPositions, formatEta, formatMoney, formatProductName, formatQuantity } from '../domain/format';
import {
  isMatched,
  matchedTotalKopecks,
  type MatchedItem,
  type Order,
  type OrderItem,
  type PendingItem,
} from '../domain/order';
import type { Stage } from '../domain/status';
import { FittingIcon } from './FittingIcon';

interface Props {
  order: Order;
  stage: Stage;
}

/*
 * На узком экране строки таблицы превращаются в карточки через CSS.
 * display: block сбрасывает табличную семантику, поэтому роли указаны явно.
 */
export function PositionsTable({ order, stage }: Props) {
  if (stage === 'accepted') return <RequestedItems order={order} />;

  const matched = order.items.filter(isMatched);
  const pendingCount = order.items.length - matched.length;
  // После согласования это уже не предложение, а состав заказа.
  const isAgreed = stage !== 'matching' && stage !== 'decision';
  const offerLabel = isAgreed ? 'В заказе' : 'Предлагаем';

  return (
    <section className="positions" aria-labelledby="positions-title">
      <h2 id="positions-title">Товары в заявке</h2>
      <p className="positions__hint">
        Поставщики называют товары по-своему, поэтому показываем оба названия. Ду110 и DN110 обозначают один и
        тот же диаметр, 3{'\u00a0'}м и 3000{'\u00a0'}мм одну и ту же длину.
      </p>
      <table className="table" role="table" aria-labelledby="positions-title">
        <thead role="rowgroup">
          <tr role="row">
            <th role="columnheader" scope="col">№</th>
            <th role="columnheader" scope="col">Вы просили</th>
            <th role="columnheader" scope="col">{offerLabel}</th>
            <th role="columnheader" scope="col" className="num">Количество</th>
            <th role="columnheader" scope="col" className="num">Цена</th>
            <th role="columnheader" scope="col" className="num">Сумма</th>
            <th role="columnheader" scope="col">Отгрузка</th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          {order.items.map((item) =>
            isMatched(item) ? (
              <MatchedRow key={item.id} item={item} offerLabel={offerLabel} shipped={stage === 'shipped'} />
            ) : (
              <PendingRow key={item.id} item={item} stage={stage} />
            ),
          )}
        </tbody>
        <tfoot role="rowgroup">
          <tr role="row">
            <th role="rowheader" scope="row" colSpan={5}>
              {isAgreed ? 'Итого за заказ, ' : 'Итого за '}
              {countPositions(matched.length)}
              {!isAgreed && pendingCount > 0 && ' с ценой'}
              {!isAgreed && pendingCount > 0 && <span>Позиции без цены в сумму не входят</span>}
            </th>
            <td role="cell" className="num" colSpan={1}>
              {formatMoney(matchedTotalKopecks(order.items))}
            </td>
            <td role="cell" className="table__filler" />
          </tr>
        </tfoot>
      </table>
    </section>
  );
}

function RequestedCell({ item }: { item: OrderItem }) {
  return (
    <>
      <td role="cell" className="cell-id">
        <FittingIcon item={item} />
        <span className="cell-number">
          <span className="cell-label">Позиция </span>
          {item.id}
        </span>
      </td>
      <td role="cell" className="cell-requested">
        <span className="cell-label">Вы просили</span>
        {formatProductName(item.clientName)}
      </td>
    </>
  );
}

function QuantityCell({ item }: { item: OrderItem }) {
  return (
    <td role="cell" className="cell-quantity num">
      <span className="cell-label">Количество</span>
      {formatQuantity(item.quantity, item.unit)}
    </td>
  );
}

interface MatchedRowProps {
  item: MatchedItem;
  offerLabel: string;
  shipped: boolean;
}

function MatchedRow({ item, offerLabel, shipped }: MatchedRowProps) {
  return (
    <tr role="row">
      <RequestedCell item={item} />
      <td role="cell" className="cell-offer">
        <span className="cell-label">{offerLabel}</span>
        {formatProductName(item.supplierName)}
        <span className="cell-sku">Артикул {item.supplierSku}</span>
      </td>
      <QuantityCell item={item} />
      <td role="cell" className="cell-price num">
        <span className="cell-label">Цена</span>
        {formatMoney(item.unitPriceKopecks)}
      </td>
      <td role="cell" className="cell-total num">
        <span className="cell-label">Сумма</span>
        {formatMoney(item.lineTotalKopecks)}
      </td>
      <td role="cell" className="cell-shipping">
        <span className="cell-label">Отгрузка</span>
        <span className="cell-eta">
          {shipped ? 'Отгружено' : item.shippingEta ? formatEta(item.shippingEta) : 'Срок уточняем'}
        </span>
      </td>
    </tr>
  );
}

interface PendingRowProps {
  item: PendingItem;
  stage: Stage;
}

function PendingRow({ item, stage }: PendingRowProps) {
  const view = pendingView(stage);
  return (
    <tr role="row" className="is-pending" data-stage={stage}>
      <RequestedCell item={item} />
      <td role="cell" className="cell-offer">
        <span className="cell-label">Статус</span>
        <strong>{view.title}</strong>
      </td>
      <QuantityCell item={item} />
      <td role="cell" className="cell-pending" colSpan={3}>
        {view.details}
      </td>
    </tr>
  );
}

function RequestedItems({ order }: { order: Order }) {
  return (
    <section className="positions" aria-labelledby="positions-title">
      <h2 id="positions-title">Товары в заявке</h2>
      <p className="positions__hint">
        Так мы получили ваш список. Когда начнём подбор, рядом с каждым товаром появится предложение с ценой и
        сроком отгрузки.
      </p>
      <table className="table table--requested" role="table" aria-labelledby="positions-title">
        <thead role="rowgroup">
          <tr role="row">
            <th role="columnheader" scope="col">№</th>
            <th role="columnheader" scope="col">Вы просили</th>
            <th role="columnheader" scope="col" className="num">Количество</th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          {order.items.map((item) => (
            <tr role="row" key={item.id}>
              <RequestedCell item={item} />
              <QuantityCell item={item} />
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
