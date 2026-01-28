import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ProductService } from './services/product.service';
import { CurrencyService } from './services/currency.service';
import { SearchProductsDto, SearchProductsResponseDto } from './dto/product.dto';
import { ConvertCurrencyDto, CurrencyConversionResponseDto } from './dto/currency.dto';

@ApiTags('tools')
@Controller('tools')
export class ToolsController {
  constructor(
    private readonly productService: ProductService,
    private readonly currencyService: CurrencyService,
  ) {}

  @Get('products/search')
  @ApiOperation({ summary: 'Search products in the catalog' }) // 👈 Descripción corta
  @ApiResponse({ 
    status: 200, 
    description: 'List of products found', 
    type: SearchProductsResponseDto 
  })
  async searchProducts(@Query() searchDto: SearchProductsDto) {
    //console.log({convertDto});
    return this.productService.searchProducts(searchDto);
  }

  @Post('currency/convert')
  @ApiOperation({ summary: 'Convert an amount between currencies' })
  @ApiResponse({ 
    status: 200, 
    description: 'The converted amount with exchange rate', 
    type: CurrencyConversionResponseDto 
  })
  async convertCurrency(@Body() convertDto: ConvertCurrencyDto) {
    //console.log({convertDto});
   return this.currencyService.convertCurrency(convertDto);
  }

 
}
