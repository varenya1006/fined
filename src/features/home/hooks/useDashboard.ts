/**
 * useDashboard — React Query hook for fetching the home dashboard data.
 *
 * POST /api/home/getdata — requires auth token.
 * Returns user stats, featured article, recommended courses, ongoing course, and score logs.
 */

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/constants/api";

export interface DashboardUserData {
  fin_stars: number;
  streak_count: number;
  rank: number | null;
  ongoing_course_id: string | null;
  ongoing_module_id: string | null;
  fin_score: number;
}

export interface DashboardData {
  showFeedback: boolean;
  featuredArticle: any;
  recommendedCourses: any[];
  userData: DashboardUserData;
  ongoingCourseData: any;
  logData: any[];
}

export function useDashboard(email: string | null) {
  // The backend derives userId (sub) from the Bearer token in development mode.
  // We still send it in the body to match the FetchDataRequest schema.
  const userId = email
    ? `auth0|mock_${email.replace("@", "_")}`
    : "";

  return useQuery<DashboardData>({
    queryKey: ["dashboard", { email }],
    queryFn: () =>
      apiClient.post<DashboardData>("/home/getdata", {
        email,
        userId,
      }),
    enabled: !!email,
    staleTime: 1000 * 60 * 2, // 2 minutes
    retry: 1,
  });
}
