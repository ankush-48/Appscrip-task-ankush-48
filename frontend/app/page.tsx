import type { Metadata } from 'next';
import Catalog from './catalog';
import { apiUrl, getCatalog, type Category } from '../lib/catalog';
export const dynamic='force-dynamic';
const siteUrl=process.env.SITE_URL || 'http://localhost:3000';
type Props={searchParams:Promise<Record<string,string|string[]|undefined>>};
export async function generateMetadata({searchParams}:Props):Promise<Metadata> {
  const incoming=await searchParams;
  const query=new URLSearchParams();
  for(const [k,v] of Object.entries(incoming)) if(typeof v==='string') query.set(k,v);
  const slug=query.get('category');
  let category:string|undefined;
  if(slug) {
    try {
      const response=await fetch(apiUrl()+'/categories',{cache:'no-store'});
      if(response.ok) category=(await response.json() as Category[]).find(c=>c.id===slug)?.name;
    } catch {}
  }
  const page=Number(query.get('page') || 1);
  const pageLabel=Number.isInteger(page) && page>1?' – Page '+page:'';
  const title=(category?'Shop '+category:'Discover Our Products')+pageLabel+' | Mettā Muse';
  const description=category?'Explore '+category.toLowerCase()+' from independent makers at Mettā Muse.'
    :'Explore thoughtfully made accessories, bags and gifts from independent makers at Mettā Muse.';
  const pageDescription=pageLabel?description+' Browse page '+page+'.':description;
  return {title,description:pageDescription,openGraph:{title,
    description:pageDescription,
    images:[{url:'/images/recycled-rolltop-backpack.webp',alt:'Recycled rolltop backpack'}]}};
}
export default async function Page({searchParams}:Props) {
  const incoming=await searchParams;
  const query=new URLSearchParams();
  for(const [key,value] of Object.entries(incoming)) if(typeof value==='string') query.set(key,value);
  const canonical=new URL('/',siteUrl);
  canonical.search=query.toString();
  try {
    const {result,categories}=await getCatalog(query);
    const structured=[
      {'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[
        {'@type':'ListItem',position:1,name:'Home',item:new URL('/',siteUrl).href},
        {'@type':'ListItem',position:2,name:'Shop',item:new URL('/#products',siteUrl).href}
      ]},
      {'@context':'https://schema.org','@type':'ItemList',itemListElement:result.items.map((p,i)=>({
        '@type':'ListItem',position:(result.page-1)*result.limit+i+1,
        item:{'@type':'Product',name:p.title,description:p.description,image:new URL(p.image,siteUrl).href,
          offers:{'@type':'Offer',price:p.price,priceCurrency:'USD',
            availability:'https://schema.org/'+(p.inStock?'InStock':'OutOfStock')}}
      }))}
    ];
    return <><link rel="canonical" href={canonical.href}/><meta property="og:url" content={canonical.href}/>
      <Catalog result={result} categories={categories} queryString={query.toString()}/>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structured).replace(/</g,'\\u003c')}}/>
    </>;
  } catch { return <Catalog result={null} categories={[]} queryString={query.toString()}/>; }
}
