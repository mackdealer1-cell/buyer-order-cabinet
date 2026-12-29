const NBSP = '\u00a0';
/** Запрещает перенос строки, сам не виден. */
const WORD_JOINER = '\u2060';

const rubles = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });
const rublesWithKopecks = new Intl.NumberFormat('ru-RU', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** 13178600 → «131 786 ₽». Копейки показываем, только если они есть. */
export function formatMoney(kopecks: number): string {
  const formatter = kopecks % 100 === 0 ? rubles : rublesWithKopecks;
  return `${formatter.format(kopecks / 100)}${NBSP}₽`;
}

export function formatQuantity(quantity: number, unit: string): string {
  return `${rubles.format(quantity)}${NBSP}${unit}`;
}

/** «2-3 рабочих дня» → «2–3 рабочих дня», диапазон не разрывается при переносе. */
export function formatEta(eta: string): string {
  return eta.replace(/(\d)-(\d)/g, `$1${WORD_JOINER}–${WORD_JOINER}$2`).replace(/(\d) /g, `$1${NBSP}`);
}

/** Не даём числу оторваться от единицы, а углу от размера: «3000 мм», «DN110 45°». */
export function formatProductName(name: string): string {
  return name.replace(/(\d) (мм|м)(?![а-яё])/gi, `$1${NBSP}$2`).replace(/ (\d+°)/g, `${NBSP}$1`);
}

const pluralRules = new Intl.PluralRules('ru-RU');

/** Русское склонение: plural(5, ['позиция', 'позиции', 'позиций']) → «позиций». */
export function plural(count: number, [one, few, many]: [string, string, string]): string {
  const rule = pluralRules.select(count);
  if (rule === 'one') return one;
  if (rule === 'few') return few;
  return many;
}

export function countPositions(count: number): string {
  return `${count}${NBSP}${plural(count, ['позиция', 'позиции', 'позиций'])}`;
}
