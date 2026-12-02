// Canadian sales tax: GST, HST, PST, RST and QST by province. Pure functions, unit-tested in Node.
import { round2, sum } from './fin.js';

/**
 * Sales tax rates in percent, verify for the current year before publishing.
 * QST is charged on the price before GST, and both apply to the same base.
 */
export const RATES = {
  asOf: 2026,
  provinces: {
    AB: { name: 'Alberta', components: [{ label: 'GST', rate: 5 }] },
    BC: { name: 'British Columbia', components: [{ label: 'GST', rate: 5 }, { label: 'PST', rate: 7 }] },
    MB: { name: 'Manitoba', components: [{ label: 'GST', rate: 5 }, { label: 'RST', rate: 7 }] },
    NB: { name: 'New Brunswick', components: [{ label: 'HST', rate: 15 }] },
    NL: { name: 'Newfoundland and Labrador', components: [{ label: 'HST', rate: 15 }] },
    NS: { name: 'Nova Scotia', components: [{ label: 'HST', rate: 14 }] },
    NT: { name: 'Northwest Territories', components: [{ label: 'GST', rate: 5 }] },
    NU: { name: 'Nunavut', components: [{ label: 'GST', rate: 5 }] },
    ON: { name: 'Ontario', components: [{ label: 'HST', rate: 13 }] },
    PE: { name: 'Prince Edward Island', components: [{ label: 'HST', rate: 15 }] },
    QC: { name: 'Quebec', components: [{ label: 'GST', rate: 5 }, { label: 'QST', rate: 9.975 }] },
    SK: { name: 'Saskatchewan', components: [{ label: 'GST', rate: 5 }, { label: 'PST', rate: 6 }] },
    YT: { name: 'Yukon', components: [{ label: 'GST', rate: 5 }] },
  },
};

/** Each tax component on a base, rounded to cents separately. Unknown province gives no tax. */
export function taxComponents(base, code, rates = RATES) {
  const p = rates.provinces[code];
  if (!p) return { parts: [], tax: 0 };
  const parts = p.components.map((c) => ({ label: c.label, rate: c.rate, amount: round2(base * c.rate / 100) }));
  return { parts, tax: round2(sum(parts.map((x) => x.amount))) };
}

/**
 * Add tax to prices. lines: [{amount, taxable}], taxable defaults to true.
 * Only taxable lines carry tax; the rest are added at face value.
 */
export function addTax(lines, code, rates = RATES) {
  const items = (lines || []).map((l) => ({
    amount: Math.max(0, Number(l.amount) || 0),
    taxable: l.taxable !== false,
  }));
  const subtotal = round2(sum(items.map((x) => x.amount)));
  const taxableBase = round2(sum(items.filter((x) => x.taxable).map((x) => x.amount)));
  const t = taxComponents(taxableBase, code, rates);
  return { subtotal, taxableBase, parts: t.parts, tax: t.tax, total: round2(subtotal + t.tax) };
}

/** Back the tax out of a tax-inclusive total (all of it taxable). */
export function backOut(total, code, rates = RATES) {
  const p = rates.provinces[code];
  const rate = p ? sum(p.components.map((c) => c.rate)) / 100 : 0;
  const base = round2(Math.max(0, Number(total) || 0) / (1 + rate));
  const t = taxComponents(base, code, rates);
  return { base, parts: t.parts, tax: t.tax, total: round2(base + t.tax) };
}
