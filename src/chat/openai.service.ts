import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import {
  ChatCompletionMessageParam,
  ChatCompletionTool,
} from 'openai/resources/chat/completions';

@Injectable()
export class OpenAIService implements OnModuleInit {
  private openai: OpenAI;

  constructor(private configService: ConfigService) {}

  onModuleInit() {
    const apiKey = this.configService.get<string>('OPENAI_API_KEY');
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY is not configured');
    }
    this.openai = new OpenAI({ apiKey });
  }

  /**
   * Tool definitions for OpenAI Function Calling
   */
  getToolDefinitions(): ChatCompletionTool[] {
    return [
      {
        type: 'function',
        function: {
          name: 'searchProducts',
          description:
            'Search for products in the catalog. Use this when users ask about products, want to find items, or need product recommendations.',
          parameters: {
            type: 'object',
            properties: {
              query: {
                type: 'string',
                description:
                  'Search query - can be product name, description, or keywords',
              },
              category: {
                type: 'string',
                description:
                  'Optional category filter (technology, clothing, home)',
                enum: ['technology', 'clothing', 'home'],
              },
              minPrice: {
                type: 'number',
                description: 'Optional minimum price filter',
              },
              maxPrice: {
                type: 'number',
                description: 'Optional maximum price filter',
              },
            },
            required: ['query'],
          },
        },
      },
      {
        type: 'function',
        function: {
          name: 'convertCurrencies',
          description:
            'Convert an amount from one currency to another. Use this when users ask about currency conversion, exchange rates, or prices in different currencies.',
          parameters: {
            type: 'object',
            properties: {
              amount: {
                type: 'number',
                description: 'The amount to convert',
              },
              fromCurrency: {
                type: 'string',
                description:
                  'Source currency code (e.g., USD, EUR, GBP, JPY, etc.)',
              },
              toCurrency: {
                type: 'string',
                description:
                  'Target currency code (e.g., USD, EUR, GBP, JPY, etc.)',
              },
            },
            required: ['amount', 'fromCurrency', 'toCurrency'],
          },
        },
      },
    ];
  }

  /**
   * Create chat completion with function calling support
   */
  async createChatCompletion(
    messages: ChatCompletionMessageParam[],
    tools?: ChatCompletionTool[],
  ) {
    return this.openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages,
      tools: tools || this.getToolDefinitions(),
      tool_choice: 'auto',
      temperature: 0.7,
      max_tokens: 300,
    });
  }

  /**
   * Create chat completion without tools (for final response)
   */
  async createSimpleCompletion(messages: ChatCompletionMessageParam[]) {
    return this.openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages,
      temperature: 0.7,
      max_tokens: 300,
    });
  }
}
