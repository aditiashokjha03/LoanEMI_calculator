import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateEmi, formatCurrency, validateLoanInputs } from '../src/emi.js';

test('calculateEmi computes standard amortized loan correctly', () => {
  // $100,000 at 10% annual for 12 months
  const res = calculateEmi({ amount: 100000, annualRate: 10, tenureMonths: 12 });
  assert.ok(Math.abs(res.emi - 8791.59) < 0.01);
  assert.ok(Math.abs(res.totalPayment - 105499.06) < 0.05);
  assert.ok(Math.abs(res.totalInterest - 5499.06) < 0.05);
  assert.ok(Math.abs(res.principalShare + res.interestShare - 100) < 1e-6);
});

test('calculateEmi handles 0% interest loans without division by zero', () => {
  const res = calculateEmi({ amount: 12000, annualRate: 0, tenureMonths: 24 });
  assert.equal(res.emi, 500);
  assert.equal(res.totalInterest, 0);
  assert.equal(res.totalPayment, 12000);
  assert.equal(res.principalShare, 100);
  assert.equal(res.interestShare, 0);
});

test('validateLoanInputs accepts valid years and decimal years with whole months', () => {
  const ok = validateLoanInputs({ amount: '250000', rate: '7.5', tenure: '1.5', tenureUnit: 'years' });
  assert.equal(ok.valid, true);
  assert.equal(ok.values.tenureMonths, 18);
});

test('validateLoanInputs rejects invalid amount, rate, and tenure values', () => {
  const res = validateLoanInputs({ amount: '-500', rate: '120', tenure: '1.3', tenureUnit: 'years' });
  assert.equal(res.valid, false);
  assert.ok(res.errors.amount);
  assert.ok(res.errors.rate);
  assert.ok(res.errors.tenure);
});

test('validateLoanInputs rejects empty strings and fractional months', () => {
  const empty = validateLoanInputs({ amount: '', rate: '', tenure: '', tenureUnit: 'months' });
  assert.equal(empty.valid, false);
  assert.ok(empty.errors.amount);
  assert.ok(empty.errors.rate);
  assert.ok(empty.errors.tenure);

  const fracMonths = validateLoanInputs({ amount: 50000, rate: 8, tenure: 12.5, tenureUnit: 'months' });
  assert.equal(fracMonths.valid, false);
  assert.ok(fracMonths.errors.tenure);
});

test('formatCurrency formats USD and falls back gracefully on bad currency codes', () => {
  assert.equal(formatCurrency(1234.5, { currency: 'USD', locale: 'en-US' }), '$1,234.50');
  assert.equal(formatCurrency(1234.5, { currency: 'INVALID', locale: 'en-US' }), '$1,234.50');
});
