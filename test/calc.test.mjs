import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addTax, backOut, taxComponents } from '../js/calc.js';

const near = (a, b, tol = 0.005) => assert.ok(Math.abs(a - b) <= tol, `expected ${b}, got ${a}`);
const one = (amount, taxable = true) => [{ amount, taxable }];

test('spec: Ontario 100 with 13% HST is 113', () => {
  const r = addTax(one(100), 'ON');
  near(r.tax, 13);
  near(r.total, 113);
});

test('spec: 113 tax-inclusive in Ontario backs out to 100', () => {
  const r = backOut(113, 'ON');
  near(r.base, 100);
  near(r.tax, 13);
});

test('spec: Quebec 100 is GST 5 plus QST 9.975 (rounded 9.98), total 114.98', () => {
  const r = addTax(one(100), 'QC');
  near(r.parts[0].amount, 5);
  near(r.parts[1].amount, 9.98); // 9.975 rounded to cents
  near(r.total, 114.98); // 114.975 to cents
});

test('Quebec backing out 114.98 gives a base of 100 (114.98 / 1.14975)', () => {
  const r = backOut(114.98, 'QC');
  near(r.base, 100);
  near(r.total, 114.98);
});

test('British Columbia 100: GST 5 and PST 7 add 12 to the price', () => {
  const r = addTax(one(100), 'BC');
  near(r.parts[0].amount, 5);
  near(r.parts[1].amount, 7);
  near(r.total, 112);
});

test('Nova Scotia 14% and New Brunswick 15% HST', () => {
  near(addTax(one(100), 'NS').total, 114);
  near(addTax(one(100), 'NB').total, 115);
});

test('only taxable lines carry tax: 50 taxable plus 50 exempt in Ontario is 106.50', () => {
  const r = addTax([{ amount: 50, taxable: true }, { amount: 50, taxable: false }], 'ON');
  near(r.subtotal, 100);
  near(r.taxableBase, 50);
  near(r.tax, 6.5);
  near(r.total, 106.5);
});

test('cents rounding: 0.10 at 13% is 0.013, which rounds to 0.01', () => {
  near(addTax(one(0.1), 'ON').tax, 0.01, 1e-9);
});

test('zero, empty and unknown province give zeros and no NaN', () => {
  const e = addTax([], 'ON');
  assert.equal(e.total, 0);
  const u = addTax(one(100), 'XX');
  assert.equal(u.tax, 0);
  assert.equal(u.total, 100);
  assert.equal(backOut(0, 'QC').total, 0);
  assert.deepEqual(taxComponents(100, 'XX').parts, []);
});
