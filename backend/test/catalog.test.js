import test from 'node:test';
import assert from 'node:assert/strict';
import { categories, products } from '../src/catalog.js';
test('seed catalog has unique IDs and valid category references', () => {
  assert.equal(new Set(products.map(p=>p.id)).size,products.length);
  for (const p of products) {
    assert.ok(categories.some(c=>c.id===p.category));
    assert.ok(p.price>=0);
    assert.ok(p.image.endsWith('.webp'));
    assert.equal(typeof p.inStock,'boolean');
  }
});
