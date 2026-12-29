import test from 'node:test';
import assert from 'node:assert/strict';
import { parseQuery, sampleResults } from '../src/query.js';
import { products } from '../src/catalog.js';
test('defaults and invalid parameters', () => {
  assert.equal(parseQuery(new URLSearchParams()).value.limit,8);
  assert.equal(parseQuery(new URLSearchParams('page=0&limit=51&sort=bad&min=90&max=20')).errors.length,4);
});
test('filter, sort and paginate together', () => {
  const {value} = parseQuery(new URLSearchParams('category=tops&sort=price-asc&limit=2&page=2'));
  const result = sampleResults(products,value);
  assert.equal(result.total,6);
  assert.equal(result.items.length,2);
  assert.ok(result.items.every(p => p.category === 'tops'));
  assert.ok(result.items[0].price <= result.items[1].price);
});
test('search and empty results', () => {
  const {value} = parseQuery(new URLSearchParams('q=not-a-product'));
  assert.equal(sampleResults(products,value).total,0);
});
