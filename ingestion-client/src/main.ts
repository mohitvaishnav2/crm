import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('IngestionService');

  const app = await NestFactory.create(AppModule);

  // Enable CORS for webhook endpoints
  app.enableCors({
    origin: process.env.ALLOWED_ORIGINS?.split(',') || '*',
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Idempotency-Key'],
  });

  // Global validation pipe (minimal validation for fast ingestion)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  // Use different port than CRM Core (3000)
  const port = process.env.INGESTION_PORT || 8000;
  await app.listen(port);

  logger.log(`🚀 Ingestion Service running on port ${port}`);
  logger.log(`📥 Webhook endpoints:`);
  logger.log(`   POST /ingest/webhook/website`);
  logger.log(`   POST /ingest/webhook/google-ads`);
  logger.log(`   POST /ingest/webhook/facebook-ads`);
  logger.log(`   POST /ingest/webhook/whatsapp`);
  logger.log(`📊 Stats: GET /ingest/stats`);
}

bootstrap();
