import Storefront from './storefront';
import { getCatalog } from '../lib/api';
export const dynamic = 'force-dynamic';
const siteUrl = process.env.SITE_URL || 'http://localhost:3000';
const categoryNames = {tops:'Tops',outerwear:'Outerwear',bottoms:'Bottoms',accessories:'Accessories'};
export async function generateMetadata({searchParams}) {
  const incoming = await searchParams;
  const category = typeof incoming.category === 'string' ? categoryNames[incoming.category] : null;
  const page = typeof incoming.page === 'string' && /^[1-9][0-9]*$/.test(incoming.page) ? incoming.page : '1';
  const title = (category || 'The Everyday Edit') + (page !== '1' ? ' – Page ' + page : '') + ' | Form & Field';
  const description = 'Explore ' + (category ? category.toLowerCase() : 'considered everyday clothing and accessories') + ' at Form & Field.';
  const params = new URLSearchParams();
  for (const key of ['category','min','max','sort','q','page','limit']) {
    if (typeof incoming[key] === 'string' && incoming[key] && !(key === 'page' && incoming[key] === '1')) params.set(key,incoming[key]);
  }
  const canonical = new URL('/',siteUrl);
  canonical.search = params.toString();
  return {title,description,alternates:{canonical:canonical.href},
    openGraph:{title,description,type:'website',url:canonical.href}};
}
export default async function Page({searchParams}) {
  const incoming = await searchParams;
  const params = new URLSearchParams();
  for (const [key,value] of Object.entries(incoming)) if (typeof value === 'string') params.set(key,value);
  try {
    const {result,categories} = await getCatalog(params);
    return <Storefront initialResult={result} categories={categories} initialQuery={params.toString()} siteUrl={siteUrl}/>;
  } catch {
    return <Storefront initialResult={null} categories={[]} initialQuery={params.toString()} siteUrl={siteUrl}/>;
  }
}
