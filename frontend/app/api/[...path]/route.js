import { apiUrl } from '../../../lib/api';
export const dynamic = 'force-dynamic';
export async function GET(request, {params}) {
  const {path} = await params;
  if (!(path[0] === 'products' || path[0] === 'categories')) return Response.json({error:'Not found'},{status:404});
  try {
    const response = await fetch(apiUrl() + '/' + path.map(encodeURIComponent).join('/') + new URL(request.url).search, {cache:'no-store'});
    return new Response(await response.text(),{status:response.status,headers:{'content-type':'application/json'}});
  } catch {
    return Response.json({error:'Catalog unavailable'},{status:503});
  }
}
