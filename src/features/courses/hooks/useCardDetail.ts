/**
 * useCardViewer — fetches a single card from the backend for the card viewer.
 *
 * POST /api/courses/course/{courseId}/module/{moduleId}/card/{cardId}
 */

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/constants/api";
import { useAuth } from "@/features/auth/auth";

export interface BackendCardDetail {
  card_id: string;
  module_id: string;
  title: string;
  content_text?: string;
  content_type?: string;
  card_template?: string;
  card_data?: Record<string, any>;
  image_url?: string;
  order_index: number;
  status: "completed" | "incompleted";
  userAnswer?: string;
  prevCardId?: string | null;
  nextCardId?: string | null;
  module_title?: string;
  module_total_cards?: number;
  module_progress?: number;
  isFirstCardInModule?: boolean;
  isLastCardInModule?: boolean;
  prevModuleFirstCard?: { moduleId: string; cardId: string } | null;
  nextModuleFirstCard?: { moduleId: string; cardId: string } | null;
}

export function useCardDetail(
  courseId: string | null,
  moduleId: string | null,
  cardId: string | null
) {
  const { userEmail } = useAuth();

  return useQuery<BackendCardDetail>({
    queryKey: ["card-detail", courseId, moduleId, cardId, userEmail],
    queryFn: () =>
      apiClient.post<BackendCardDetail>(
        `/courses/course/${courseId}/module/${moduleId}/card/${cardId}`,
        { email: userEmail }
      ),
    enabled: !!courseId && !!moduleId && !!cardId && !!userEmail,
    staleTime: 0, // Always fresh — tracks real-time progress
    retry: 1,
  });
}

export async function updateCard(params: {
  courseId: string;
  moduleId: string;
  cardId: string;
  email: string;
  status: "completed" | "incompleted";
  userAnswer?: string;
  finStars?: number;
  userIndex?: number;
}) {
  return apiClient.post(
    `/courses/course/${params.courseId}/module/${params.moduleId}/card/${params.cardId}/updateCard`,
    {
      email: params.email,
      status: params.status,
      userAnswer: params.userAnswer,
      finStars: params.finStars,
      userIndex: params.userIndex,
    }
  );
}
