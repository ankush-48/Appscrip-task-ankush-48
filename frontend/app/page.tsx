import type { Metadata } from 'next';
import Catalog from './catalog';
import { getCatalog } from '../lib/catalog';
export const dynamic='force-dynamic';
type Props={searchParams:Promise<Record<string,string|string[]|undefined>>};
export async function generateMetadata({searchParams}:Props):Promise<Metadata> {
  const incoming=await searchParams;
  const query=new URLSearchParams();
  for(const [k,v] of Object.entries(incoming)) if(typeof v==='string') query.set(k,v);
  const canonical=new URL('/',process.env.SITE_URL || 'http://localhost:3000');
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
    return <Catalog result={result} categories={categories} queryString={query.toString()}/>;
  } catch { return <Catalog result={null} categories={[]} queryString={query.toString()}/>; }
}
