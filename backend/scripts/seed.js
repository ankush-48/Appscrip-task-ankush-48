import { createPool } from '../src/database.js';
import { categories, products } from '../src/catalog.js';
const pool = createPool();
const client = await pool.connect();
try {
  await client.query('BEGIN');
  for (const c of categories) {
    await client.query('INSERT INTO categories(id,name) VALUES($1,$2) ON CONFLICT(id) DO UPDATE SET name=EXCLUDED.name', [c.id,c.name]);
  }
  for (const [index,p] of products.entries()) {
    await client.query(`INSERT INTO products(id,title,category_id,price,original_price,image,color,rating,reviews,description,sort_order)
      VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
      ON CONFLICT(id) DO UPDATE SET title=EXCLUDED.title,category_id=EXCLUDED.category_id,price=EXCLUDED.price,
      original_price=EXCLUDED.original_price,image=EXCLUDED.image,color=EXCLUDED.color,rating=EXCLUDED.rating,
      reviews=EXCLUDED.reviews,description=EXCLUDED.description,sort_order=EXCLUDED.sort_order`,
      [p.id,p.title,p.category,p.price,p.originalPrice,p.image,p.color,p.rating,p.reviews,p.description,index]);
  }
  await client.query('COMMIT');
  console.log('Seeded ' + products.length + ' products.');
} catch (error) {
  await client.query('ROLLBACK');
  throw error;
} finally { client.release(); await pool.end(); }
