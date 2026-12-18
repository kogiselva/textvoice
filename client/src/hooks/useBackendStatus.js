import { useCallback, useEffect, useState } from 'react';
import { checkBackendHealth } from '../services/ttsApi';

/**
 * Checks Express backend connectivity on mount via GET /api/health.
 */
export function useBackendStatus() {
  const [status, setStatus] = useState({
    checking: true,
    online: false,
    providerConfigured: false,
    providerName: 'none',
    databaseConnected: false,
    error: null,
  });

  const refreshStatus = useCallback(async () => {
    setStatus((prev) => ({ ...prev, checking: true, error: null }));

    try {
      const data = await checkBackendHealth();
      setStatus({
        checking: false,
        online: data?.status === 'ok',
        providerConfigured: Boolean(data?.ttsProvider?.configured),
        providerName: data?.ttsProvider?.provider || 'none',
        databaseConnected: Boolean(data?.database?.connected),
        error: null,
      });
    } catch (error) {
      setStatus({
        checking: false,
        online: false,
        providerConfigured: false,
        providerName: 'none',
        databaseConnected: false,
        error: error.message,
      });
    }
  }, []);

  useEffect(() => {
    refreshStatus();
  }, [refreshStatus]);

  return {
    ...status,
    refreshStatus,
  };
}
