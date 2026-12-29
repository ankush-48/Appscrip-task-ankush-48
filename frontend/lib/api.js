export const apiUrl = () => process.env.API_URL || 'http://localhost:4000';
export async function getCatalog(params) {
  const query = new URLSearchParams(params);
  const [products,categories] = await Promise.all([
    fetch(apiUrl() + '/products?' + query, {cache:'no-store'}),
    fetch(apiUrl() + '/categories', {cache:'no-store'})
  ]);
  if (!products.ok || !categories.ok) throw new Error('Catalog unavailable');
  return {result:await products.json(),categories:await categories.json()};
}
