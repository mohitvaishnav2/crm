import { Module } from '@nestjs/common';
import { WorkerService } from './worker.service';
import { CrmClientService } from './crm-client.service';
import { IngestionModule } from '../ingestion/ingestion.module';

@Module({
  imports: [IngestionModule],
  providers: [WorkerService, CrmClientService],
  exports: [WorkerService],
})
export class WorkerModule {}
