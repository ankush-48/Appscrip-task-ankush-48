import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
const env = {...process.env,CATALOG_MODE:'sample',PORT:'4100',API_URL:'http://127.0.0.1:4100',SITE_URL:'http://127.0.0.1:3100'};
const api = spawn(process.execPath,['backend/dist/main.js'],{env,stdio:'inherit'});
const web = spawn(process.execPath,['../node_modules/next/dist/bin/next','start','-p','3100'],{cwd:'frontend',env,stdio:'inherit'});
async function wait(url) {
  for(let n=0;n<80;n++) {
    try { const r=await fetch(url,{signal:AbortSignal.timeout(1500)}); if(r.ok) return r; } catch {}
    await delay(250);
  }
  throw new Error('Service did not start: '+url);
}
try {
  await wait('http://127.0.0.1:4100/health');
  const html = await (await wait('http://127.0.0.1:3100')).text();
  for(const text of ['Discover our products','Recycled Rolltop Backpack','Discover independent makers','http://127.0.0.1:3100/images/','og:image','BreadcrumbList','ItemList']) assert.ok(html.includes(text),text);
  assert.ok(!html.includes('NEXT_HTTP_ERROR_FALLBACK'), 'Unexpected render error');
  const filtered = await (await fetch('http://127.0.0.1:3100/api/products?category=bags&sort=price-asc&limit=2')).json();
  assert.equal(filtered.items.length,2);
  assert.ok(filtered.items.every(p=>p.category==='bags'));
  assert.ok(filtered.items[0].price<=filtered.items[1].price);
  assert.equal((await fetch('http://127.0.0.1:4100/products?page=0')).status,400);
  assert.equal((await fetch('http://127.0.0.1:4100/products/missing')).status,404);
  for(const id of ['bad_id','%E0%A4%A','UPPER']) {
    const response=await fetch('http://127.0.0.1:4100/products/'+id);
    assert.ok([400,404].includes(response.status), 'Malformed ID returned '+response.status);
  }
  assert.equal((await fetch('http://127.0.0.1:3100/images/recycled-rolltop-backpack.webp')).status,200);
  const page = await (await fetch('http://127.0.0.1:3100/?category=bags&page=2&limit=2')).text();
  assert.ok(page.includes('Rolltop Daypack'));
  assert.ok(page.includes('category=bags'), 'Filtered canonical missing');
  assert.match(page, /<a[^>]+href="[^"]*page=1[^"]*"/, 'Pagination must use links');
  console.log('Production SSR, API proxy, validation and assets passed.');
} finally { api.kill(); web.kill(); }
