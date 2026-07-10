import { useState, useCallback } from 'react';
import { searchApi } from '../services/api';
import type { SearchResult } from '../types';

export function useSearch() {
  const [result, setResult] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = useCallback(async (q: string, type: 'vin' | 'chassis') => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await searchApi.search(q, type);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de recherche');
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setResult(null);
    setError(null);
  }, []);

  return { result, loading, error, search, reset };
}
