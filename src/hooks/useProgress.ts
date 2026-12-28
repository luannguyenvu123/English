import { useEffect, useState } from 'react';
import { PROGRESS_UPDATED_EVENT, storageService } from '../services/storage';
import type { UserProgress } from '../types';

/** Đọc tiến độ từ localStorage và tự đồng bộ khi có thay đổi trong tab hiện tại. */
export function useProgress(): UserProgress {
  const [progress, setProgress] = useState<UserProgress>(() => storageService.getProgress());

  useEffect(() => {
    const sync = () => setProgress(storageService.getProgress());
    window.addEventListener(PROGRESS_UPDATED_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(PROGRESS_UPDATED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return progress;
}
