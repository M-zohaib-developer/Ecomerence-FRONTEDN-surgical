import { useCallback, useEffect, useState } from 'react';

export function useRecentlyViewed(): string[] {
  const [ids, setIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('pingint3-recent');
      if (raw) setIds(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, []);

  const push = useCallback((id: string) => {
    setIds((prev) => {
      const next = [id, ...prev.filter((p) => p !== id)].slice(0, 8);
      localStorage.setItem('pingint3-recent', JSON.stringify(next));
      return next;
    });
  }, []);

  return ids;
}

export function recordRecentlyViewed(id: string) {
  try {
    const raw = localStorage.getItem('pingint3-recent');
    const prev: string[] = raw ? JSON.parse(raw) : [];
    const next = [id, ...prev.filter((p) => p !== id)].slice(0, 8);
    localStorage.setItem('pingint3-recent', JSON.stringify(next));
  } catch {
    /* ignore */
  }
}
