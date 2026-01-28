import { Module } from '@nestjs/common';
import { ProductService } from './services/product.service';
import { CurrencyService } from './services/currency.service';
import { ToolsController } from './tools.controller';

@Module({
  controllers: [ToolsController],
  providers: [ProductService, CurrencyService],
  exports: [ProductService, CurrencyService],
})
export class ToolsModule {}
