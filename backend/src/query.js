const sorts = ['featured','price-asc','price-desc','rating','name'];
export function parseQuery(params) {
  const errors = [];
  function number(name, fallback, min, max, integer = false) {
    const raw = params.get(name);
    if (raw === null || raw === '') return fallback;
    const n = Number(raw);
    if (!Number.isFinite(n) || n < min || n > max || (integer && !Number.isInteger(n))) {
      errors.push(name + ' must be ' + (integer ? 'an integer' : 'a number') + ' between ' + min + ' and ' + max);
      return fallback;
    }
    return n;
  }
  const page = number('page',1,1,100000,true);
  const limit = number('limit',8,1,50,true);
  const min = number('min',0,0,100000);
  const max = number('max',100000,0,100000);
  const sort = params.get('sort') || 'featured';
  const q = (params.get('q') || '').trim();
  const category = params.get('category') || '';
  if (!sorts.includes(sort)) errors.push('Unknown sort value');
  if (min > max) errors.push('min must not exceed max');
  if (q.length > 100 || category.length > 80) errors.push('Search or category is too long');
  return { value: {page,limit,min,max,sort,q,category}, errors };
}
export function sampleResults(products, query) {
  const {page,limit,min,max,sort,q,category} = query;
  const rows = products.filter(p => (!category || p.category === category) && p.price >= min && p.price <= max &&
    (!q || (p.title + ' ' + p.color + ' ' + p.description).toLowerCase().includes(q.toLowerCase())));
  if (sort === 'price-asc') rows.sort((a,b) => a.price-b.price);
  if (sort === 'price-desc') rows.sort((a,b) => b.price-a.price);
  if (sort === 'rating') rows.sort((a,b) => b.rating-a.rating);
  if (sort === 'name') rows.sort((a,b) => a.title.localeCompare(b.title));
  return {items:rows.slice((page-1)*limit,page*limit),total:rows.length,page,limit,pages:Math.ceil(rows.length/limit)};
}
