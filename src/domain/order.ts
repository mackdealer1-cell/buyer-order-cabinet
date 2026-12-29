import source from '../data/order.json';

export interface MatchedItem {
  id: number;
  clientName: string;
  supplierName: string;
  supplierSku: string;
  quantity: number;
  unit: string;
  unitPriceKopecks: number;
  lineTotalKopecks: number;
  shippingEta: string | null;
  status: 'matched';
}

export interface PendingItem {
  id: number;
  clientName: string;
  supplierName: null;
  supplierSku: null;
  quantity: number;
  unit: string;
  unitPriceKopecks: null;
  lineTotalKopecks: null;
  shippingEta: null;
  status: 'pending';
}

export type OrderItem = MatchedItem | PendingItem;

export interface Order {
  number: string;
  paymentStatus: 'unpaid' | 'paid';
  processedCount: number;
  totalCount: number;
  totalKopecks: number;
  payer: {
    name: string;
    inn: string;
    kpp: string;
    address: string;
    email: string;
    note: string;
  };
  invoice: { number: string; note: string };
  items: OrderItem[];
}

export const order = source as Order;

export const isMatched = (item: OrderItem): item is MatchedItem => item.status === 'matched';
export const isPending = (item: OrderItem): item is PendingItem => item.status === 'pending';

/** Сумма только по позициям с ценой. Позиция без цены не считается нулём, она в расчёт не входит. */
export function matchedTotalKopecks(items: OrderItem[]): number {
  return items.filter(isMatched).reduce((sum, item) => sum + item.lineTotalKopecks, 0);
}

export interface ShippingGroup {
  eta: string;
  count: number;
}

/** Сколько позиций отгрузят в каждый из сроков. Позиции без срока пропускаем. */
export function shippingGroups(items: OrderItem[]): ShippingGroup[] {
  const groups = new Map<string, number>();
  for (const item of items) {
    if (item.shippingEta) groups.set(item.shippingEta, (groups.get(item.shippingEta) ?? 0) + 1);
  }
  return [...groups].map(([eta, count]) => ({ eta, count }));
}
