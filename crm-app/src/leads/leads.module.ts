import { Module } from '@nestjs/common';
import { LeadsController } from './leads.controller';
import { InternalLeadsController } from './internal-leads.controller';
import { LeadsService } from './leads.service';

import { LeadsGrpcController } from './leads-grpc.controller';

@Module({
  controllers: [LeadsController, InternalLeadsController, LeadsGrpcController],
  providers: [LeadsService],
  exports: [LeadsService],
})
export class LeadsModule {}
