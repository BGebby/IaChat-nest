import { Injectable, Logger } from '@nestjs/common';
import { OpenAIService } from './openai.service';
import { ProductService } from '../tools/services/product.service';
import { CurrencyService } from '../tools/services/currency.service';
import {
  ChatRequestDto,
  ChatResponseDto,
  MessageDto,
} from './dto/chat-message.dto';
import { ChatCompletionMessageParam } from 'openai/resources/chat/completions';

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);

  constructor(
    private readonly openaiService: OpenAIService,
    private readonly productService: ProductService,
    private readonly currencyService: CurrencyService,
  ) {}

  /**
   * System prompt that defines the chatbot's behavior
   */
  private getSystemPrompt(): string {
    return `You are a helpful shopping assistant chatbot. You can help users with:
            1. Searching for products - Use the searchProducts function to find products based on user queries
            2. Currency conversion - Use the convertCurrencies function to convert prices between different currencies

            When users ask about products, search for them and provide helpful information about what's available.
            When users want to know prices in different currencies, use the currency converter.
            Always be friendly, helpful, and provide clear, concise responses.
            If a product search returns no results, suggest alternative search terms or categories.

            Available product categories: technology, clothing, home
            Supported currencies include: USD, EUR, GBP, JPY, CAD, AUD, CHF, CNY, INR, MXN, BRL, and many more.`;
  }

  /**
   * Main method to process user messages
   * Returns the final LLM response as a string
   */
  async processMessage(request: ChatRequestDto): Promise<ChatResponseDto> {

    if (!request) {
      throw new Error('ChatRequestDto is undefined. Check ValidationPipe or request body.');
    }

    const toolsUsed: string[] = [];

    const conversationHistory = request.conversationHistory ?? [];

    // Build conversation messages
    const messages: ChatCompletionMessageParam[] = [
      { role: 'system', content: this.getSystemPrompt() },
    ];

    // Add conversation history if provided
    

      for (const msg of conversationHistory) {
        messages.push({
          role: msg.role as 'user' | 'assistant' | 'system',
          content: msg.content,
        });
      }
    

    // Add the new user message
    messages.push({ role: 'user', content: request.message });

    // Get initial response from OpenAI

     let response = await this.openaiService.createChatCompletion(messages);
     let assistantMessage = response.choices[0].message;

    //test data
    // let assistantMessage: any = {
    //   role: 'assistant',
    //   content: null,
    //   tool_calls: [
    //     {
    //       id: 'call_mock_123',
    //       type: 'function',
    //       function: {
    //         name: 'searchProducts', // 
    //         arguments: JSON.stringify({ query: 'phone', maxPrice: 500 })
    //       }
    //     }
    //   ]
    // };

    // Process tool calls in a loop (to handle multiple sequential calls)
    while (assistantMessage.tool_calls && assistantMessage.tool_calls.length > 0) {
      this.logger.log(
        `Processing ${assistantMessage.tool_calls.length} tool call(s)`,
      );

      // Add assistant's message with tool calls to conversation
      messages.push(assistantMessage as ChatCompletionMessageParam);

      // Process each tool call
      for (const toolCall of assistantMessage.tool_calls) {
        const functionName = toolCall.function.name;
        const functionArgs = JSON.parse(toolCall.function.arguments);

        this.logger.log(`Executing tool: ${functionName}`);
        this.logger.debug(`Arguments: ${JSON.stringify(functionArgs)}`);

        toolsUsed.push(functionName);

        let toolResult: string;

        try {
          if (functionName === 'searchProducts') {
            const result = await this.productService.searchProducts({
              query: functionArgs.query,
              category: functionArgs.category,
              minPrice: functionArgs.minPrice,
              maxPrice: functionArgs.maxPrice,
            });
            toolResult = JSON.stringify(result);
          

          } else if (functionName === 'convertCurrencies') {
            const result = await this.currencyService.convertCurrency({
              amount: functionArgs.amount,
              fromCurrency: functionArgs.fromCurrency,
              toCurrency: functionArgs.toCurrency,
            });
          
            toolResult = JSON.stringify(result);
          } else {
            
            toolResult = JSON.stringify({ error: `Unknown function: ${functionName}` });
          }
        } catch (error) {
          this.logger.error(`Error executing ${functionName}: ${error.message}`);
          toolResult = JSON.stringify({ error: error.message });
        }

        // Add tool result to messages
        messages.push({
          role: 'tool',
          tool_call_id: toolCall.id,
          content: toolResult,
        });
      }

      // Get next response from OpenAI with tool results
      response = await this.openaiService.createChatCompletion(messages);
      assistantMessage = response.choices[0].message;
      // assistantMessage.tool_calls = undefined; // Esto rompe el 'while'
      // assistantMessage.content = "I found some phones under $500 for you in the catalog.";
    }

    // Extract the final text response
    const finalResponse = assistantMessage.content || 'I apologize, but I could not generate a response.';

    // Build updated conversation history
    const updatedHistory: MessageDto[] = [
      ...conversationHistory,
      { role: 'user', content: request.message },
      { role: 'assistant', content: finalResponse },
    ];

    return {
      response: finalResponse,
      toolsUsed: toolsUsed.length > 0 ? toolsUsed : undefined,
      conversationHistory: updatedHistory,
    };
  }
}
