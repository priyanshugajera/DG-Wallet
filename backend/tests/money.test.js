import test from 'node:test';
import assert from 'node:assert/strict';
import { toPaise, fromPaise, normalizeIdentifier } from '../src/utils/money.js';

test('converts rupees to integer paise', () => {
  assert.equal(toPaise('100'), 10000);
  assert.equal(toPaise('100.5'), 10050);
  assert.equal(toPaise('0.01'), 1);
});

test('formats integer paise as rupees', () => {
  assert.equal(fromPaise(10050), '100.50');
  assert.equal(fromPaise(0), '0.00');
});

test('rejects invalid, zero, negative, too-precise, and oversized amounts', () => {
  for (const value of ['0', '-10', '1.999', 'abc', '1000001']) assert.throws(() => toPaise(value));
});

test('normalizes a recipient identifier and rejects too-short values', () => {
  assert.equal(normalizeIdentifier('  aarav  '), 'aarav');
  assert.throws(() => normalizeIdentifier('a'));
});
