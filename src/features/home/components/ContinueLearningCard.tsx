import { COLORS } from "@/constants/colors";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { router } from "expo-router";

interface UserData {
  ongoing_course_id?: string | null;
  ongoing_module_id?: string | null;
}

interface OngoingCourse {
  id?: string;
  title?: string;
  thumbnail_url?: string;
  modules_count?: number;
  duration?: number;
}

interface ContinueLearningCardProps {
  ongoingCourse?: OngoingCourse | null;
  userData?: UserData;
}

const FALLBACK_IMG = require("../../../../assets/images/course_1.png");

export default function ContinueLearningCard({ ongoingCourse, userData }: ContinueLearningCardProps) {
  const hasOngoing = !!ongoingCourse && !!ongoingCourse.id;

  const handleContinue = () => {
    if (!hasOngoing || !ongoingCourse?.id) return;
    router.push(`/course-journey?courseId=${ongoingCourse.id}`);
  };

  const handleViewMore = () => {
    router.push("/(tabs)/courses");
  };

  return (
    <View
      className="p-4 rounded-[28px] border shadow-sm"
      style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
    >
      {/* Header Row */}
      <View className="flex-row justify-between items-center mb-2">
        <Text className="font-extrabold text-lg" style={{ color: COLORS.text }}>
          My Learning
        </Text>
        <Pressable className="flex-row items-center gap-1" onPress={handleViewMore}>
          <Text className="text-xs font-bold" style={{ color: COLORS.primary }}>
            View More
          </Text>
          <Ionicons name="arrow-forward" size={13} color={COLORS.primary} />
        </Pressable>
      </View>

      {hasOngoing ? (
        /* Course Info Row */
        <View className="flex-row gap-4 items-center">
          {/* Thumbnail */}
          <Image
            source={ongoingCourse?.thumbnail_url ? { uri: ongoingCourse.thumbnail_url } : FALLBACK_IMG}
            style={{ width: 112, height: 80, borderRadius: 16 }}
            contentFit="cover"
            transition={300}
          />

          {/* Info Section */}
          <View className="flex-1 justify-center">
            <Text className="font-extrabold text-base text-slate-800" numberOfLines={2}>
              {ongoingCourse?.title || "Untitled Course"}
            </Text>

            {/* Progress Bar (indeterminate – real progress requires userCourses query) */}
            <View className="w-full h-1.5 bg-slate-100 rounded-full mt-2 mb-2 overflow-hidden">
              <View
                className="h-full rounded-full"
                style={{ width: "40%", backgroundColor: COLORS.primary }}
              />
            </View>

            {/* Continue Button */}
            <Pressable
              className="py-2 px-3.5 rounded-xl flex-row items-center justify-center gap-1 shadow-sm self-start"
              style={{ backgroundColor: COLORS.accent }}
              onPress={handleContinue}
            >
              <Text className="text-white font-bold text-xs">Continue Learning</Text>
              <Ionicons name="arrow-forward" size={13} color="white" />
            </Pressable>
          </View>
        </View>
      ) : (
        /* Empty state */
        <View className="items-center py-6 gap-2">
          <Ionicons name="school-outline" size={36} color={COLORS.inactive} />
          <Text className="font-semibold text-sm text-center" style={{ color: COLORS.textSecondary }}>
            No course in progress yet.
          </Text>
          <Pressable
            className="mt-1 py-2 px-5 rounded-xl flex-row items-center gap-1"
            style={{ backgroundColor: COLORS.primary }}
            onPress={handleViewMore}
          >
            <Text className="text-white font-bold text-xs">Browse Courses</Text>
            <Ionicons name="arrow-forward" size={13} color="white" />
          </Pressable>
        </View>
      )}
    </View>
  );
}
