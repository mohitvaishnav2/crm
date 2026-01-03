import { Inject, Injectable, Logger } from '@nestjs/common';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { eq, desc, sql } from 'drizzle-orm';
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

    // Generate UHID (Unique Health ID) - format: UHID-YYYYMMDD-XXXXXX
    const uhid = this.generateUHID();

    // Compute name from firstName and lastName if not provided
    const computedName =
      createLeadDto.name ||
      `${createLeadDto.firstName} ${createLeadDto.lastName}`.trim();

    // Use contactNumber as phone if phone is not provided
    const phone = createLeadDto.phone || createLeadDto.contactNumber;

    const [lead] = await this.db
      .insert(schema.leads)
      .values({
        ...(idempotencyKey && { idempotencyKey }),
        ...(uhid && { uhid }),
        // New fields
        firstName: createLeadDto.firstName,
        lastName: createLeadDto.lastName,
        contactNumber: createLeadDto.contactNumber,
        ...(createLeadDto.isWhatsAppSameAsContact !== undefined && { isWhatsAppSameAsContact: createLeadDto.isWhatsAppSameAsContact }),
        ...(createLeadDto.alternatePhoneNumber && { alternatePhoneNumber: createLeadDto.alternatePhoneNumber }),
        ...(createLeadDto.isAlternateWhatsApp !== undefined && { isAlternateWhatsApp: createLeadDto.isAlternateWhatsApp }),
        ...(createLeadDto.gender && { gender: createLeadDto.gender }),
        ...(createLeadDto.age !== undefined && { age: createLeadDto.age }),
        ...(createLeadDto.dob && { dob: createLeadDto.dob }),
        address: createLeadDto.address,
        city: createLeadDto.city,
        state: createLeadDto.state,
        ...(createLeadDto.leadSource && { leadSource: createLeadDto.leadSource }),
        ...(createLeadDto.referredBy && { referredBy: createLeadDto.referredBy }),
        leadStage: createLeadDto.leadStage || 'prospect',
        ...(createLeadDto.patientType && { patientType: createLeadDto.patientType }),
        ...(createLeadDto.visitType && { visitType: createLeadDto.visitType }),
        ...(createLeadDto.speciality && { speciality: createLeadDto.speciality }),
        ...(createLeadDto.disease && { disease: createLeadDto.disease }),
        ...(createLeadDto.category && { category: createLeadDto.category }),
        ...(createLeadDto.notes && { notes: createLeadDto.notes }),
        ...(createLeadDto.invitationCode && { invitationCode: createLeadDto.invitationCode }),
        ...(createLeadDto.willingToFillLGF && { willingToFillLGF: createLeadDto.willingToFillLGF }),
        ...(createLeadDto.tpa && { tpa: createLeadDto.tpa }),
        ...(createLeadDto.documents && { documents: createLeadDto.documents }),
        // Legacy fields
        ...(computedName && { name: computedName }),
        email: createLeadDto.email || `no-email-${uuidv7()}@example.com`,
        ...(phone && { phone }),
        ...(createLeadDto.message && { message: createLeadDto.message }),
        ...(createLeadDto.source && { source: createLeadDto.source }),
        ...(createLeadDto.campaign && { campaign: createLeadDto.campaign }),
        ...(createLeadDto.medium && { medium: createLeadDto.medium }),
        ...(createLeadDto.utmSource && { utmSource: createLeadDto.utmSource }),
        ...(createLeadDto.utmMedium && { utmMedium: createLeadDto.utmMedium }),
        ...(createLeadDto.utmCampaign && { utmCampaign: createLeadDto.utmCampaign }),
        ...(createLeadDto.utmTerm && { utmTerm: createLeadDto.utmTerm }),
        ...(createLeadDto.utmContent && { utmContent: createLeadDto.utmContent }),
        ...(createLeadDto.metadata && { metadata: createLeadDto.metadata }),
        // status: 'new', // Let database default handle this
        searchVector: this.generateSearchVector(createLeadDto, uhid),
      })
      .returning();

    this.logger.log(
      `Created lead ${lead.id} (UHID: ${lead.uhid}) from public API (source: ${lead.source})`,
    );

    return lead;
  }

  // ===========================================================================
  // BULK CREATE LEADS
  // ===========================================================================
  async createBulk(createLeadDtos: CreateLeadDto[]) {
    this.logger.log(`Received bulk import request for ${createLeadDtos.length} leads`);
    
    const results = {
      total: createLeadDtos.length,
      success: 0,
      failed: 0,
      results: [] as any[],
    };

    // Process sequentially to be safe, or could use Promise.all for speed if DB handles it
    for (const dto of createLeadDtos) {
      try {
        const lead = await this.create(dto);
        results.success++;
        results.results.push({ success: true, id: lead.id, email: lead.email });
      } catch (error) {
        this.logger.error(`Failed to import lead: ${error.message}`, error.stack);
        results.failed++;
        results.results.push({ 
          success: false, 
          error: error.message, 
          data: { firstName: dto.firstName, lastName: dto.lastName, email: dto.email } 
        });
      }
    }

    return results;
  }

  // ===========================================================================
  // UHID GENERATION
  // ===========================================================================
  // Generates a unique health ID in format: UHID-YYYYMMDD-XXXXXX
  // Where XXXXXX is a random 6-digit number
  // ===========================================================================
  private generateUHID(): string {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const random = Math.floor(100000 + Math.random() * 900000); // 6-digit random number

    return `UHID-${year}${month}${day}-${random}`;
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

    // Generate UHID (Unique Health ID)
    const uhid = this.generateUHID();

    // Compute name from firstName and lastName if available
    const computedName =
      dto.name ||
      (dto.firstName && dto.lastName
        ? `${dto.firstName} ${dto.lastName}`.trim()
        : dto.name);

    // ===========================================================================
    // CREATE NEW LEAD
    // ===========================================================================
    const [lead] = await this.db
      .insert(schema.leads)
      .values({
        ...(dto.idempotencyKey && { idempotencyKey: dto.idempotencyKey }),
        ...(uhid && { uhid }),
        // New fields (if provided by ingestion)
        ...(dto.firstName && { firstName: dto.firstName }),
        ...(dto.lastName && { lastName: dto.lastName }),
        ...(dto.contactNumber && { contactNumber: dto.contactNumber }),
        ...(dto.isWhatsAppSameAsContact !== undefined && { isWhatsAppSameAsContact: dto.isWhatsAppSameAsContact }),
        ...(dto.alternatePhoneNumber && { alternatePhoneNumber: dto.alternatePhoneNumber }),
        ...(dto.isAlternateWhatsApp !== undefined && { isAlternateWhatsApp: dto.isAlternateWhatsApp }),
        ...(dto.gender && { gender: dto.gender }),
        ...(dto.age !== undefined && { age: dto.age }),
        ...(dto.dob && { dob: dto.dob }),
        ...(dto.address && { address: dto.address }),
        ...(dto.city && { city: dto.city }),
        ...(dto.state && { state: dto.state }),
        ...(dto.leadSource && { leadSource: dto.leadSource }),
        ...(dto.referredBy && { referredBy: dto.referredBy }),
        ...(dto.leadStage && { leadStage: dto.leadStage }),
        ...(dto.patientType && { patientType: dto.patientType }),
        ...(dto.visitType && { visitType: dto.visitType }),
        ...(dto.speciality && { speciality: dto.speciality }),
        ...(dto.disease && { disease: dto.disease }),
        ...(dto.category && { category: dto.category }),
        ...(dto.notes && { notes: dto.notes }),
        ...(dto.invitationCode && { invitationCode: dto.invitationCode }),
        ...(dto.willingToFillLGF && { willingToFillLGF: dto.willingToFillLGF }),
        ...(dto.tpa && { tpa: dto.tpa }),
        ...(dto.documents && { documents: dto.documents }),
        // Legacy fields
        ...(computedName && { name: computedName }),
        email: dto.email,
        ...(dto.phone && { phone: dto.phone }),
        ...(dto.message && { message: dto.message }),
        source: dto.source,
        ...(dto.campaign && { campaign: dto.campaign }),
        ...(dto.medium && { medium: dto.medium }),
        ...(dto.utmSource && { utmSource: dto.utmSource }),
        ...(dto.utmMedium && { utmMedium: dto.utmMedium }),
        ...(dto.utmCampaign && { utmCampaign: dto.utmCampaign }),
        ...(dto.utmTerm && { utmTerm: dto.utmTerm }),
        ...(dto.utmContent && { utmContent: dto.utmContent }),
        ...(dto.metadata && { metadata: dto.metadata }),
        ...(dto.externalId && { externalId: dto.externalId }),
        ingestionRecordId: dto.ingestionRecordId,
        status: 'new',
      })
      .returning();

    this.logger.log(
      `Created lead ${lead.id} (UHID: ${lead.uhid}) from ingestion (source: ${dto.source}, ingestion: ${dto.ingestionRecordId})`,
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
    const searchVector = sql`to_tsvector('english',
      coalesce(${updateLeadDto.firstName ?? schema.leads.firstName}, '') || ' ' ||
      coalesce(${updateLeadDto.lastName ?? schema.leads.lastName}, '') || ' ' ||
      coalesce(${updateLeadDto.email ?? schema.leads.email}, '') || ' ' ||
      coalesce(${updateLeadDto.contactNumber ?? schema.leads.contactNumber}, '') || ' ' ||
      coalesce(${schema.leads.uhid}, '')
    )`;

    const [lead] = await this.db
      .update(schema.leads)
      .set({
        ...updateLeadDto,
        searchVector,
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

  // ===========================================================================
  // SEARCH
  // ===========================================================================
  private generateSearchVector(dto: Partial<CreateLeadDto>, uhid?: string): any {
    const parts = [
      dto.firstName,
      dto.lastName,
      dto.email,
      dto.contactNumber,
      uhid,
    ].filter(Boolean);
    
    const text = parts.join(' ');
    return sql`to_tsvector('english', ${text})`;
  }

  async search(query: string) {
    if (!query || !query.trim()) {
        return [];
    }

    // Validation: Only run FTS if we have meaningful content
    // This avoids "text-search query contains only stop words" notices
    const isValidSearch = (q: string) => {
        const stopWords = new Set(['the', 'is', 'of', 'and', 'or', 'a', 'in', 'to', 'for', 'on', 'at']);
        const terms = q.toLowerCase().split(/\s+/).filter(t => t.length > 0);
        
        // Valid if at least one term is NOT a stop word and has length >= 2
        // Or if it's a number (likely phone/id)
        return terms.some(t => !stopWords.has(t) && (t.length >= 2 || /^\d+$/.test(t)));
    };

    if (!isValidSearch(query)) {
        this.logger.debug(`Skipping FTS for non-meaningful query: "${query}"`);
        return [];
    }

    // Advanced Search: Prefix matching + Hybrid ILIKE fallback
    // 1. Prepare term for prefix search: "test user" -> "test:* & user:*"
    const terms = query
        .trim()
        .replace(/[^\w\s@.-]/g, '')
        .split(/\s+/)
        .map(term => `${term}:*`)
        .join(' & ');

    return this.db
      .select()
      .from(schema.leads)
      .where(sql`
        (
          ${schema.leads.searchVector} @@ to_tsquery('english', ${terms})
          OR ${schema.leads.firstName} ILIKE ${'%' + query + '%'}
          OR ${schema.leads.lastName} ILIKE ${'%' + query + '%'}
          OR ${schema.leads.email} ILIKE ${'%' + query + '%'}
          OR ${schema.leads.contactNumber} ILIKE ${'%' + query + '%'}
        )
      `)
      .orderBy(desc(schema.leads.createdAt));
  }
}
