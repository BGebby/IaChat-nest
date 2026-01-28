import { IsString, IsNotEmpty, IsIn, IsOptional, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class MessageDto {
  @ApiProperty({
    description: 'The role of the message author',
    enum: ['user', 'assistant', 'system'],
    example: 'user'
  })
  @IsString()
  @IsIn(['user', 'assistant', 'system'])
  role!: 'user' | 'assistant' | 'system';

  @ApiProperty({
    description: 'The actual text content of the message',
    example: 'How much does the iPhone SE cost?'
  })
  @IsString()
  @IsNotEmpty()
  content: string;
}

export class ChatRequestDto {
  @ApiProperty({
    description: 'The new message from the user',
    example: 'I am looking for a cheap phone'
  })
  @IsString()
  @IsNotEmpty()
  message: string;

  @ApiProperty({
    description: 'The history of the conversation for context',
    type: [MessageDto],
    required: false,
    example: []
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MessageDto)
  conversationHistory?: MessageDto[];
}

export class ChatResponseDto {
  @ApiProperty({ description: 'The final response from the AI' })
  response: string;
  @ApiProperty({ description: 'List of tools called during the process', required: false })
  toolsUsed?: string[];
  @ApiProperty({ description: 'The updated history including the new messages', type: [MessageDto] })
  conversationHistory: MessageDto[];
}
