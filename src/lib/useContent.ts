import { useEffect, useState } from 'react';
import { api } from './api';

export type ContentSection = Record<string, { value: string; type: string; id: string; sortOrder: number }>;
export type PageContent = Record<string, ContentSection>;

export function useContent(page: string) {
  const [content, setContent] = useState<PageContent>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    api.get<PageContent>(`/content/${page}`)
      .then((data) => {
        if (alive) setContent(data);
      })
      .catch(() => {})
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [page]);

  const t = (section: string, key: string, fallback = '') =>
    content[section]?.[key]?.value ?? fallback;

  return { content, loading, t };
}
