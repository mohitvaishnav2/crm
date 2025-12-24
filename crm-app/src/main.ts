import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { AppModule } from './app.module';

import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { join } from 'path';

async function bootstrap() {
  const logger = new Logger('CRMCore');

  const app = await NestFactory.create(AppModule);

  // Connect gRPC Microservice
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.GRPC,
    options: {
      package: 'leads',
      protoPath: join(__dirname, 'leads/leads.proto'),
      url: '0.0.0.0:50051',
    },
  });

  // Enable CORS
  app.enableCors({
    origin: process.env.ALLOWED_ORIGINS?.split(',') || '*',
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  await app.startAllMicroservices();
  
  const port = process.env.PORT ?? 8080;
  await app.listen(port);

  logger.log(`🏥 CRM Core Service running on port ${port}`);
  logger.log(`🔗 gRPC Service running on port 50051`);
  logger.log(`📊 Public API: /leads`);
  logger.log(`🔒 Internal API: /internal/leads`);
}

void bootstrap();
