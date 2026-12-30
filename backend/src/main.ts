import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './module.js';
import { ErrorFilter } from './errors.js';
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const origins=(process.env.CORS_ORIGIN || 'http://localhost:3000')
    .split(',').map(o=>o.trim().replace(/\/$/,''));
  app.enableCors({origin:origins,methods:['GET','HEAD','OPTIONS']});
  app.useGlobalPipes(new ValidationPipe({transform:true,whitelist:true,exceptionFactory: errors =>
    new BadRequestException(errors.flatMap(e=>Object.values(e.constraints || {})))}));
  app.useGlobalFilters(new ErrorFilter());
  const doc = SwaggerModule.createDocument(app,new DocumentBuilder().setTitle('Mettā Muse Catalog').setVersion('1.0').build());
  SwaggerModule.setup('docs',app,doc);
  app.getHttpAdapter().get('/openapi.json',(_req: unknown,res: any)=>res.json(doc));
  await app.listen(Number(process.env.PORT || 4000));
}
void bootstrap();
