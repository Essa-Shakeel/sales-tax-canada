// UI wiring for Canadian Sales Tax Calculator.
import { $, money, pct, readForm, onInput, kpis, table, rowEditor, seg, ready } from './ui.js';
import { donutChart } from './chart.js';
import { RATES, addTax, backOut } from './calc.js';

const form = $('#inputs');
let mode = 'add';

const editor = rowEditor($('#lines'), {
  columns: [
    { key: 'name', label: 'Item', type: 'text' },
    { key: 'amount', label: 'Amount ($)', type: 'number', min: 0 },
    { key: 'taxable', label: 'Taxable', type: 'checkbox' },
  ],
  rows: [
    { name: 'Vanity and faucet', amount: 1189, taxable: true },
    { name: 'Delivery', amount: 75.5, taxable: true },
    { name: 'Municipal permit', amount: 120, taxable: false },
  ],
  blank: { name: '', amount: 0, taxable: true },
  addLabel: '+ Add item',
  onChange: () => render(),
});

seg($('#mode'), [['add', 'Add tax to prices'], ['back', 'Back out tax']], 'add', (v) => {
  mode = v;
  render();
});

function render() {
  const v = readForm(form);
  $('#addPanel').hidden = mode !== 'add';
  $('#backPanel').hidden = mode !== 'back';

  const code = v.province;
  const r = mode === 'add' ? addTax(editor.get(), code) : backOut(v.total, code);
  const pretax = mode === 'add' ? r.subtotal : r.base;
  const rate = r.parts.reduce((t, p) => t + p.rate, 0) / 100;

  kpis($('#kpis'), [
    { label: 'Pre-tax amount', value: money(pretax) },
    { label: 'Sales tax', value: money(r.tax), tone: 'warn' },
    { label: 'Total with tax', value: money(r.total), tone: 'main' },
    { label: 'Combined rate', value: pct(rate, 3) },
  ]);

  const name = RATES.provinces[code].name;
  $('#verdict').textContent = mode === 'add'
    ? `${name} tax on ${money(r.taxableBase)} of taxable items is ${money(r.tax)}, so the total comes to ${money(r.total)}.`
    : `A total of ${money(r.total)} includes ${money(r.tax)} of ${name} tax on a pre-tax price of ${money(r.base)}.`;

  table($('#table'), ['Tax', 'Rate', 'Amount'],
    [...r.parts.map((p) => [p.label, pct(p.rate / 100, 3), money(p.amount)]), ['Total tax', pct(rate, 3), money(r.tax)]],
    { num: [1, 2] });

  donutChart($('#chart'), {
    labels: ['Pre-tax', ...r.parts.map((p) => p.label)],
    data: [pretax, ...r.parts.map((p) => p.amount)],
    y: (x) => money(x, 2),
    center: `Total ${money(r.total)}`,
  });
}

onInput(form, render);
render();
ready();
