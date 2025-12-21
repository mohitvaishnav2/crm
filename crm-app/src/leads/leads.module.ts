import { Module } from '@nestjs/common';
import { LeadsController } from './leads.controller';
import { InternalLeadsController } from './internal-leads.controller';
import { LeadsService } from './leads.service';

@Module({
  controllers: [LeadsController, InternalLeadsController],
  providers: [LeadsService],
  exports: [LeadsService],
})
export class LeadsModule {}
