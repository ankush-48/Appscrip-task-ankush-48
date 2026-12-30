import { categories, products } from './catalog.js';
type Query={page:number;limit:number;category:string;min:number;max:number;sort:string;q:string;facets?:Record<string,string>;customizable?:boolean};
export class SampleCatalog {
  async categories(){return categories;}
  async product(id:string){return products.find(p=>p.id===id) || null;}
  async list(q:Query){
    const rows=products.filter(p=>(!q.category || p.category===q.category) && p.price>=q.min && p.price<=q.max &&
      (!q.q || (p.title+' '+p.description+' '+p.color).toLowerCase().includes(q.q.toLowerCase())) &&
      (q.customizable===undefined || p.customizable===q.customizable) &&
      Object.entries(q.facets || {}).every(([kind,value])=>!value || p.facets[kind]===value));
    if(q.sort==='price-asc') rows.sort((a,b)=>a.price-b.price);
    if(q.sort==='price-desc') rows.sort((a,b)=>b.price-a.price);
    if(q.sort==='newest') rows.reverse();
    if(q.sort==='popular') rows.sort((a,b)=>b.popularity-a.popularity);
    return {items:rows.slice((q.page-1)*q.limit,q.page*q.limit),total:rows.length,page:q.page,limit:q.limit,pages:Math.ceil(rows.length/q.limit)};
  }
  async close(){}
}
