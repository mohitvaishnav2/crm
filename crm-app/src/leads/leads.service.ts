import { Inject, Injectable, Logger } from '@nestjs/common';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { eq, desc } from 'drizzle-orm';
import { DATABASE_CONNECTION } from '../database/database.module';
import * as schema from '../database/schema';
import { CreateLeadDto } from './dto/create-lead.dto';
import { UpdateLeadDto } from './dto/update-lead.dto';
import { InternalCreateLeadDto } from './dto/internal-create-lead.dto';
import { uuidv7 } from 'uuidv7';

// =============================================================================
// LEADS SERVICE
// =============================================================================
// Central business logic for lead management.
// This is the ONLY service that writes to the leads table.
// =============================================================================

@Injectable()
export class LeadsService {
  private readonly logger = new Logger(LeadsService.name);

  constructor(
    @Inject(DATABASE_CONNECTION)
    private readonly db: PostgresJsDatabase<typeof schema>,
  ) {}

  // ===========================================================================
  // CREATE LEAD (Public API)
  // ===========================================================================
  async create(createLeadDto: CreateLeadDto, providedIdempotencyKey?: string) {
    // Use provided idempotency key or generate new UUIDv7
    const idempotencyKey = providedIdempotencyKey || `public:${uuidv7()}`;

    // Check for existing lead with same idempotency key
    if (providedIdempotencyKey) {
      const existing = await this.findByIdempotencyKey(providedIdempotencyKey);
      if (existing) {
        this.logger.log(
          `Idempotent request: returning existing lead ${existing.id}`,
        );
        return existing;
      }
    }

    const [lead] = await this.db
      .insert(schema.leads)
      .values({
        idempotencyKey,
        name: createLeadDto.name,
        email: createLeadDto.email,
        phone: createLeadDto.phone,
        message: createLeadDto.message,
        source: createLeadDto.source,
        campaign: createLeadDto.campaign,
        medium: createLeadDto.medium,
        utmSource: createLeadDto.utmSource,
        utmMedium: createLeadDto.utmMedium,
        utmCampaign: createLeadDto.utmCampaign,
        utmTerm: createLeadDto.utmTerm,
        utmContent: createLeadDto.utmContent,
        metadata: createLeadDto.metadata,
        status: 'new',
      })
      .returning();

    this.logger.log(
      `Created lead ${lead.id} from public API (source: ${lead.source})`,
    );

    return lead;
  }

  // ===========================================================================
  // CREATE LEAD FROM INGESTION (Internal API)
  // ===========================================================================
  // This is called by the Ingestion Worker.
  // Handles idempotency and deduplication.
  // ===========================================================================
  async createFromIngestion(dto: InternalCreateLeadDto): Promise<{
    id: number;
    status: string;
    isDuplicate: boolean;
  }> {
    // ===========================================================================
    // IDEMPOTENCY CHECK
    // ===========================================================================
    // If we've already processed this exact request, return the existing lead.
    // This ensures the ingestion worker can safely retry without duplicates.
    // ===========================================================================
    if (dto.idempotencyKey) {
      const existing = await this.findByIdempotencyKey(dto.idempotencyKey);
      if (existing) {
        this.logger.log(
          `Idempotent request: returning existing lead ${existing.id}`,
        );
        return {
          id: existing.id,
          status: existing.status,
          isDuplicate: true,
        };
      }
    }

    // ===========================================================================
    // EMAIL DEDUPLICATION (Optional)
    // ===========================================================================
    // Check if a lead with the same email already exists.
    // You might want to merge or update instead of creating a new one.
    // For now, we'll create a new lead but log the duplicate.
    // ===========================================================================
    const existingByEmail = await this.findByEmail(dto.email);
    if (existingByEmail) {
      this.logger.warn(
        `Lead with email ${dto.email} already exists (ID: ${existingByEmail.id}). Creating new entry.`,
      );
      // You could implement merge logic here instead
    }

    // ===========================================================================
    // CREATE NEW LEAD
    // ===========================================================================
    const [lead] = await this.db
      .insert(schema.leads)
      .values({
        idempotencyKey: dto.idempotencyKey,
        name: dto.name,
        email: dto.email,
        phone: dto.phone,
        message: dto.message,
        source: dto.source,
        campaign: dto.campaign,
        medium: dto.medium,
        utmSource: dto.utmSource,
        utmMedium: dto.utmMedium,
        utmCampaign: dto.utmCampaign,
        utmTerm: dto.utmTerm,
        utmContent: dto.utmContent,
        metadata: dto.metadata,
        externalId: dto.externalId,
        ingestionRecordId: dto.ingestionRecordId,
        status: 'new',
      })
      .returning();

    this.logger.log(
      `Created lead ${lead.id} from ingestion (source: ${dto.source}, ingestion: ${dto.ingestionRecordId})`,
    );

    return {
      id: lead.id,
      status: lead.status,
      isDuplicate: false,
    };
  }

  // ===========================================================================
  // QUERY METHODS
  // ===========================================================================
  async findByIdempotencyKey(key: string) {
    const [lead] = await this.db
      .select()
      .from(schema.leads)
      .where(eq(schema.leads.idempotencyKey, key));
    return lead;
  }

  async findByEmail(email: string) {
    const [lead] = await this.db
      .select()
      .from(schema.leads)
      .where(eq(schema.leads.email, email))
      .orderBy(desc(schema.leads.createdAt))
      .limit(1);
    return lead;
  }

  async findAll() {
    return this.db
      .select()
      .from(schema.leads)
      .orderBy(desc(schema.leads.createdAt));
  }

  async findOne(id: number) {
    const [lead] = await this.db
      .select()
      .from(schema.leads)
      .where(eq(schema.leads.id, id));

    return lead;
  }

  async update(id: number, updateLeadDto: UpdateLeadDto) {
    const [lead] = await this.db
      .update(schema.leads)
      .set({
        ...updateLeadDto,
        updatedAt: new Date(),
      })
      .where(eq(schema.leads.id, id))
      .returning();

    return lead;
  }

  async remove(id: number) {
    const [lead] = await this.db
      .delete(schema.leads)
      .where(eq(schema.leads.id, id))
      .returning();

    return lead;
  }

  async findBySource(source: string) {
    return this.db
      .select()
      .from(schema.leads)
      .where(eq(schema.leads.source, source))
      .orderBy(desc(schema.leads.createdAt));
  }

  async findByCampaign(campaign: string) {
    return this.db
      .select()
      .from(schema.leads)
      .where(eq(schema.leads.campaign, campaign))
      .orderBy(desc(schema.leads.createdAt));
  }

  async updateStatus(id: number, status: string) {
    const [lead] = await this.db
      .update(schema.leads)
      .set({
        status,
        updatedAt: new Date(),
      })
      .where(eq(schema.leads.id, id))
      .returning();

    return lead;
  }
}
