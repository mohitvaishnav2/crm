import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './database/database.module';
import { LeadsModule } from './leads/leads.module';

@Module({
  imports: [DatabaseModule, LeadsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
