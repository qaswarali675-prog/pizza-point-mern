import { useState, useEffect, useCallback } from 'react';
import { adminOrderService } from '../services/adminOrderService';

// Hook for live order polling and pending count
export const useAdminOrderService = () => {
  const [pendingCount, setPendingCount] = useState(0);
  const [lastRefresh, setLastRefresh] = useState(null);
  const [isPolling, setIsPolling] = useState(false);

  const fetchPendingCount = useCallback(async () => {
    try {
      const data = await adminOrderService.getOrders({ status: 'Pending', limit: 1 });
      setPendingCount(data.pagination?.total || 0);
      setLastRefresh(new Date());
    } catch (err) {
      console.error('Failed to fetch pending count:', err);
    }
  }, []);

  useEffect(() => {
    fetchPendingCount();
    const interval = setInterval(fetchPendingCount, 10000); // Poll every 10 seconds
    return () => clearInterval(interval);
  }, [fetchPendingCount]);

  return {
    pendingCount,
    lastRefresh,
    isPolling,
    refresh: fetchPendingCount,
  };
};
