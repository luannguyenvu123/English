import { useEffect, useSyncExternalStore } from 'react';
import { getSyncSnapshot, initCloudSync, subscribeSync } from '../services/cloudSync';

export function useCloudSync() {
  useEffect(() => {
    initCloudSync();
  }, []);

  return useSyncExternalStore(subscribeSync, getSyncSnapshot, getSyncSnapshot);
}
