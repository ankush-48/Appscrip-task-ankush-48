import assert from 'node:assert/strict';
import { spawn, execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { randomBytes } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createServer } from 'node:net';
import { setTimeout as delay } from 'node:timers/promises';
import EmbeddedPostgres from 'embedded-postgres';
import { chromium } from 'playwright-core';

const run=promisify(execFile);
async function freePort() {
  const server=createServer();
  await new Promise((ok,fail)=>server.once('error',fail).listen(0,'127.0.0.1',ok));
  const port=server.address().port;
  await new Promise(ok=>server.close(ok));
  return port;
}
async function waitFor(url,child) {
  for(let i=0;i<120;i++) {
    if(child.exitCode!==null) throw new Error('Service exited before becoming ready');
    try { const r=await fetch(url,{signal:AbortSignal.timeout(1000)}); if(r.ok)return r; } catch {}
    await delay(250);
  }
  throw new Error('Service did not start: '+url);
}
async function stop(child) {
  if(!child || child.exitCode!==null)return;
  await new Promise(ok=>{child.once('exit',ok);child.kill();});
}
const dir=await mkdtemp(join(tmpdir(),'metta-test-'));
const pgPort=await freePort(), apiPort=await freePort(), webPort=await freePort();
const password=randomBytes(24).toString('hex');
const pg=new EmbeddedPostgres({databaseDir:join(dir,'data'),user:'postgres',password,port:pgPort,
  persistent:true,autoRehydrateSymlinks:true,initdbFlags:['--encoding=UTF8','--locale=C'],onLog:()=>{}});
