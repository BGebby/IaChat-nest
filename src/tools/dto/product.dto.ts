import { Type } from 'class-transformer';
import { IsString, IsOptional, IsNumber, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SearchProductsDto {
  @ApiProperty({ description: 'Search keywords for products', example: 'laptop' })
  @IsString()
  query: string;

  @ApiPropertyOptional({ description: 'Product category', example: 'technology' })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional({ description: 'Minimum price filter', example: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  minPrice?: number;

  @ApiPropertyOptional({ description: 'Maximum price filter', example: 1000 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Max(100000)
  maxPrice?: number;
}

export class ProductDto {
  @ApiProperty({ example: '48bc1001-e777-408c-9fe9-62c9cc322018' })
  id: string;

  @ApiProperty({ example: 'Beats Studio3 Headphones' })
  name: string;

  @ApiProperty({ example: 'Wireless Noise Cancelling Headphones' })
  description: string;

  @ApiProperty({ example: 169 })
  price: number;

  @ApiProperty({ example: 'USD' })
  currency: string;

  @ApiProperty({ example: 'technology' })
  category: string;

  @ApiPropertyOptional({ example: 'https://image.url' })
  imageUrl?: string;

  @ApiPropertyOptional({ example: 1 })
  discount?: number;

  @ApiPropertyOptional({ example: 'Color (Black, Gold)' })
  variants?: string;

  @ApiPropertyOptional({ example: '2024-04-30T16:18:52Z' })
  createdAt?: Date;
}

export class SearchProductsResponseDto {
  @ApiProperty({ type: [ProductDto] })
  products: ProductDto[];

  @ApiProperty({ example: 1 })
  total: number;

  @ApiProperty({ example: 'laptop' })
  query: string;
}
