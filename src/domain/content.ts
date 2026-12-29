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

/** Формы слов для позиций без предложения: их может быть одна или несколько. */
export function pendingWords(items: PendingItem[]) {
  const ids = items.map((item) => item.id).join(', ');
  return items.length === 1
    ? {
        subject: `Позиция ${ids}`,
        object: `позицию ${ids}`,
        without: `без позиции ${ids}`,
        about: `с позицией ${ids}`,
        excluded: 'не входит',
        noPrice: 'цены на неё ещё нет',
        withoutThem: 'без неё',
        noun: 'позицию',
      }
    : {
        subject: `Позиции ${ids}`,
        object: `позиции ${ids}`,
        without: `без позиций ${ids}`,
        about: `с позициями ${ids}`,
        excluded: 'не входят',
        noPrice: 'цен на них ещё нет',
        withoutThem: 'без них',
        noun: 'позиции',
      };
}

/** Точка в конце, если её ещё нет: «4 шт.» вторая не нужна. */
const sentence = (text: string) => (text.endsWith('.') ? text : `${text}.`);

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
  const words = pendingWords(pending);

  const content: Record<Stage, StageContent> = {
    accepted: {
      headline: 'Заявку приняли, скоро начнём подбор',
      now: `Получили ваш список, в нём ${countPositions(order.items.length)}. Проверяем названия и количество.`,
      action: { required: false, text: 'Пока ничего не нужно.' },
      next: 'Подберём товары у поставщиков. По каждой позиции появятся цена и срок отгрузки.',
    },
    matching: {
      headline: `Подобрали ${matched.length} из ${countPositions(order.items.length)}`,
      now: sentence(`Осталось найти ${describePending(pending)}`),
      action: { required: false, text: 'Пока ничего не нужно. Предложенные товары и счёт уже можно посмотреть.' },
      next: 'Когда найдём товар, обновим сумму и счёт. Если не найдём, спросим, как поступить.',
    },
    decision: {
      headline:
        pending.length === 1
          ? 'Одну позицию найти не удалось'
          : `Не удалось найти ${countPositions(pending.length)}`,
      now: `${sentence(`Поставщика не нашли: ${describePending(pending)}`)} Остальные ${countPositions(matched.length)} готовы.`,
      action: null,
      next: 'После вашего ответа согласуем состав или вернёмся к поиску.',
    },
    agreed: {
      headline: 'Состав согласован, счёт можно оплатить',
      now:
        `В заказе ${countPositions(matched.length)}.` +
        (pending.length > 0 ? ` ${words.subject} в него ${words.excluded}.` : ''),
      action: { required: true, text: `Оплатить счёт на ${total}. Для этого состава сумма окончательная.` },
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
      action: { required: false, text: 'При получении сверьте товары со списком ниже. Если что-то не сойдётся, сообщите менеджеру.' },
      next: 'Это последний этап, обработка заявки завершена.',
    },
  };

  return content[stage];
}

/** Подпись к итогу: за что эта сумма и может ли она измениться. null, пока цен нет. */
export function totalContent(order: Order, { stage, payment }: OrderState): TotalContent | null {
  const matched = order.items.filter(isMatched);
  const pending = order.items.filter(isPending);
  const words = pendingWords(pending);
  const partial = `за ${matched.length} из ${countPositions(order.items.length)}`;
  const final = `за ${countPositions(matched.length)}, сумма окончательная`;

  switch (stage) {
    case 'accepted':
      return null;
    case 'matching':
      return {
        scope: partial,
        explanation:
          `${words.subject} сюда ${words.excluded}: ${words.noPrice}. Когда подберём товар, сумма вырастет. ` +
          (payment === 'paid' ? 'Доплату выставим отдельно.' : 'Лучше дождаться этого и оплатить всё сразу.'),
      };
    case 'decision':
      return {
        scope: partial,
        explanation: `${words.subject} сюда ${words.excluded}. Если продолжить ${words.withoutThem}, сумма останется такой. Если товар найдётся, она вырастет.`,
      };
    case 'agreed':
      return {
        scope: final,
        explanation:
          pending.length > 0
            ? `${words.subject} в заказ ${words.excluded}, на сумму это не влияет.`
            : 'Все позиции заявки вошли в заказ.',
      };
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
  const words = pendingWords(order.items.filter(isPending));
  return decision === 'proceedWithout'
    ? `Приняли ваше решение: продолжаем ${words.without}.`
    : `Приняли ваше решение: ищем ${words.object} дальше.`;
}
