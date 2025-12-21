import { Module } from '@nestjs/common';
import { IngestionController } from './ingestion.controller';
import { IngestionService } from './ingestion.service';
import { NormalizerService } from './normalizer.service';

@Module({
  controllers: [IngestionController],
  providers: [IngestionService, NormalizerService],
  exports: [IngestionService],
})
export class IngestionModule {}
