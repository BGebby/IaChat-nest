import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';


@ApiTags('default')
@Controller('health')
export class HealthController {
  @Get()
  @ApiOperation({ summary: 'Check the API health status' })
  @ApiResponse({ 
    status: 200, 
    description: 'The API is up and running',
    schema: {
      type: 'object',
      properties: {
        status: { type: 'string', example: 'ok' },
        timestamp: { type: 'string', example: '2026-01-27T23:30:00.000Z' }
      }
    }
  })
  check() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }
}
