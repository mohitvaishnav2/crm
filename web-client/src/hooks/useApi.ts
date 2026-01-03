/**
 * React hooks for interacting with the CRM API
 * These hooks provide easy data fetching with loading and error states
 */

import { useState, useEffect } from 'react';
import { api } from '../lib/api';

interface UseApiResult<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

/**
 * Hook to fetch all leads/patients
 */
export function useLeads(): UseApiResult<any[]> {
  const [data, setData] = useState<any[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const leads = await api.leads.getAll();
      setData(leads);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch leads');
      console.error('Error fetching leads:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return { data, loading, error, refetch: fetchData };
}

/**
 * Hook to fetch a single lead by ID
 */
export function useLead(id: string | null): UseApiResult<any> {
  const [data, setData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    if (!id) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const lead = await api.leads.getById(id);
      setData(lead);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch lead');
      console.error('Error fetching lead:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  return { data, loading, error, refetch: fetchData };
}

/**
 * Hook to check backend connection status
 */
export function useBackendHealth(): UseApiResult<{ status: string; service: string }> {
  const [data, setData] = useState<{ status: string; service: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const health = await api.health();
      setData(health);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Backend is not responding');
      console.error('Error checking backend health:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // Check health every 30 seconds
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  return { data, loading, error, refetch: fetchData };
}
