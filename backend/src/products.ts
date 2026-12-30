import { BadRequestException, Controller, Get, Injectable, NotFoundException, OnModuleDestroy, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ProductsQuery } from './products.dto.js';
import { createPool } from './database.js';
import { createRepository } from './repository.js';
@Injectable()
export class CatalogService implements OnModuleDestroy {
  private pool=process.env.CATALOG_MODE==='sample' ? null : createPool();
  private repo=createRepository(this.pool);
  async list(q:ProductsQuery) {
    if(q.min!==undefined && q.max!==undefined && q.min>q.max) throw new BadRequestException('min must not exceed max');
    const sort=({recommended:'featured',newest:'featured',popular:'rating','price-desc':'price-desc','price-asc':'price-asc'} as Record<string,string>)[q.sort];
    return this.repo.list({page:q.page,limit:q.limit,category:q.category || '',min:q.min ?? 0,max:q.max ?? 100000,q:q.q || '',sort});
  }
  categories(){return this.repo.categories();}
  async product(id:string){
    if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw new BadRequestException('Invalid product ID');
    const product=await this.repo.product(id);
    if(!product) throw new NotFoundException('Product not found');
    return product;
  }
  async onModuleDestroy(){if(this.pool) await this.pool.end();}
}
@ApiTags('Catalog')
@Controller()
export class CatalogController {
  constructor(private readonly catalog:CatalogService){}
  @Get('products') @ApiOperation({summary:'List products'}) list(@Query() q:ProductsQuery){return this.catalog.list(q);}
  @Get('products/:id') @ApiOperation({summary:'Get a product'}) product(@Param('id') id:string){return this.catalog.product(id);}
  @Get('categories') categories(){return this.catalog.categories();}
  @Get('health') health(){return {status:'ok'};}
}
