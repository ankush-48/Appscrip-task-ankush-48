import { Module } from '@nestjs/common';
import { CatalogController, CatalogService } from './products.js';
@Module({controllers:[CatalogController],providers:[CatalogService]})
export class AppModule {}
