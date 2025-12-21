import {
  Controller,
  Post,
  Body,
  Headers,
  HttpCode,
  HttpStatus,
  UnauthorizedException,
  Logger,
  UsePipes,
} from '@nestjs/common';
import { LeadsService } from './leads.service';
import { InternalCreateLeadSchema } from './dto/internal-create-lead.dto';
import type { InternalCreateLeadDto } from './dto/internal-create-lead.dto';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';

// =============================================================================
// INTERNAL LEADS CONTROLLER
// =============================================================================
// API endpoints for internal service communication.
// Used by the Ingestion Worker to create leads in CRM.
//
// SECURITY:
// - Protected by internal API key (not user JWT)
// - Should only be accessible from within the service mesh
// - In production, use mTLS or internal network policies
// =============================================================================

@Controller('internal/leads')
export class InternalLeadsController {
  private readonly logger = new Logger(InternalLeadsController.name);
  private readonly apiKey = process.env.INTERNAL_API_KEY || 'internal-secret';

  constructor(private readonly leadsService: LeadsService) {}

  // ===========================================================================
  // CREATE LEAD (Internal)
  // ===========================================================================
  // Called by Ingestion Worker to create validated leads.
  // Handles idempotency - same key returns same result.
  // ===========================================================================
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UsePipes(new ZodValidationPipe(InternalCreateLeadSchema))
  async createLead(
    @Body() dto: InternalCreateLeadDto,
    @Headers('x-internal-api-key') apiKey?: string,
    @Headers('x-idempotency-key') idempotencyKey?: string,
  ) {
    // Validate internal API key
    this.validateApiKey(apiKey);

    // Log incoming request
    this.logger.log(
      `Internal lead creation request: ${dto.email} from ${dto.source} (ingestion: ${dto.ingestionRecordId})`,
    );

    // Use header idempotency key if DTO doesn't have one
    if (!dto.idempotencyKey && idempotencyKey) {
      dto.idempotencyKey = idempotencyKey;
    }

    // Create lead with business logic
    const result = await this.leadsService.createFromIngestion(dto);

    return result;
  }

  // ===========================================================================
  // API KEY VALIDATION
  // ===========================================================================
  private validateApiKey(providedKey?: string): void {
    if (!providedKey || providedKey !== this.apiKey) {
      this.logger.warn('Invalid or missing internal API key');
      throw new UnauthorizedException('Invalid internal API key');
    }
  }
}
