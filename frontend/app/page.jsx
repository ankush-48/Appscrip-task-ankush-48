import Storefront from './storefront';
import { getCatalog } from '../lib/api';
export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  return {
    title:'The Everyday Edit | Form & Field',
    description:'Shop the Form & Field Everyday Edit. Browse considered tops, outerwear, bottoms and accessories.',
    alternates:{canonical:'/'},
    openGraph:{title:'The Everyday Edit | Form & Field',description:'Considered essentials for everyday life.',type:'website',url:'/'}
  };
}
export default async function Page({searchParams}) {
  const incoming = await searchParams;
  const params = new URLSearchParams();
  for (const [key,value] of Object.entries(incoming)) if (typeof value === 'string') params.set(key,value);
  try {
    const {result,categories} = await getCatalog(params);
    return <Storefront initialResult={result} categories={categories} initialQuery={params.toString()}/>;
  } catch {
    return <Storefront initialResult={null} categories={[]} initialQuery={params.toString()}/>;
  }
}
