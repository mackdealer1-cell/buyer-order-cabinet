import { countPositions, formatEta, formatMoney, formatProductName, formatQuantity } from './format';
import {
  isMatched,
  isPending,
  matchedTotalKopecks,
  shippingGroups,
  type Order,
  type PendingItem,
} from './order';
import type { Decision, OrderState, Stage } from './status';

export interface StageContent {
  headline: string;
  now: string;
  /** Что нужно от покупателя. null, если вопрос задаёт отдельный блок с кнопками. */
  action: { required: boolean; text: string } | null;
  next: string;
}

export interface TotalContent {
  scope: string;
  explanation: string;
}

const describePending = (items: PendingItem[]) =>
  items
    .map((item) => `«${formatProductName(item.clientName)}», ${formatQuantity(item.quantity, item.unit)}`)
    .join('; ');

const pendingNumbers = (items: PendingItem[]) =>
  items.length === 1
    ? `позиция ${items[0]?.id}`
    : `позиции ${items.map((item) => item.id).join(', ')}`;

/** Точка в конце, если её ещё нет: «4 шт.» вторая не нужна. */
const sentence = (text: string) => (text.endsWith('.') ? text : `${text}.`);

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** «7 позиций за 2–3 рабочих дня, 2 позиции за 5–7 рабочих дней» */
function shippingSummary(order: Order): string {
  return shippingGroups(order.items)
    .map(({ eta, count }) => `${countPositions(count)} за ${formatEta(eta.replace(' после оплаты', ''))}`)
    .join(', ');
}

/** Тексты верхнего блока: что происходит, что нужно от покупателя, что дальше. */
export function stageContent(order: Order, { stage }: OrderState): StageContent {
  const matched = order.items.filter(isMatched);
  const pending = order.items.filter(isPending);
  const total = formatMoney(matchedTotalKopecks(order.items));
  const missing = pendingNumbers(pending);

  const content: Record<Stage, StageContent> = {
    accepted: {
      headline: 'Заявку приняли, скоро начнём подбор',
      now: `Получили ваш список, в нём ${countPositions(order.items.length)}. Проверяем названия и количество.`,
      action: { required: false, text: 'Пока ничего не нужно. Проверьте, всё ли на месте в списке ниже.' },
      next: 'Подберём товары у поставщиков. По каждой позиции появятся цена и срок отгрузки.',
    },
    matching: {
      headline: `Подобрали ${matched.length} из ${countPositions(order.items.length)}`,
      now: sentence(`Осталось найти ${describePending(pending)}`),
      action: { required: false, text: 'Пока ничего не нужно. Предложенные товары и счёт уже можно посмотреть.' },
      next: 'Когда найдём товар, обновим сумму и счёт. Если не найдём, спросим, как поступить.',
    },
    decision: {
      headline: 'Одну позицию найти не удалось',
      now: `${sentence(`Поставщика не нашли: ${describePending(pending)}`)} Остальные ${countPositions(matched.length)} готовы.`,
      action: null,
      next: 'После вашего ответа согласуем состав или вернёмся к поиску.',
    },
    agreed: {
      headline: 'Состав согласован, счёт можно оплатить',
      now: `В заказе ${countPositions(matched.length)}. ${capitalize(missing)} в него не входит.`,
      action: { required: true, text: `Оплатить счёт на ${total}. Больше сумма не изменится.` },
      next: `После оплаты отгрузим ${shippingSummary(order)}.`,
    },
    preparing: {
      headline: 'Оплата получена, готовим отгрузку',
      now: `Собираем ${countPositions(matched.length)} у поставщиков.`,
      action: { required: false, text: 'Ничего не нужно.' },
      next: `Отгрузим ${shippingSummary(order)}. Срок считаем со дня оплаты.`,
    },
    shipped: {
      headline: 'Заказ отгружен',
      now: `Отгрузили ${countPositions(matched.length)}.`,
      action: { required: false, text: 'При получении сверьте товары и количество со списком ниже.' },
      next: 'Это последний этап, обработка заявки завершена.',
    },
  };

  return content[stage];
}

/** Подпись к итогу: за что эта сумма и может ли она измениться. null, пока цен нет. */
export function totalContent(order: Order, { stage }: OrderState): TotalContent | null {
  const matched = order.items.filter(isMatched);
  const pending = order.items.filter(isPending);
  const missing = capitalize(pendingNumbers(pending));
  const partial = `за ${matched.length} из ${countPositions(order.items.length)}`;
  const final = `за ${countPositions(matched.length)}, сумма окончательная`;

  switch (stage) {
    case 'accepted':
      return null;
    case 'matching':
      return {
        scope: partial,
        explanation: `${missing} сюда не входит: цены на неё ещё нет. Когда подберём товар, сумма вырастет. Оплачивать удобнее после этого.`,
      };
    case 'decision':
      return {
        scope: partial,
        explanation: `${missing} сюда не входит. Если продолжить без неё, сумма останется такой. Если товар найдётся, она вырастет.`,
      };
    case 'agreed':
      return { scope: final, explanation: `${missing} в заказ не входит и на сумму не влияет.` };
    case 'preparing':
    case 'shipped':
      return { scope: `за ${countPositions(matched.length)}`, explanation: 'Счёт оплачен полностью.' };
  }
}

export interface PendingView {
  title: string;
  details: string;
}

/** Как показать позицию без предложения. Ни нуля, ни прочерка: словами, что с ней происходит. */
export function pendingView(stage: Stage): PendingView {
  switch (stage) {
    case 'accepted':
    case 'matching':
      return { title: 'Ещё подбираем', details: 'Цена и срок появятся, когда найдём товар' };
    case 'decision':
      return { title: 'Поставщика не нашли', details: 'Ждём вашего решения, цены нет' };
    default:
      return { title: 'Не входит в заказ', details: 'В сумму и в отгрузку не включена' };
  }
}

/** Подтверждение после выбора покупателя. */
export function decisionNotice(order: Order, decision: Decision): string {
  const numbers = order.items.filter(isPending).map((item) => item.id).join(', ');
  return decision === 'proceedWithout'
    ? `Приняли ваше решение: продолжаем без позиции ${numbers}.`
    : `Приняли ваше решение: ищем позицию ${numbers} дальше.`;
}
