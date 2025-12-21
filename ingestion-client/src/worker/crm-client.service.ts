import { Injectable, Logger } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';

// =============================================================================
// CRM CLIENT SERVICE
// =============================================================================
// HTTP client for communicating with CRM Core Service.
//
// KEY DESIGN DECISIONS:
//
// 1. SINGLE RESPONSIBILITY:
//    - This service ONLY handles CRM Core communication
//    - No business logic - just HTTP calls
//    - Easy to mock for testing
//
// 2. IDEMPOTENCY:
//    - Every request includes an idempotency key
//    - CRM Core uses this to prevent duplicate leads
//    - Safe to retry failed requests
//
// 3. TIMEOUT & RETRIES:
//    - Configured timeouts prevent hanging connections
//    - Worker handles retries, not this client
//    - Throws on failure for worker to handle
//
// 4. INTERNAL API:
//    - Uses internal endpoints (not public API)
//    - Can use service mesh / internal DNS in production
//    - Simpler auth (API key or mTLS instead of JWT)
// =============================================================================

export interface CreateLeadRequest {
  idempotencyKey: string;
  name: string;
  email: string;
  phone?: string;
  message?: string;
  source: string;
  campaign?: string;
  medium?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmTerm?: string;
  utmContent?: string;
  metadata?: Record<string, unknown>;
  externalId?: string;
  ingestionRecordId: number;
}

export interface CreateLeadResponse {
  id: number;
  status: string;
  isDuplicate: boolean;
}

@Injectable()
export class CrmClientService {
  private readonly logger = new Logger(CrmClientService.name);
  private readonly client: AxiosInstance;

  constructor() {
    // CRM Core runs on port 3000
    const baseURL = process.env.CRM_CORE_URL || 'http://localhost:3000';

    this.client = axios.create({
      baseURL,
      timeout: 30000, // 30 second timeout
      headers: {
        'Content-Type': 'application/json',
        // Internal API key (not user JWT)
        'X-Internal-Api-Key': process.env.INTERNAL_API_KEY || 'internal-secret',
      },
    });

    this.logger.log(`CRM Client configured for: ${baseURL}`);
  }

  // ===========================================================================
  // CREATE LEAD
  // ===========================================================================
  // Sends normalized lead data to CRM Core.
  // CRM Core handles validation, deduplication, and persistence.
  // ===========================================================================
  async createLead(request: CreateLeadRequest): Promise<CreateLeadResponse> {
    try {
      const response = await this.client.post<CreateLeadResponse>(
        '/internal/leads',
        request,
        {
          headers: {
            // Idempotency key in header for easy logging/tracing
            'X-Idempotency-Key': request.idempotencyKey,
          },
        },
      );

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        // Extract meaningful error message
        const status = error.response?.status;
        const message = error.response?.data?.message || error.message;

        // Log the error details
        this.logger.error(
          `CRM API error: ${status} - ${message}`,
          error.response?.data,
        );

        // Re-throw with context
        throw new Error(`CRM API error (${status}): ${message}`);
      }

      throw error;
    }
  }

  // ===========================================================================
  // HEALTH CHECK
  // ===========================================================================
  async checkHealth(): Promise<boolean> {
    try {
      const response = await this.client.get('/health', { timeout: 5000 });
      return response.status === 200;
    } catch {
      return false;
    }
  }
}
