import { IsString, IsNumber, IsPositive } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ConvertCurrencyDto {
  @ApiProperty({ description: 'The amount to convert', example: 100 })
  @IsNumber()
  @IsPositive()
  amount: number;

  @ApiProperty({ description: 'Source currency code', example: 'USD' })
  @IsString()
  fromCurrency: string;

  @ApiProperty({ description: 'Target currency code', example: 'EUR' })
  @IsString()
  toCurrency: string;
}

export class CurrencyConversionResponseDto {
  @ApiProperty({ example: 100 })
  originalAmount: number;

  @ApiProperty({ example: 92.50 })
  convertedAmount: number;

  @ApiProperty({ example: 'USD' })
  fromCurrency: string;

  @ApiProperty({ example: 'EUR' })
  toCurrency: string;

  @ApiProperty({ example: 0.925 })
  exchangeRate: number;

  @ApiProperty({ example: '2026-01-27T23:30:00Z' })
  timestamp: string;
}
