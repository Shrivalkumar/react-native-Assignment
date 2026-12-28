// Development tests for the pure cart update functions used by CartContext.
// Run with:  npm run test:cart      (Node 22.18+ strips the TypeScript types itself)
import assert from 'node:assert/strict';
import { test } from 'node:test';

import * as cart from '../src/context/cartUpdates.ts';

const product = (id, name, price, quantity = '1 pc') => ({
  id,
  name,
  image: 'https://example.invalid/p.png',
  category_id: '1',
  quantity,
  price,
});

const notebook = product('101', 'Spiral Notebook', 50, '200 pages');
const pen = product('102', 'Gel Pen', 30, 'Pack of 1');
const notebookTwin = product('999', 'Spiral Notebook', 50, '200 pages'); // same name, different id

// ---------------- A11 ----------------
test('A11: adding the same product twice gives one row with count 2', () => {
  let items = [];
  items = cart.addItem(items, notebook);
  items = cart.addItem(items, notebook);
  assert.equal(items.length, 1);
  assert.equal(items[0].count, 2);
  assert.equal(cart.countOf(items, '101'), 2);
});

test('A11: same display name but a different id stays as two independent rows', () => {
  let items = [];
  items = cart.addItem(items, notebook);
  items = cart.addItem(items, notebookTwin);
  items = cart.addItem(items, notebookTwin);
  assert.equal(items.length, 2);
  assert.equal(cart.countOf(items, '101'), 1);
  assert.equal(cart.countOf(items, '999'), 2);
});

test('A11: updates never mutate the previous state', () => {
  const first = cart.addItem([], notebook);
  const frozenRow = Object.freeze(first[0]);
  const before = Object.freeze([frozenRow]);
  const after = cart.addItem(before, notebook); // would throw in strict mode if it mutated
  assert.notEqual(after, before);
  assert.notEqual(after[0], frozenRow);
  assert.equal(frozenRow.count, 1);
  assert.equal(after[0].count, 2);
  // package quantity is untouched by the selected count
  assert.equal(after[0].product.quantity, '200 pages');
});

test('A11: empty initial state reports zero for any id', () => {
  assert.equal(cart.countOf([], '101'), 0);
});
