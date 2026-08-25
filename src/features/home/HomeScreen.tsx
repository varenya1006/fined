import React, { useCallback } from "react";
import { ScrollView, View, ActivityIndicator, Text, RefreshControl, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "@/constants/colors";
import { useAuth } from "@/features/auth/auth";
import { useDashboard } from "./hooks/useDashboard";
import Header from "./components/Header";
import ProfileCard from "./components/ProfileCard";
import ContinueLearningCard from "./components/ContinueLearningCard";
import FeaturedCard from "./components/FeaturedCard";

export default function HomeScreen() {
  const { userEmail } = useAuth();
  const { data, isLoading, error, refetch, isRefetching } = useDashboard(userEmail);

  const onRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
      <Header />
      
      {isLoading ? (
        <View style={styles.centeredState}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.stateText}>Loading dashboard...</Text>
        </View>
      ) : error ? (
        <View style={styles.centeredState}>
          <Ionicons name="alert-circle-outline" size={48} color={COLORS.primary} />
          <Text style={[styles.stateText, { marginTop: 12 }]}>
            Failed to load dashboard
          </Text>
          <Text style={styles.errorText}>
            {String((error as any)?.message || error)}
          </Text>
        </View>
      ) : (
        <ScrollView 
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 40 }} 
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={onRefresh}
              colors={[COLORS.primary]}
              tintColor={COLORS.primary}
            />
          }
        >
          <View className="flex-col gap-4 w-full">
            <ProfileCard userData={data?.userData} />
            {data?.featuredArticle && (
              <FeaturedCard article={data.featuredArticle} />
            )}
            <ContinueLearningCard 
              ongoingCourse={data?.ongoingCourseData} 
              userData={data?.userData}
            />
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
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

