// Собирает PDF-счёт из той же заявки, что видна в кабинете.
// Запускается сам перед dev и build, вручную: npm run invoice
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const pdfmake = require('pdfmake');
const robotoFonts = require('pdfmake/fonts/Roboto.js');

const root = new URL('../', import.meta.url);
const order = JSON.parse(await readFile(new URL('src/data/order.json', root), 'utf8'));

const money = new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const rub = (kopecks) => money.format(kopecks / 100).replace(/\u202f/g, '\u00a0');

const matched = order.items.filter((item) => item.status === 'matched');
const pending = order.items.filter((item) => item.status !== 'matched');
const total = matched.reduce((sum, item) => sum + item.lineTotalKopecks, 0);

// Неверный счёт хуже, чем упавшая сборка.
for (const item of matched) {
  if (item.quantity * item.unitPriceKopecks !== item.lineTotalKopecks) {
    throw new Error(`Позиция ${item.id}: количество × цена не совпадает с суммой`);
  }
}
if (total !== order.totalKopecks) {
  throw new Error(`Сумма позиций ${total} не совпадает с итогом заявки ${order.totalKopecks}`);
}

const ink = '#18262f';
const soft = '#4c5c66';
const line = '#cdd6db';

const cell = (text, extra = {}) => ({ text, margin: [0, 5, 0, 5], ...extra });
const right = { alignment: 'right', noWrap: true };

const definition = {
  info: { title: `Учебный счёт № ${order.invoice.number}`, author: 'Прототип кабинета покупателя' },
  pageSize: 'A4',
  pageMargins: [44, 44, 44, 56],
  defaultStyle: { font: 'Roboto', fontSize: 10, color: ink, lineHeight: 1.2 },
  content: [
    { text: `Учебный счёт № ${order.invoice.number}`, fontSize: 20, bold: true },
    { text: `по заявке № ${order.number}`, fontSize: 12, color: soft, margin: [0, 2, 0, 14] },
    {
      table: {
        widths: ['*'],
        body: [
          [
            {
              text: 'Учебный документ, не для реальных платежей. Все реквизиты вымышленные.',
              bold: true,
              fontSize: 11,
              margin: [10, 7, 10, 7],
            },
          ],
        ],
      },
      layout: {
        fillColor: () => '#fbe7da',
        hLineColor: () => '#c05c2b',
        vLineColor: () => '#c05c2b',
      },
      margin: [0, 0, 0, 16],
    },
    {
      columns: [
        {
          width: '*',
          stack: [
            { text: 'Поставщик', color: soft },
            { text: 'ООО Учебный поставщик', bold: true },
            'Вымышленная организация, банковские реквизиты не указаны',
          ],
        },
        {
          width: '*',
          stack: [
            { text: 'Плательщик', color: soft },
            { text: order.payer.name, bold: true },
            `ИНН ${order.payer.inn}, КПП ${order.payer.kpp}`,
            order.payer.address,
            order.payer.email,
          ],
        },
      ],
      columnGap: 24,
      margin: [0, 0, 0, 18],
    },
    {
      table: {
        headerRows: 1,
        widths: [16, '*', 'auto', 'auto', 'auto'],
        body: [
          [
            cell('№', { bold: true }),
            cell('Товар', { bold: true }),
            cell('Кол-во', { bold: true, ...right }),
            cell('Цена, ₽', { bold: true, ...right }),
            cell('Сумма, ₽', { bold: true, ...right }),
          ],
          ...matched.map((item) => [
            cell(String(item.id), { color: soft }),
            {
              stack: [item.supplierName, { text: `Артикул ${item.supplierSku}`, color: soft, fontSize: 8.5 }],
              margin: [0, 5, 0, 5],
            },
            cell(`${item.quantity}\u00a0${item.unit}`, right),
            cell(rub(item.unitPriceKopecks), right),
            cell(rub(item.lineTotalKopecks), right),
          ]),
        ],
      },
      layout: {
        hLineWidth: (index) => (index === 0 ? 0 : index === 1 ? 1.2 : 0.6),
        hLineColor: (index) => (index === 1 ? ink : line),
        vLineWidth: () => 0,
        paddingLeft: (index) => (index === 0 ? 0 : 7),
        paddingRight: (index, node) => (index === node.table.widths.length - 1 ? 0 : 7),
      },
    },
    {
      text: `Итого к оплате: ${rub(total)}\u00a0₽`,
      fontSize: 15,
      bold: true,
      alignment: 'right',
      margin: [0, 14, 0, 14],
    },
    { text: 'Сумма учебная, отдельное начисление НДС не предусмотрено.' },
    ...pending.map((item) => ({
      text: `Позиция ${item.id} «${item.clientName}», ${item.quantity}\u00a0${item.unit}, в счёт и в итог не входит: на момент выставления счёта товар не подобран, цены нет.`,
      margin: [0, 6, 0, 0],
    })),
  ],
  footer: (page, pages) => ({
    columns: [
      'Учебный документ, не для реальных платежей',
      { text: `${page} из ${pages}`, alignment: 'right' },
    ],
    color: soft,
    fontSize: 8.5,
    margin: [44, 20, 44, 0],
  }),
};

pdfmake.setFonts(robotoFonts);
pdfmake.setLocalAccessPolicy?.((path) => path.includes('Roboto'));
pdfmake.setUrlAccessPolicy?.(() => false);

const target = new URL(`public/invoice-${order.invoice.number}.pdf`, root);
await writeFile(target, await pdfmake.createPdf(definition).getBuffer());
console.log(`Счёт собран: ${fileURLToPath(target)}`);
