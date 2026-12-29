import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createPool } from './database.js';
import { createRepository } from './repository.js';
import { parseQuery } from './query.js';
const pool = process.env.CATALOG_MODE === 'sample' ? null : createPool();
const repo = createRepository(pool);
function send(res,status,body) {
  res.writeHead(status,{'content-type':'application/json; charset=utf-8'});
  res.end(JSON.stringify(body));
}
const server = createServer(async (req,res) => {
  try {
    const url = new URL(req.url,'http://localhost');
    if (req.method !== 'GET') return send(res,405,{error:'Method not allowed'});
    if (url.pathname === '/health') return send(res,200,{status:'ok',mode:pool ? 'postgres' : 'sample'});
    if (url.pathname === '/openapi.json') {
      res.writeHead(200,{'content-type':'application/json'});
      return res.end(await readFile(new URL('../openapi.json',import.meta.url)));
    }
    if (url.pathname === '/categories') return send(res,200,await repo.categories());
    if (url.pathname === '/products') {
      const {value,errors} = parseQuery(url.searchParams);
      if (errors.length) return send(res,400,{error:'Invalid query',details:errors});
      return send(res,200,await repo.list(value));
    }
    const match = url.pathname.match(/^\/products\/([^/]+)$/);
    if (match) {
      const item = await repo.product(decodeURIComponent(match[1]));
      return item ? send(res,200,item) : send(res,404,{error:'Product not found'});
    }
    return send(res,404,{error:'Not found'});
  } catch (error) {
    console.error(error);
    return send(res,500,{error:'Unable to load catalog'});
  }
});
server.listen(Number(process.env.PORT || 4000),() => console.log('Catalog API listening on ' + (process.env.PORT || 4000)));
for (const signal of ['SIGTERM','SIGINT']) process.on(signal,() => {
  server.close(async () => { if (pool) await pool.end(); process.exit(0); });
});
