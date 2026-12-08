import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchPath } from '../src/router.js';

test('matches a static path', () => {
  assert.deepEqual(matchPath('/notes', '/notes'), {});
});

test('extracts :params', () => {
  assert.deepEqual(matchPath('/todos/:id', '/todos/42'), { id: '42' });
});

test('rejects different lengths and segments', () => {
  assert.equal(matchPath('/a', '/a/b'), null);
  assert.equal(matchPath('/a', '/b'), null);
});