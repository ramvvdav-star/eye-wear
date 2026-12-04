import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { PublicBootstrapPayload } from '../types/maggo';

interface StoreContextValue {
  data: PublicBootstrapPayload | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue>({
  data: null,
  loading: true,
  error: null,
  refresh: async () => {},
});

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PublicBootstrapPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBootstrap = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch('/api/bootstrap');
      if (!res.ok) {
        throw new Error('Failed to load store data');
      }
      const json = (await res.json()) as PublicBootstrapPayload;
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load store catalogue.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchBootstrap();
  }, [fetchBootstrap]);

  return (
    <StoreContext.Provider value={{ data, loading, error, refresh: fetchBootstrap }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  return useContext(StoreContext);
}
