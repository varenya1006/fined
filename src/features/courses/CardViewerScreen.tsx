import React, { useCallback, useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import { COLORS } from "@/constants/colors";
import { useAuth } from "@/features/auth/auth";
import { useCardDetail, updateCard } from "./hooks/useCardDetail";

// ── Card component registry ───────────────────────────────────────────────────
// We render the raw content_text as a readable card when there's no card_data.
// Full card_template rendering can be wired in here as the backend grows.

function SimpleCard({
  title,
  moduleTitle,
  contentText,
  onContinue,
  isCompleted,
}: {
  title: string;
  moduleTitle?: string;
  contentText?: string;
  onContinue: () => void;
  isCompleted: boolean;
}) {
  return (
    <View style={cardStyles.container}>
      {moduleTitle && (
        <Text style={cardStyles.moduleLabel}>{moduleTitle.toUpperCase()}</Text>
      )}
      <Text style={cardStyles.title}>{title}</Text>
      {contentText ? (
        <Text style={cardStyles.body}>{contentText}</Text>
      ) : (
        <View style={cardStyles.emptyBody}>
          <Ionicons name="document-text-outline" size={40} color={COLORS.inactive} />
          <Text style={cardStyles.emptyText}>
            This card has no text content yet.
          </Text>
        </View>
      )}
      <Pressable
        style={({ pressed }) => [
          cardStyles.ctaButton,
          { backgroundColor: isCompleted ? COLORS.accent : COLORS.primary },
          pressed && { opacity: 0.9 },
        ]}
        onPress={onContinue}
      >
        <Text style={cardStyles.ctaText}>
          {isCompleted ? "Next ➔" : "Mark Complete ➔"}
        </Text>
      </Pressable>
    </View>
  );
}

const cardStyles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 24,
    gap: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  moduleLabel: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.2,
    color: COLORS.textSecondary,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: COLORS.text,
    lineHeight: 28,
  },
  body: {
    fontSize: 15,
    fontWeight: "400",
    color: "#374151",
    lineHeight: 24,
  },
  emptyBody: {
    alignItems: "center",
    paddingVertical: 32,
    gap: 10,
  },
  emptyText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: "center",
  },
  ctaButton: {
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  ctaText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "800",
  },
});

// ── Main Screen ───────────────────────────────────────────────────────────────

export default function CardViewerScreen() {
  const { courseId, moduleId, cardId } = useLocalSearchParams<{
    courseId: string;
    moduleId: string;
    cardId: string;
  }>();

  const { userEmail } = useAuth();
  const queryClient = useQueryClient();
  const isUpdating = useRef(false);

  const { data: card, isLoading, error, refetch } = useCardDetail(
    courseId ?? null,
    moduleId ?? null,
    cardId ?? null
  );

  const navigateTo = useCallback(
    (nextModuleId: string, nextCardId: string) => {
      router.replace(
        `/card-viewer?courseId=${courseId}&moduleId=${nextModuleId}&cardId=${nextCardId}`
      );
    },
    [courseId]
  );

  const handleContinue = useCallback(async () => {
    if (!card || !userEmail || !courseId || !moduleId || !cardId) return;
    if (isUpdating.current) return;
    isUpdating.current = true;

    try {
      if (card.status !== "completed") {
        await updateCard({
          courseId,
          moduleId,
          cardId,
          email: userEmail,
          status: "completed",
          finStars: 10,
        });
        // Invalidate course detail so journey updates
        queryClient.invalidateQueries({ queryKey: ["course-detail"] });
        queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      }

      // Navigate: next card in module → next module's first card → back to journey
      if (card.nextCardId) {
        navigateTo(moduleId, card.nextCardId);
      } else if (card.nextModuleFirstCard) {
        navigateTo(
          card.nextModuleFirstCard.moduleId,
          card.nextModuleFirstCard.cardId
        );
      } else {
        // Course complete — go back to journey
        router.replace(`/course-journey?courseId=${courseId}`);
      }
    } catch (e) {
      console.error("Failed to update card:", e);
      // Navigate anyway
      if (card.nextCardId) {
        navigateTo(moduleId, card.nextCardId);
      } else {
        router.back();
      }
    } finally {
      isUpdating.current = false;
    }
  }, [card, userEmail, courseId, moduleId, cardId, navigateTo, queryClient]);

  const handleBack = () => {
    if (card?.prevCardId) {
      navigateTo(moduleId!, card.prevCardId);
    } else if (card?.prevModuleFirstCard) {
      navigateTo(
        card.prevModuleFirstCard.moduleId,
        card.prevModuleFirstCard.cardId
      );
    } else {
      router.replace(`/course-journey?courseId=${courseId}`);
    }
  };

  // ── Progress bar ──────────────────────────────────────────────────────────
  const totalCards = card?.module_total_cards ?? 1;
  const progressIndex = (card?.module_progress ?? 0) + 1;
  const progressPct = Math.min((progressIndex / totalCards) * 100, 100);

  // ── Loading ───────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading card...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !card) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centered}>
          <Ionicons name="alert-circle-outline" size={48} color={COLORS.inactive} />
          <Text style={styles.errorTitle}>Card not found</Text>
          <Text style={styles.errorSub}>
            {String((error as any)?.message || "Could not load this card.")}
          </Text>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Text style={styles.backBtnText}>← Go Back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      {/* ── Header ───────────────────────────────────────────────────────── */}
      <View style={styles.header}>
        <Pressable onPress={() => router.replace(`/course-journey?courseId=${courseId}`)} style={styles.closeBtn} hitSlop={12}>
          <Ionicons name="close" size={22} color={COLORS.text} />
        </Pressable>

        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
          </View>
          <Text style={styles.progressText}>
            {progressIndex}/{totalCards}
          </Text>
        </View>
      </View>

      {/* ── Card Content ─────────────────────────────────────────────────── */}
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <SimpleCard
          title={card.title}
          moduleTitle={card.module_title}
          contentText={card.content_text}
          onContinue={handleContinue}
          isCompleted={card.status === "completed"}
        />

        {/* Back navigation */}
        {(card.prevCardId || card.prevModuleFirstCard) && (
          <Pressable style={styles.backNavBtn} onPress={handleBack}>
            <Ionicons name="arrow-back" size={16} color={COLORS.textSecondary} />
            <Text style={styles.backNavText}>Previous card</Text>
          </Pressable>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  closeBtn: {
    padding: 4,
  },
  progressContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  progressBar: {
    flex: 1,
    height: 6,
    backgroundColor: "#E5E7EB",
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: COLORS.primary,
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.textSecondary,
    minWidth: 32,
    textAlign: "right",
  },
  scroll: {
    padding: 20,
    paddingBottom: 48,
    gap: 16,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    gap: 12,
  },
  loadingText: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.textSecondary,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: COLORS.text,
  },
  errorSub: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: "center",
  },
  backBtn: {
    marginTop: 8,
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
  },
  backBtnText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#fff",
  },
  backNavBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
  },
  backNavText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: "600",
  },
});
