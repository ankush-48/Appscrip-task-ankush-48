import { categories, products } from './catalog.js';
import { sampleResults } from './query.js';
const order = {
  featured:'p.sort_order ASC, p.id ASC',
  'price-asc':'p.price ASC, p.id ASC',
  'price-desc':'p.price DESC, p.id ASC',
  rating:'p.rating DESC, p.id ASC',
  name:'p.title ASC, p.id ASC'
};
function product(row) {
  return {id:row.id,title:row.title,category:row.category_id,price:Number(row.price),
    originalPrice:row.original_price === null ? null : Number(row.original_price),
    image:row.image,color:row.color,rating:Number(row.rating),reviews:row.reviews,description:row.description};
}
export function createRepository(pool) {
  if (!pool) return {
    categories: async () => categories,
    product: async id => products.find(p => p.id === id) || null,
    list: async query => sampleResults(products,query)
  };
  return {
    categories: async () => (await pool.query('SELECT id,name FROM categories ORDER BY name')).rows,
    product: async id => {
      const r = await pool.query('SELECT * FROM products WHERE id=$1',[id]);
      return r.rows[0] ? product(r.rows[0]) : null;
    },
    list: async ({page,limit,min,max,sort,q,category}) => {
      const where = " WHERE ($1 = '' OR p.category_id=$1) AND p.price BETWEEN $2 AND $3 AND ($4 = '' OR position(lower($4) in lower(p.title || ' ' || p.color || ' ' || p.description)) > 0)";
      const args = [category,min,max,q];
      const count = await pool.query('SELECT count(*) FROM products p' + where,args);
      const result = await pool.query('SELECT p.* FROM products p' + where + ' ORDER BY ' + order[sort] + ' LIMIT $5 OFFSET $6',[...args,limit,(page-1)*limit]);
      const total = Number(count.rows[0].count);
      return {items:result.rows.map(product),total,page,limit,pages:Math.ceil(total/limit)};
    }
  };
}
