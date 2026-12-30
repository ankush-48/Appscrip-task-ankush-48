import { Prisma, PrismaClient } from '@prisma/client';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const envFile=fileURLToPath(new URL('../../.env',import.meta.url));
if(existsSync(envFile)) process.loadEnvFile(envFile);
type ListQuery={page:number;limit:number;category:string;min:number;max:number;sort:string;q:string;facets?:Record<string,string>;customizable?:boolean};
const include={images:{orderBy:{position:'asc' as const}},facets:true} satisfies Prisma.ProductInclude;
type Row=Prisma.ProductGetPayload<{include:typeof include}>;
function format(p:Row) {
  return {id:p.id,title:p.title,category:p.categoryId,price:Number(p.price),
    originalPrice:p.originalPrice===null?null:Number(p.originalPrice),color:p.color,
    rating:Number(p.rating),reviews:p.reviews,description:p.description,inStock:p.inStock,
    customizable:p.customizable,popularity:p.popularity,createdAt:p.createdAt,
    image:p.images[0]?.url || '',imageAlt:p.images[0]?.alt || p.title,
    images:p.images.map(i=>({url:i.url,alt:i.alt})),
    facets:Object.fromEntries(p.facets.map(f=>[f.kind,f.value]))};
}
export class PrismaCatalog {
  private db=new PrismaClient();
  async categories(){return this.db.category.findMany({orderBy:{name:'asc'}});}
  async product(id:string){
    const p=await this.db.product.findUnique({where:{id},include});
    return p ? format(p) : null;
  }
  async list(q:ListQuery) {
    const where:Prisma.ProductWhereInput={
      ...(q.category?{categoryId:q.category}:{}),
      price:{gte:q.min,lte:q.max},
      ...(q.q?{OR:[{title:{contains:q.q,mode:'insensitive'}},{description:{contains:q.q,mode:'insensitive'}}]}:{}),
      ...(q.customizable===undefined?{}:{customizable:q.customizable}),
      ...(q.facets?{AND:Object.entries(q.facets).filter(([,v])=>v).map(([kind,value])=>({facets:{some:{kind,value}}}))}:{})
    };
    const order:Prisma.ProductOrderByWithRelationInput[] =
      q.sort==='price-asc'?[{price:'asc'},{id:'asc'}]:
      q.sort==='price-desc'?[{price:'desc'},{id:'asc'}]:
      q.sort==='newest'?[{createdAt:'desc'},{id:'asc'}]:
      q.sort==='popular'?[{popularity:'desc'},{id:'asc'}]:
      [{sortOrder:'asc'},{id:'asc'}];
    const [total,rows]=await this.db.$transaction([
      this.db.product.count({where}),
      this.db.product.findMany({where,include,orderBy:order,skip:(q.page-1)*q.limit,take:q.limit})
    ]);
    return {items:rows.map(format),total,page:q.page,limit:q.limit,pages:Math.ceil(total/q.limit)};
  }
  async close(){await this.db.$disconnect();}
}
