/**
 * useArticles — React Query hook for fetching articles from the FinEd backend.
 *
 * Data shape mirrors the backend /api/articles/getall response.
 * While the app still uses static mock data, import MOCK_ARTICLES from
 * articleData.ts. When you want live data, simply use this hook instead.
 *
 * Usage:
 *   const { data, isLoading, error } = useArticles();
 */

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/constants/api";

export interface BackendArticle {
  id: string;
  title: string;
  description: string;
  content: string;
  tag: string;
  image_url?: string;
  created_at: string;
  average_rating?: number;
}

export function useArticles(limit = 30, offset = 0, tag?: string) {
  return useQuery<BackendArticle[]>({
    queryKey: ["articles", { limit, offset, tag }],
    queryFn: () =>
      apiClient.post<BackendArticle[]>("/articles/getall", { limit, offset, tag }),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
