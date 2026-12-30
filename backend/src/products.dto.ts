import { Type } from 'class-transformer';
import { IsIn, IsInt, IsNumber, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
export const sorts=['recommended','newest','popular','price-desc','price-asc'] as const;
export class ProductsQuery {
  @ApiPropertyOptional({default:1,minimum:1}) @IsOptional() @Type(()=>Number) @IsInt() @Min(1) @Max(100000) page=1;
  @ApiPropertyOptional({default:12,minimum:1,maximum:50}) @IsOptional() @Type(()=>Number) @IsInt() @Min(1) @Max(50) limit=12;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(80) category?:string;
  @ApiPropertyOptional() @IsOptional() @Type(()=>Number) @IsNumber() @Min(0) @Max(100000) min?:number;
  @ApiPropertyOptional() @IsOptional() @Type(()=>Number) @IsNumber() @Min(0) @Max(100000) max?:number;
  @ApiPropertyOptional({enum:sorts,default:'recommended'}) @IsOptional() @IsIn(sorts) sort:string='recommended';
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(100) q?:string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(80) idealFor?:string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(80) occasion?:string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(80) work?:string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(80) fabric?:string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(80) segment?:string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(80) suitableFor?:string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(80) rawMaterials?:string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(80) pattern?:string;
  @ApiPropertyOptional({enum:['true','false']}) @IsOptional() @IsIn(['true','false']) customizable?:string;
}
