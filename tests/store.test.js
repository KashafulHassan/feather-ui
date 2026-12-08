import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore, shallowEqual } from '../src/store.js';

test('setState merges and notifies subscribers', () => {
  const store = createStore({ count: 0 });
  let seen;
  store.subscribe((s) => (seen = s.count));
  store.setState({ count: 1 });
  assert.equal(seen, 1);
  assert.equal(store.getState().count, 1);
});

test('unsubscribe stops notifications', () => {
  const store = createStore({});
  let n = 0;
  const off = store.subscribe(() => n++);
  off();
  store.setState({ a: 1 });
  assert.equal(n, 0);
});

test('shallowEqual compares shallowly', () => {
  assert.equal(shallowEqual({ a: 1 }, { a: 1 }), true);
  assert.equal(shallowEqual({ a: 1 }, { a: 2 }), false);
  assert.equal(shallowEqual('x', 'x'), true);
});