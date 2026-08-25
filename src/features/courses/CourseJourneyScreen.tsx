import React, { useRef, useEffect, useState, useMemo } from "react";
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  BackHandler,
  useWindowDimensions,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "@/constants/colors";
import type { Lesson, CourseJourney } from "./courseData";

import JourneyHeader from "./components/JourneyHeader";
import JourneyNode from "./components/JourneyNode";
import JourneyCard from "./components/JourneyCard";
import JourneyTrophy from "./components/JourneyTrophy";
import JourneyPath from "./components/JourneyPath";
import { calculateJourneyLayout } from "./layout/calculateJourneyLayout";
import { LAYOUT_CONSTANTS } from "./layout/layoutConfig";
import { useCourseDetail } from "./hooks/useCourseDetail";

// ── Map backend modules/cards → CourseJourney shape ──────────────────────────

function buildJourneyFromBackend(
  courseId: string,
  title: string,
  modules: { moduleTitle: string; moduleId: string; cards: any[] }[]
): CourseJourney {
  const lessons: Lesson[] = [];

  for (const mod of modules) {
    const cards = mod.cards || [];
    for (const card of cards) {
      const isCompleted = card.status === "completed";
      const allPreviousCompleted = lessons.every((l) => l.status === "completed");

      let status: Lesson["status"];
      if (isCompleted) {
        status = "completed";
      } else if (allPreviousCompleted) {
        status = "current";
      } else {
        status = "locked";
      }

      lessons.push({
        id: card.card_id,
        title: card.title || "Lesson",
        subtitle: mod.moduleTitle,
        type: deriveCardType(card.content_type),
        durationMins: 5,
        xpReward: 10,
        status,
      });
    }
  }

  const completedCount = lessons.filter((l) => l.status === "completed").length;
  const progress =
    lessons.length > 0 ? Math.round((completedCount / lessons.length) * 100) : 0;

  return {
    courseId,
    title,
    description: "",
    category: "Course",
    progress,
    completedLessons: completedCount,
    totalLessons: lessons.length,
    lessons,
  };
}

function deriveCardType(contentType?: string): Lesson["type"] {
  if (!contentType) return "lesson";
  const ct = contentType.toLowerCase();
  if (ct.includes("quiz") || ct.includes("mcq") || ct.includes("question")) return "quiz";
  if (ct.includes("challenge") || ct.includes("scenario")) return "challenge";
  return "lesson";
}

// ── Screen ────────────────────────────────────────────────────────────────────

export default function CourseJourneyScreen() {
  const { courseId } = useLocalSearchParams<{ courseId: string }>();
  const { width: windowWidth } = useWindowDimensions();
  const scrollViewRef = useRef<ScrollView>(null);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);

  const { data, isLoading, error } = useCourseDetail(courseId ?? null);

  // Build journey from backend data
  const journey = useMemo<CourseJourney | null>(() => {
    if (!data || !courseId) return null;
    if (!data.data || data.data.length === 0) return null;
    return buildJourneyFromBackend(courseId, data.title, data.data);
  }, [data, courseId]);

  // Build a map: card_id → moduleId (for JourneyCard navigation)
  const cardToModuleId = useMemo<Record<string, string>>(() => {
    if (!data?.data) return {};
    const map: Record<string, string> = {};
    for (const mod of data.data) {
      for (const card of mod.cards || []) {
        map[card.card_id] = mod.moduleId;
      }
    }
    return map;
  }, [data]);

  const layout = useMemo(() => {
    if (!journey) return null;
    return calculateJourneyLayout(journey.lessons, windowWidth);
  }, [journey, windowWidth]);

  // Auto-scroll to current lesson
  useEffect(() => {
    if (!journey) return;
    const currentIndex = journey.lessons.findIndex((l) => l.status === "current");
    if (currentIndex > 2) {
      const scrollTarget = currentIndex * LAYOUT_CONSTANTS.NODE_SPACING - 100;
      setTimeout(() => {
        scrollViewRef.current?.scrollTo({ y: scrollTarget, animated: true });
      }, 400);
    }
  }, [journey]);

  // Hardware back: dismiss card first
  useEffect(() => {
    const onBackPress = () => {
      if (selectedLesson !== null) {
        setSelectedLesson(null);
        return true;
      }
      return false;
    };
    const subscription = BackHandler.addEventListener("hardwareBackPress", onBackPress);
    return () => subscription.remove();
  }, [selectedLesson]);

  const handleLessonPress = (lesson: Lesson) => {
    setSelectedLesson((prev) => (prev?.id === lesson.id ? null : lesson));
  };

  // ── Loading ──────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centeredContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading course...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // ── Error / not found ────────────────────────────────────────────────────
  if (error || !journey || !layout) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={56} color={COLORS.inactive} />
          <Text style={styles.errorTitle}>Course not found</Text>
          <Text style={styles.errorSubtitle}>
            {error
              ? String((error as any)?.message || error)
              : "This course has no content yet."}
          </Text>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={16} color="#fff" />
            <Text style={styles.backBtnText}>Go Back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const allCompleted = journey.lessons.every((l) => l.status === "completed");
  const activeCardAnchor = selectedLesson ? layout.cardAnchors[selectedLesson.id] : null;

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
      <JourneyHeader journey={journey} />

      <ScrollView
        ref={scrollViewRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* "Your Journey" label */}
        <View style={styles.journeyLabel}>
          <View style={styles.journeyLabelLine} />
          <Text style={styles.journeyLabelText}>YOUR JOURNEY</Text>
          <View style={styles.journeyLabelLine} />
        </View>

        <Pressable
          onPress={() => setSelectedLesson(null)}
          style={[styles.pathContainer, { height: layout.totalHeight }]}
        >
          <JourneyPath
            svgPath={layout.svgPath}
            svgProgressPath={layout.svgProgressPath}
            screenWidth={windowWidth}
            totalHeight={layout.totalHeight}
          />

          {layout.nodes.map((node) => (
            <JourneyNode
              key={node.id}
              lesson={node.lesson!}
              x={node.x}
              y={node.y}
              labelAnchor={layout.labelAnchors[node.id]}
              isSelected={selectedLesson?.id === node.id}
              onPress={handleLessonPress}
            />
          ))}

          <JourneyTrophy
            courseTitle={journey.title}
            isCompleted={allCompleted}
            x={layout.trophy.x}
            y={layout.trophy.y}
          />

          {selectedLesson && activeCardAnchor && (
            <JourneyCard
              key={selectedLesson.id}
              lesson={selectedLesson}
              anchor={activeCardAnchor}
              onPress={handleLessonPress}
              courseId={courseId}
              moduleId={cardToModuleId[selectedLesson.id]}
            />
          )}
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  centeredContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  loadingText: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.textSecondary,
  },
  journeyLabel: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 32,
  },
  journeyLabelLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },
  journeyLabelText: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.5,
    color: COLORS.inactive,
  },
  pathContainer: {
    position: "relative",
    width: "100%",
  },
  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
    gap: 12,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: COLORS.text,
    marginTop: 4,
  },
  errorSubtitle: {
    fontSize: 14,
    fontWeight: "500",
    color: COLORS.textSecondary,
    textAlign: "center",
    lineHeight: 20,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
    backgroundColor: COLORS.primary,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  backBtnText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#fff",
  },
});
