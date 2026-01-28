import { Injectable, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import axios from 'axios';
import {
  ConvertCurrencyDto,
  CurrencyConversionResponseDto,
} from '../dto/currency.dto';

@Injectable()
export class CurrencyService {

  private readonly apiUrl = process.env.OPEN_EXCHANGE_APP_URL;
  private readonly appId = process.env.OPEN_EXCHANGE_APP_ID;

  // Cache variables
  private rates: Record<string, number> = {};
  private lastUpdate: number = 0;
  private readonly CACHE_TIME = 60 * 60 * 1000 // 1 hour in milliseconds

  /**
   * Converts an amount from one currency to another using live exchange rates.
   */
  async convertCurrency(dto: ConvertCurrencyDto): Promise<CurrencyConversionResponseDto> {
    const fromCurrency = dto.fromCurrency.toUpperCase();
    const toCurrency = dto.toCurrency.toUpperCase();
    

    // 1. Fetch live rates (or use cached data)
    const rates = await this.getLiveRates();

    // 2. Validate if currencies exist in the API response
    if (!rates[fromCurrency]) {
      throw new BadRequestException(`Moneda no soportada: ${fromCurrency}`);
    }
    if (!rates[toCurrency]) {
      throw new BadRequestException(`Moneda no soportada: ${toCurrency}`);
    }

    // 3. Conversion logic (Base USD)
    // First convert input to USD, then from USD to target currency
    const amountInUSD = dto.amount / rates[fromCurrency];
    const convertedAmount = amountInUSD * rates[toCurrency];
    const exchangeRate = rates[toCurrency] / rates[fromCurrency];

    return {
      originalAmount: dto.amount,
      convertedAmount: Number(convertedAmount.toFixed(2)),
      fromCurrency,
      toCurrency,
      exchangeRate: Number(exchangeRate.toFixed(4)),
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Fetches exchange rates from the external API or returns cached data if available.
   */
  private async getLiveRates(): Promise<Record<string, number>> {
    const now = Date.now();
    const hasData = Object.keys(this.rates).length > 0;

    // CACHE CHECK: Use cached rates if they are still fresh (less than 1 hour old)
    if (hasData && (now - this.lastUpdate < this.CACHE_TIME)) {
      console.log('✅ Using exchange rates from Cache (Saving API credits)');
      return this.rates;
    }

    try {
      console.log('🌐 Llamando a la API de Open Exchange Rates (Gastando 1 crédito)');
      const response = await axios.get(`${this.apiUrl}?app_id=${this.appId}`);
      //return response.data.rates;
      this.rates = response.data.rates;
      this.lastUpdate = now;
      
      return this.rates;

    } catch (error) {
      console.error('❌ Error en Open Exchange API:', error.response?.data || error.message);
      // If API fails but we have old data in memory, use it as fallback
      if (hasData) {
        console.warn('⚠️ Using expired data as fallback due to network error.');
        return this.rates;
      }
      throw new InternalServerErrorException('Failed to connect to Open Exchange Rates');
    }
  }

  /**
   * Returns an array of all supported currency codes.
   */
  async getSupportedCurrencies(): Promise<string[]> {
    const rates = await this.getLiveRates();
    return Object.keys(rates);
  }
}
