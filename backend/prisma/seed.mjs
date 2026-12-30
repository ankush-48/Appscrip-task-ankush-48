import { PrismaClient } from '@prisma/client';
import { categories,products } from '../src/catalog.js';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const env=fileURLToPath(new URL('../../.env',import.meta.url));
if(existsSync(env)) process.loadEnvFile(env);
const db=new PrismaClient();
try {
  await db.$transaction(async tx=>{
    for(const c of categories) await tx.category.upsert({where:{id:c.id},create:c,update:{name:c.name}});
    for(const [sortOrder,p] of products.entries()) {
      const data={title:p.title,categoryId:p.category,price:p.price,originalPrice:p.originalPrice,
        color:p.color,rating:p.rating,reviews:p.reviews,description:p.description,
        inStock:p.inStock ?? true,customizable:p.customizable ?? false,popularity:p.popularity ?? 100-sortOrder,sortOrder,
        createdAt:new Date(Date.UTC(2026,0,1)-sortOrder*86400000)};
      await tx.product.upsert({where:{id:p.id},create:{id:p.id,...data},update:data});
      await tx.productImage.deleteMany({where:{productId:p.id}});
      await tx.productImage.create({data:{productId:p.id,url:p.image,alt:p.title,position:0}});
      await tx.productFacet.deleteMany({where:{productId:p.id}});
      for(const [kind,value] of Object.entries(p.facets || {})) {
        for(const v of Array.isArray(value)?value:[value]) await tx.productFacet.create({data:{productId:p.id,kind,value:v}});
      }
    }
  });
  console.log('Catalog seed complete.');
} finally { await db.$disconnect(); }
