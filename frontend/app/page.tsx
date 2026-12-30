import type { Metadata } from 'next';
import Catalog from './catalog';
import { getCatalog } from '../lib/catalog';
export const dynamic='force-dynamic';
const siteUrl=process.env.SITE_URL || 'http://localhost:3000';
type Props={searchParams:Promise<Record<string,string|string[]|undefined>>};
export async function generateMetadata({searchParams}:Props):Promise<Metadata> {
  const incoming=await searchParams;
  const query=new URLSearchParams();
  for(const [k,v] of Object.entries(incoming)) if(typeof v==='string') query.set(k,v);
  const canonical=new URL('/',siteUrl);
  canonical.search=query.toString();
  return {alternates:{canonical:canonical.href},openGraph:{title:'Discover Our Products | Mettā Muse',
    description:'Explore independent makers and considered accessories.',url:canonical.href,
    images:[{url:'/images/recycled-rolltop-backpack.webp',alt:'Recycled rolltop backpack'}]}};
}
export default async function Page({searchParams}:Props) {
  const incoming=await searchParams;
  const query=new URLSearchParams();
  for(const [key,value] of Object.entries(incoming)) if(typeof value==='string') query.set(key,value);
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
    return <><Catalog result={result} categories={categories} queryString={query.toString()}/>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structured).replace(/</g,'\\u003c')}}/>
    </>;
  } catch { return <Catalog result={null} categories={[]} queryString={query.toString()}/>; }
}
