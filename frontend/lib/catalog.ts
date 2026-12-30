export const facetLabels = {
  idealFor:'Ideal for',occasion:'Occasion',work:'Work',fabric:'Fabric',segment:'Segment',
  suitableFor:'Suitable for',rawMaterials:'Raw materials',pattern:'Pattern'
} as const;
export type Facet = keyof typeof facetLabels;
export type Product = {
  id:string; title:string; category:string; price:number; originalPrice:number|null;
  image:string; imageAlt?:string; color:string; description:string; inStock:boolean;
  customizable:boolean; popularity:number; facets:Partial<Record<Facet,string>>;
};
export type Category = {id:string;name:string};
export type ProductPage = {items:Product[];total:number;page:number;limit:number;pages:number};
export const sortOptions = [
  ['recommended','Recommended'],['newest','Newest first'],['popular','Popular'],
  ['price-desc','Price : high to low'],['price-asc','Price : low to high']
] as const;
export const apiUrl=()=>process.env.API_URL || 'http://localhost:4000';
export async function getCatalog(query:URLSearchParams):Promise<{result:ProductPage;categories:Category[]}> {
  const [p,c]=await Promise.all([
    fetch(apiUrl()+'/products?'+query,{cache:'no-store'}),
    fetch(apiUrl()+'/categories',{cache:'no-store'})
  ]);
  if(!p.ok || !c.ok) throw new Error('Catalog unavailable');
  return {result:await p.json(),categories:await c.json()};
}