let api,web,browser,started=false;
try {
  console.log('Initializing temporary PostgreSQL cluster');
  await pg.initialise();
  console.log('Starting PostgreSQL');
  await pg.start(); started=true;
  console.log('Running migrations and seed');
  const client=pg.getPgClient('postgres','127.0.0.1');
  client.connectionTimeoutMillis=5000;
  await client.connect();
  console.log('Connected to temporary PostgreSQL');
  await client.query('CREATE DATABASE catalog_test');
  await client.end();
  console.log('Created test database');
  const env={...process.env,DATABASE_URL:'postgresql://postgres:'+password+'@127.0.0.1:'+pgPort+'/catalog_test',
    CATALOG_MODE:'prisma',PORT:String(apiPort),API_URL:'http://127.0.0.1:'+apiPort,
    SITE_URL:'http://127.0.0.1:'+webPort};
  await run(process.execPath,['backend/scripts/migrate.mjs'],{env,timeout:60000});
  for(let i=0;i<2;i++) await run(process.execPath,['backend/prisma/seed.mjs'],{env});
  console.log('Testing catalog API');
  api=spawn(process.execPath,['backend/dist/main.js'],{env,stdio:['ignore','ignore','inherit']});
  const base='http://127.0.0.1:'+apiPort;
  await waitFor(base+'/health',api);
  const get=async path=>{
    const response=await fetch(base+path);
    assert.equal(response.status,200,path);
    return response.json();
  };
  const bad=async (path,status)=>{
    const response=await fetch(base+path);
    assert.equal(response.status,status,path);
    const body=await response.json();
    assert.equal(body.statusCode,status);
    assert.ok(body.message);
  };
  const all=await get('/products?limit=50');
  assert.equal(all.total,11,'Seed must remain idempotent');
  assert.equal(all.items.length,11);
  assert.ok((await get('/categories')).length>=3);
  const first=all.items[0];
  assert.equal((await get('/products/'+first.id)).id,first.id);
  for(const path of ['/products?page=0','/products?limit=51','/products?min=90&max=10',
    '/products?sort=unknown','/products?min=abc','/products/bad_id','/products/%E0%A4%A']) await bad(path,400);
  await bad('/products/nonexistent',404);
  const filtered=await get('/products?category=bags&min=40&max=100&sort=price-asc&limit=2');
  assert.ok(filtered.items.every(p=>p.category==='bags' && p.price>=40 && p.price<=100));
  assert.ok(filtered.items[0].price<=filtered.items[1].price);
  const descending=await get('/products?sort=price-desc&limit=50');
  assert.ok(descending.items.every((p,i,a)=>!i || a[i-1].price>=p.price));
  const p1=await get('/products?sort=popular&page=1&limit=3');
  const p2=await get('/products?sort=popular&page=2&limit=3');
  assert.equal(p1.pages,4);
  assert.ok(p2.items.every(p=>!p1.items.some(x=>x.id===p.id)));
  const search=await get('/products?q=backpack');
  assert.ok(search.items.length && search.items.every(p=>(p.title+' '+p.description).toLowerCase().includes('backpack')));
  const facet=await get('/products?idealFor=Men&customizable=true');
  assert.ok(facet.items.length && facet.items.every(p=>p.facets.idealFor==='Men' && p.customizable));
  assert.ok((await get('/openapi.json')).paths['/products']);
  console.log('Testing production rendering and viewports');
  web=spawn(process.execPath,['../node_modules/next/dist/bin/next','start','-p',String(webPort)],
    {cwd:'frontend',env,stdio:['ignore','ignore','inherit']});
  const url='http://127.0.0.1:'+webPort;
  const html=await (await waitFor(url,web)).text();
  for(const s of ['Discover our products','BreadcrumbList','ItemList','og:image',first.title]) assert.ok(html.includes(s),s);
  const pageHtml=await (await fetch(url+'/?page=2&limit=2')).text();
  assert.match(pageHtml,/<a[^>]+href="[^"]*page=1[^"]*"/);
  const categoryHtml=await (await fetch(url+'/?category=bags&page=2&limit=2')).text();
  assert.match(categoryHtml,/<title>Shop Bags – Page 2 \| Mettā Muse<\/title>/);
  assert.ok(categoryHtml.includes('Explore bags from independent makers at Mettā Muse. Browse page 2.'));
  assert.ok(categoryHtml.includes('id="product-list-heading"'));
  assert.match(categoryHtml,/<h3><button[^>]*>/);
  assert.ok(categoryHtml.includes('rel="canonical" href="'+url+'/?category=bags&amp;page=2&amp;limit=2"'));
  const candidates=[process.env.BROWSER_PATH,
    join(homedir(),'AppData/Local/Google/Chrome/Application/chrome.exe'),
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/chromium','/usr/bin/google-chrome'];
  const executablePath=candidates.find(p=>p && existsSync(p));
  browser=await chromium.launch(executablePath?{executablePath}:{});
  for(const width of [320,375,768,1024,1440]) {
    const tab=await browser.newPage({viewport:{width,height:900}});
    await tab.goto(url,{waitUntil:'networkidle'});
    const layout=await tab.evaluate(()=>{
      const root=document.documentElement;
      const mark=document.querySelector('.header-mark')?.getBoundingClientRect();
      const word=document.querySelector('.wordmark')?.getBoundingClientRect();
      const actions=document.querySelector('.header-actions')?.getBoundingClientRect();
      const label=document.querySelector('.sort-label');
      return {width:root.clientWidth,scroll:root.scrollWidth,mark:mark?.right,wordLeft:word?.left,
        wordRight:word?.right,actions:actions?.left,label:label?getComputedStyle(label).display:''};
    });
    assert.ok(layout.scroll<=layout.width,'Horizontal scroll at '+width+'px: '+JSON.stringify(layout));
    assert.ok(layout.mark<=layout.wordLeft && layout.wordRight<=layout.actions,'Header overlap at '+width+'px');
    if(width===768) assert.notEqual(layout.label,'none','Sort label must be visible');
    await tab.close();
  }
  const staticUrl=pathToFileURL(resolve('static/index.html')).href;
  for(const width of [320,375,768,1024,1440]) {
    const preview=await browser.newPage({viewport:{width,height:900}});
    await preview.goto(staticUrl);
    const inspect=()=>preview.evaluate(()=>{
      const root=document.documentElement;
      const photos=[...document.querySelectorAll('.product-photo')].map(card=>{
        const box=card.getBoundingClientRect(),img=card.querySelector('img');
        const image=img.getBoundingClientRect();
        return {ratio:box.width/box.height,width:box.width,height:box.height,
          imageWidth:image.width,imageHeight:image.height,fit:getComputedStyle(img).objectFit};
      });
      return {width:root.clientWidth,scroll:root.scrollWidth,photos};
    });
    for(let pass=0;pass<2;pass++) {
      const layout=await inspect();
      assert.ok(layout.scroll<=layout.width,'Static horizontal overflow at '+width+': '+layout.scroll);
      assert.ok(layout.photos.length>0);
      for(const photo of layout.photos) {
        assert.ok(Math.abs(photo.ratio-.75)<.01,'Static card ratio at '+width);
        assert.ok(Math.abs(photo.imageWidth-photo.width)<1 && Math.abs(photo.imageHeight-photo.height)<1,
          'Static image does not fill card at '+width);
        assert.equal(photo.fit,'cover');
      }
      if(pass===0) await preview.locator('.footer-bottom details').evaluateAll(items=>items.forEach(item=>item.open=true));
    }
    await preview.close();
  }
  const mobile=await browser.newPage({viewport:{width:375,height:900}});
  await mobile.goto(staticUrl);
  assert.equal(await mobile.locator('.static-mobile-filter').isVisible(),true);
  assert.equal(await mobile.locator('.header-actions svg').count(),4);
  assert.ok(await mobile.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth));
  await mobile.locator('.static-mobile-filter > summary').click();
  assert.equal(await mobile.locator('.static-filter-panel').isVisible(),true);
  await mobile.close();
  const tab=await browser.newPage({viewport:{width:1440,height:900}});
  await tab.goto(url+'/?limit=2',{waitUntil:'networkidle'});
  await tab.route('**/*',async route=>{
    if(route.request().headers()['rsc']==='1') await delay(1200);
    await route.continue();
  });
  await tab.getByLabel('Minimum price').fill('40');
  await tab.getByRole('button',{name:'Apply price'}).click();
  await tab.getByRole('status').waitFor({state:'visible'});
  await tab.waitForFunction(()=>new URLSearchParams(location.search).get('min')==='40');
  await tab.getByRole('button',{name:'Apply price'}).waitFor({state:'visible'});
  await tab.locator('.product-results[aria-busy="false"]').waitFor();
  console.log('Price filter applied');
  await tab.getByRole('button',{name:'Clear all filters'}).click();
  await tab.waitForFunction(()=>location.search==='');
  console.log('Filters cleared');
  assert.equal(await tab.getByLabel('Minimum price').inputValue(),'');
  assert.equal(await tab.getByLabel('Maximum price').inputValue(),'');
  await tab.getByRole('button',{name:/Sort by:/}).click();
  await tab.getByRole('link',{name:'Price : low to high'}).click();
  await tab.waitForFunction(()=>new URLSearchParams(location.search).get('sort')==='price-asc');
  console.log('Sort applied');
  await tab.goto(url+'/?limit=2');
  await tab.getByRole('navigation',{name:'Pagination'}).getByRole('link',{name:'2'}).click();
  await tab.waitForFunction(()=>new URLSearchParams(location.search).get('page')==='2');
  await tab.close();
  console.log('PostgreSQL integration, seed rerun, SSR and five viewport checks passed.');
} catch(error) {
  console.error(error.stderr ? error.stderr.split('\n').filter(line=>line.includes('Error') || line.includes('ConnectorError')).slice(-3).join('\n').slice(0,1500) : error.message);
  process.exitCode=1;
} finally {
  console.log('Stopping temporary services');
  await browser?.close();
  await stop(web); await stop(api);
  if(started && process.platform==='win32') {
    const ctl=resolve('node_modules/@embedded-postgres/windows-x64/native/bin/pg_ctl.exe');
    await run(ctl,['-D',join(dir,'data'),'stop','-m','fast','-w','-t','15'],{timeout:20000});
  } else if(started) await pg.stop();
  await rm(dir,{recursive:true,force:true,maxRetries:5,retryDelay:200});
}
