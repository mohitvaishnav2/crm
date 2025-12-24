import { Controller, Logger } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';
import { LeadsService } from './leads.service';
import { InternalCreateLeadDto } from './dto/internal-create-lead.dto';

interface CreateLeadRequest {
  idempotency_key: string;
  name: string;
  email: string;
  phone?: string;
  message?: string;
  source: string;
  campaign?: string;
  medium?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  metadata_json?: string;
  external_id?: string;
  ingestion_record_id: number;
}

@Controller()
export class LeadsGrpcController {
  private readonly logger = new Logger(LeadsGrpcController.name);

  constructor(private readonly leadsService: LeadsService) {}

  @GrpcMethod('LeadsService', 'CreateFromIngestion')
  async createFromIngestion(data: CreateLeadRequest) {
    this.logger.log(`gRPC CreateFromIngestion request received for: ${data.email}`);

    let metadata = {};
    if (data.metadata_json) {
      try {
        metadata = JSON.parse(data.metadata_json);
      } catch (e) {
        this.logger.warn(`Failed to parse metadata JSON: ${e.message}`);
      }
    }

    const dto: InternalCreateLeadDto = {
      idempotencyKey: data.idempotency_key,
      name: data.name,
      email: data.email,
      phone: data.phone,
      message: data.message,
      source: data.source,
      campaign: data.campaign,
      medium: data.medium,
      utmSource: data.utm_source,
      utmMedium: data.utm_medium,
      utmCampaign: data.utm_campaign,
      utmTerm: data.utm_term,
      utmContent: data.utm_content,
      metadata,
      externalId: data.external_id,
      ingestionRecordId: data.ingestion_record_id,
    };

    const result = await this.leadsService.createFromIngestion(dto);

    // Map response to proto definition (snake_case)
    return {
      id: result.id,
      status: result.status,
      is_duplicate: result.isDuplicate,
    };
  }
}
