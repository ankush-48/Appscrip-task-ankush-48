import { BadRequestException, Controller, Get, Injectable, NotFoundException, OnModuleDestroy, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ProductsQuery } from './products.dto.js';
import { PrismaCatalog } from './prisma-catalog.js';
import { SampleCatalog } from './sample-catalog.js';
@Injectable()
export class CatalogService implements OnModuleDestroy {
  private repo=process.env.CATALOG_MODE==='sample' ? new SampleCatalog() : new PrismaCatalog();
  async list(q:ProductsQuery) {
    if(q.min!==undefined && q.max!==undefined && q.min>q.max) throw new BadRequestException('min must not exceed max');
    const facets={idealFor:q.idealFor || '',occasion:q.occasion || '',work:q.work || '',
      fabric:q.fabric || '',segment:q.segment || '',suitableFor:q.suitableFor || '',
      rawMaterials:q.rawMaterials || '',pattern:q.pattern || ''};
    return this.repo.list({page:q.page,limit:q.limit,category:q.category || '',min:q.min ?? 0,max:q.max ?? 100000,
      q:q.q || '',sort:q.sort,facets,customizable:q.customizable===undefined?undefined:q.customizable==='true'});
  }
  categories(){return this.repo.categories();}
  async product(id:string){
    if(id.length>100 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw new BadRequestException('Invalid product ID');
    const product=await this.repo.product(id);
    if(!product) throw new NotFoundException('Product not found');
    return product;
  }
  async onModuleDestroy(){await this.repo.close();}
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
