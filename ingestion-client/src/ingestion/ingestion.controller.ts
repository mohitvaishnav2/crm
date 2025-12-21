import {
  Controller,
  Post,
  Get,
  Body,
  Headers,
  HttpCode,
  HttpStatus,
  Logger,
  UsePipes,
} from '@nestjs/common';
import { IngestionService } from './ingestion.service';
import { IngestDataSchema } from './dto/ingest-data.dto';
import type { IngestDataDto } from './dto/ingest-data.dto';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';

// =============================================================================
// INGESTION CONTROLLER
// =============================================================================
// High-throughput endpoints for receiving external data.
//
// DESIGN PRINCIPLES:
// 1. FAST RESPONSE: Return 202 Accepted immediately after queueing.
// 2. IDEMPOTENT: Same request multiple times = same result.
// 3. SIMPLE: No complex validation - just accept and queue.
// =============================================================================

@Controller('ingest')
export class IngestionController {
  private readonly logger = new Logger(IngestionController.name);

  constructor(private readonly ingestionService: IngestionService) {}

  // ===========================================================================
  // GENERIC INGESTION ENDPOINT
  // ===========================================================================
  // Accepts data from any source with explicit source parameter.
  // ===========================================================================
  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  @UsePipes(new ZodValidationPipe(IngestDataSchema))
  async ingest(
    @Body() dto: IngestDataDto,
    @Headers('x-idempotency-key') idempotencyKey?: string,
  ) {
    // Use header idempotency key if provided
    if (idempotencyKey) {
      dto.idempotencyKey = idempotencyKey;
    }

    const result = await this.ingestionService.ingest(dto);

    return {
      success: true,
      message: 'Data accepted for processing',
      data: {
        ingestionId: result.id,
        idempotencyKey: result.idempotencyKey,
      },
    };
  }

  // ===========================================================================
  // SOURCE-SPECIFIC WEBHOOKS
  // ===========================================================================
  // Dedicated endpoints for each integration source.
  // These automatically set the source field.
  // ===========================================================================

  @Post('webhook/website')
  @HttpCode(HttpStatus.ACCEPTED)
  async ingestWebsite(
    @Body() payload: Record<string, any>,
    @Headers('x-idempotency-key') idempotencyKey?: string,
  ) {
    const dto: IngestDataDto = {
      source: 'website',
      payload,
      idempotencyKey,
    };

    const result = await this.ingestionService.ingest(dto);

    return {
      success: true,
      ingestionId: result.id,
    };
  }

  @Post('webhook/google-ads')
  @HttpCode(HttpStatus.ACCEPTED)
  async ingestGoogleAds(
    @Body() payload: Record<string, any>,
    @Headers('x-idempotency-key') idempotencyKey?: string,
  ) {
    const dto: IngestDataDto = {
      source: 'google_ads',
      payload,
      idempotencyKey,
    };

    const result = await this.ingestionService.ingest(dto);

    return {
      success: true,
      ingestionId: result.id,
    };
  }

  @Post('webhook/facebook-ads')
  @HttpCode(HttpStatus.ACCEPTED)
  async ingestFacebookAds(
    @Body() payload: Record<string, any>,
    @Headers('x-idempotency-key') idempotencyKey?: string,
  ) {
    const dto: IngestDataDto = {
      source: 'facebook_ads',
      payload,
      idempotencyKey,
    };

    const result = await this.ingestionService.ingest(dto);

    return {
      success: true,
      ingestionId: result.id,
    };
  }

  @Post('webhook/whatsapp')
  @HttpCode(HttpStatus.ACCEPTED)
  async ingestWhatsApp(
    @Body() payload: Record<string, any>,
    @Headers('x-idempotency-key') idempotencyKey?: string,
  ) {
    const dto: IngestDataDto = {
      source: 'whatsapp',
      payload,
      idempotencyKey,
    };

    const result = await this.ingestionService.ingest(dto);

    return {
      success: true,
      ingestionId: result.id,
    };
  }

  // ===========================================================================
  // HEALTH & STATS ENDPOINTS
  // ===========================================================================
  @Get('health')
  health() {
    return { status: 'ok', service: 'ingestion' };
  }

  @Get('stats')
  async stats() {
    return this.ingestionService.getStats();
  }
}
