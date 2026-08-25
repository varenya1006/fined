/**
 * useCourseDetail — fetches course modules and card progress from the backend.
 *
 * POST /api/courses/course/{course_id}
 * Returns: { title: string, data: { moduleTitle, moduleId, cards[] }[] }
 */

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/constants/api";
import { useAuth } from "@/features/auth/auth";

export interface BackendCard {
  card_id: string;
  module_id: string;
  title: string;
  content_text?: string;
  content_type?: string;
  order_index: number;
  status: "completed" | "incompleted";
}

export interface BackendModule {
  moduleTitle: string;
  moduleId: string;
  cards: BackendCard[];
}

export interface CourseDetail {
  title: string;
  data: BackendModule[];
}

export function useCourseDetail(courseId: string | null) {
  const { userEmail } = useAuth();

  return useQuery<CourseDetail>({
    queryKey: ["course-detail", courseId, userEmail],
    queryFn: () =>
      apiClient.post<CourseDetail>(`/courses/course/${courseId}`, {
        email: userEmail,
      }),
    enabled: !!courseId && !!userEmail,
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 1,
  });
}
