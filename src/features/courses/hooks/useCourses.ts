/**
 * useCourses — React Query hook for fetching courses from the FinEd backend.
 *
 * GET /api/courses/getall — public, no auth required.
 * The response is an array of course records from Supabase.
 *
 * Usage:
 *   const { data, isLoading, error } = useCourses();
 */

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/constants/api";

export interface BackendCourse {
  id: string;
  title: string;
  description: string;
  modules_count: number;
  duration: number;
  thumbnail_url?: string;
  created_at: string;
}

export function useCourses() {
  return useQuery<BackendCourse[]>({
    queryKey: ["courses"],
    queryFn: () => apiClient.get<BackendCourse[]>("/courses/getall"),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}
