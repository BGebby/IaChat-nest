import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ChatService } from './chat.service';
import { ChatRequestDto, ChatResponseDto } from './dto/chat-message.dto';
import { ApiBody } from '@nestjs/swagger'; // Asegúrate de importar esto

@ApiTags('chat')
@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  /**
   * Main endpoint for chatbot communication
   * Receives a message and returns the LLM's final response as a string
   */
  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Process a chat message', 
    description: 'Sends a user message to the AI assistant and processes any necessary tool calls (Product search or Currency conversion).' 
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Successful AI response with updated conversation history',
    type: ChatResponseDto 
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid request body or validation error' 
  })
  @ApiBody({ type: ChatRequestDto })
  async chat(@Body() chatRequest: ChatRequestDto): Promise<ChatResponseDto> {
    return this.chatService.processMessage(chatRequest);
  }

  // /**
  //  * Endpoint to start a new conversation
  //  */
  // @Post('new')
  // @HttpCode(HttpStatus.OK)
  // @ApiOperation({ summary: 'Initialize a new conversation session' })
  // async newConversation(): Promise<{ message: string; conversationHistory: any[] }> {
  //   return {
  //     message: 'New conversation started. How can I help you today?',
  //     conversationHistory: [],
  //   };
  // }
}
