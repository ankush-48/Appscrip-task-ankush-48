import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { createRepository } from '../src/repository.js';
import { parseQuery } from '../src/query.js';
import { categories,products } from '../src/catalog.js';

test('migration and PostgreSQL catalog queries',async () => {
  const db = new PGlite();
  try {
    await db.exec(await readFile(new URL('../migrations/001_initial.sql',import.meta.url),'utf8'));
    for (const c of categories) await db.query('INSERT INTO categories(id,name) VALUES($1,$2)',[c.id,c.name]);
    for (const p of products) await db.query('INSERT INTO products(id,title,category_id,price,original_price,image,color,rating,reviews,description) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)',
      [p.id,p.title,p.category,p.price,p.originalPrice,p.image,p.color,p.rating,p.reviews,p.description]);
    const repo = createRepository(db);
    assert.equal((await repo.categories()).length,4);
    assert.equal((await repo.product('essential-crew-tee')).price,28);
    assert.equal(await repo.product('missing'),null);
    for (const sort of ['featured','price-asc','price-desc','rating','name']) {
      const {value} = parseQuery(new URLSearchParams('category=tops&min=30&max=80&limit=2&page=1&sort='+sort));
      const r = await repo.list(value);
      assert.equal(r.total,4);
      assert.equal(r.items.length,2);
      assert.ok(r.items.every(p=>p.category==='tops' && p.price>=30 && p.price<=80));
    }
    const {value} = parseQuery(new URLSearchParams('q=utility'));
    assert.equal((await repo.list(value)).total,1);
  } finally { await db.close(); }
});
