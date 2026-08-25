import React, { useState, useCallback, useMemo } from "react";
import {
  ScrollView,
  View,
  Text,
  RefreshControl,
  StyleSheet,
  ActivityIndicator,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "@/constants/colors";
import { COURSE_CATEGORIES } from "./courseData";
import { useCourses } from "./hooks/useCourses";

import SearchBar from "./components/SearchBar";
import CourseCategoryChips from "./components/CourseCategoryChips";
import CourseLibraryCard from "./components/CourseLibraryCard";

export default function CoursesScreen() {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const { data: backendCourses, isLoading, error, refetch, isRefetching } = useCourses();

  const onRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  // Transform backend courses schema to frontend course shape
  const courses = useMemo(() => {
    if (!backendCourses) return [];
    
    return backendCourses.map((c) => {
      // Determine category based on keywords
      const titleLower = (c.title || "").toLowerCase();
      const descLower = (c.description || "").toLowerCase();
      let category = "Basics";
      
      if (titleLower.includes("stock") || titleLower.includes("invest") || descLower.includes("stock") || descLower.includes("invest")) {
        category = "Investing";
      } else if (titleLower.includes("tax") || descLower.includes("tax")) {
        category = "Taxation";
      } else if (titleLower.includes("budget") || descLower.includes("budget")) {
        category = "Basics";
      } else if (titleLower.includes("personal") || descLower.includes("personal")) {
        category = "Personal Finance";
      } else if (titleLower.includes("retire") || descLower.includes("retire")) {
        category = "Retirement";
      }
      
      // Default thumbnail or uri
      const imageSource = c.thumbnail_url ? { uri: c.thumbnail_url } : require("../../../assets/images/money_basics.png");

      return {
        id: c.id,
        category: category,
        title: c.title || "",
        description: c.description || "",
        duration: `${c.duration || 10} mins`,
        lessons: c.modules_count || 1,
        totalLessons: c.modules_count || 1,
        learners: "1.2k", // fallback mock learners count
        image: imageSource,
        isEnrolled: false,
        progress: 0,
      };
    });
  }, [backendCourses]);

  // Filter library courses by category and search query
  const filteredLibrary = useMemo(() => {
    let list = courses;
    if (selectedCategory !== "All") {
      list = list.filter((c) => c.category === selectedCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q)
      );
    }
    return list;
  }, [courses, selectedCategory, searchQuery]);

  const hasNoResults = filteredLibrary.length === 0;

  return (
    <SafeAreaView style={styles.safeArea}>
      {isLoading ? (
        <View style={styles.centeredState}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.stateText}>Loading courses...</Text>
        </View>
      ) : error ? (
        <View style={styles.centeredState}>
          <Ionicons name="alert-circle-outline" size={48} color={COLORS.primary} />
          <Text style={[styles.stateText, { marginTop: 12 }]}>
            Failed to load courses
          </Text>
          <Text style={styles.errorText}>
            {String((error as any)?.message || error)}
          </Text>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={onRefresh}
              colors={[COLORS.primary]}
              tintColor={COLORS.primary}
            />
          }
        >
          {/* Search Bar */}
          <SearchBar value={searchQuery} onChangeText={setSearchQuery} />

          {/* Category Filter Chips */}
          <CourseCategoryChips
            categories={COURSE_CATEGORIES}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />

          {/* No Results State */}
          {hasNoResults && (
            <View style={styles.emptyState}>
              <View style={styles.emptyIconWrap}>
                <Ionicons
                  name="school-outline"
                  size={48}
                  color={COLORS.primary}
                />
              </View>
              <Text style={styles.emptyTitle}>No courses found</Text>
              <Text style={styles.emptySubtitle}>
                Try adjusting your search or selecting a different category.
              </Text>
            </View>
          )}

          {/* Course Library Section */}
          {filteredLibrary.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Course Library</Text>
              </View>

              <View style={styles.sectionContent}>
                {filteredLibrary.map((course) => (
                  <CourseLibraryCard key={course.id} course={course} />
                ))}
              </View>
            </View>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingTop: 16,
    paddingBottom: 40,
  },
  section: {
    marginTop: 8,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.text,
  },
  viewAll: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.primary,
  },
  sectionContent: {
    paddingHorizontal: 20,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 48,
    paddingHorizontal: 32,
    marginHorizontal: 20,
    marginTop: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  emptyIconWrap: {
    padding: 16,
    borderRadius: 999,
    backgroundColor: `${COLORS.primary}10`,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.text,
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: "center",
    lineHeight: 20,
  },
  centeredState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  stateText: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.text,
    textAlign: "center",
  },
  errorText: {
    marginTop: 8,
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: "center",
  },
});

