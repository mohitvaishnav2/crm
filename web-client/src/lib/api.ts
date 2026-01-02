/**
 * API utility for making requests to the CRM backend
 * Handles both server-side and client-side requests with proper URLs
 */

// Get the appropriate API URL based on the environment
const getApiUrl = (): string => {
  // Server-side: use internal Docker network URL
  if (typeof window === 'undefined') {
    return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';
  }
  
  // Client-side (browser): use external URL (localhost or production domain)
  return process.env.NEXT_PUBLIC_EXTERNAL_API_URL || 'http://localhost:8080';
};

export const API_URL = getApiUrl();

/**
 * Generic fetch wrapper with error handling
 */
export async function apiRequest<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const url = `${API_URL}${endpoint}`;
  
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    if (!response.ok) {
      let errorMessage = `API Error: ${response.status} ${response.statusText}`;
      try {
        const errorData = await response.json();
        if (errorData) {
            if (errorData.errors && Array.isArray(errorData.errors)) {
                // Handle ZodValidationPipe format: { message: 'Validation failed', errors: [{ path: '...', message: '...' }] }
                const detailedErrors = errorData.errors.map((err: any) => `${err.path}: ${err.message}`).join(', ');
                errorMessage = `Validation failed: ${detailedErrors}`;
            } else if (errorData.message) {
                // Handle default NestJS format
                errorMessage = Array.isArray(errorData.message)
                    ? errorData.message.join(', ')
                    : errorData.message;
            }
        }
      } catch (e) {
        // Ignore JSON parse error if response body is not JSON
      }
      throw new Error(errorMessage);
    }

    return await response.json();
  } catch (error) {
    console.error(`API Request Failed: ${endpoint}`, error);
    throw error;
  }
}

/**
 * API methods for different resources
 */
export const api = {
  // Health check
  health: async () => {
    return apiRequest<{ status: string; service: string }>('/health');
  },

  // Leads/Patients
  leads: {
    getAll: async () => {
      return apiRequest<any[]>('/leads');
    },
    getById: async (id: string) => {
      return apiRequest<any>(`/leads/${id}`);
    },
    search: async (query: string) => {
      return apiRequest<any[]>(`/leads/search?q=${encodeURIComponent(query)}`);
    },
    create: async (data: any) => {
      return apiRequest<any>('/leads', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    createBulk: async (data: any[]) => {
      return apiRequest<any>('/leads/bulk', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    update: async (id: string, data: any) => {
      return apiRequest<any>(`/leads/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
    },
    delete: async (id: string) => {
      return apiRequest<any>(`/leads/${id}`, {
        method: 'DELETE',
      });
    },
  },

  // Internal API (used for admin operations)
  internal: {
    createLead: async (data: any) => {
      return apiRequest<any>('/internal/leads', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
  },
};
