import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable CORS
  app.enableCors();

  // Enable validation pipe globally
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      disableErrorMessages: false,
    }),
  );

  // Swagger Configuration
  const config = new DocumentBuilder()
    .setTitle('AI Shopping Assistant Chatbot API')
    .setDescription('API for product searching and currency conversion powered by AI')
    .setVersion('1.0')
    .addTag('chat', 'Endpoints related to the AI chat conversation')
    .addTag('tools', 'Endpoints for internal tool execution (Products and Currency)')
    .build();
    
  const document = SwaggerModule.createDocument(app, config);
  
  // Swagger UI will be accessible at http://localhost:3000/docs
  SwaggerModule.setup('docs', app, document);

  const port = process.env.PORT || 3000;
  await app.listen(port);

  console.log(`Application is running on: http://localhost:${port}`);
}

bootstrap();
