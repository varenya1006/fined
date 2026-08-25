import React, { useState, useCallback, useMemo } from "react";
import {
  ScrollView,
  View,
  Text,
  RefreshControl,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { COLORS } from "@/constants/colors";
import { CATEGORIES } from "./articleData";
import ArticlesHeader from "./components/ArticlesHeader";
import FeaturedArticleCard from "./components/FeaturedArticleCard";
import CategoryChips from "./components/CategoryChips";
import ArticleListItem from "./components/ArticleListItem";
import { useArticles } from "./hooks/useArticles";

export default function ArticlesScreen() {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const {
    data,
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useArticles();

  const articles = useMemo(() => {
    const payload = data as any;
    let list: any[] = [];
    if (payload && Array.isArray(payload)) {
      list = payload;
    } else if (payload && Array.isArray(payload.articles)) {
      list = payload.articles;
    } else {
      return [];
    }

    return list.map((art: any, index: number) => {
      const bodyText = art.content || art.body || "";
      const wordCount = bodyText.split(/\s+/).length;
      const computedReadTime = Math.max(1, Math.ceil(wordCount / 200));

      let formattedDate = art.date || "";
      if (!formattedDate && art.created_at) {
        try {
          const d = new Date(art.created_at);
          formattedDate = d.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric"
          });
        } catch {
          formattedDate = String(art.created_at).substring(0, 10);
        }
      }
      if (!formattedDate) {
        formattedDate = "Recently";
      }

      return {
        id: String(art.id),
        category: art.tag || "General",
        date: formattedDate,
        title: art.title || "",
        excerpt: art.description || art.excerpt || "",
        summary: art.description || art.summary || art.title || "",
        body: bodyText,
        readTime: art.readTime || `${computedReadTime} min read`,
        level: art.level || "Intermediate",
        isFeatured: index === 0,
        image: art.image_url ? { uri: art.image_url } : null,
        focalPoint: art.focalPoint || "center",
      };
    });
  }, [data]);

  const categories = useMemo(() => {
    const tags = new Set<string>();
    tags.add("All");
    articles.forEach(a => {
      if (a.category) tags.add(a.category);
    });
    return Array.from(tags);
  }, [articles]);

  const onRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  const featuredArticle = articles.find((article: any) => article.isFeatured);

  const latestArticles = articles.filter(
    (article: any) =>
      selectedCategory === "All" || article.category === selectedCategory
  );

  const handleArticlePress = (articleId: string) => {
    router.push({
      pathname: "/article-detail",
      params: { id: articleId },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ArticlesHeader />

      {isLoading ? (
        <View style={styles.centeredState}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.stateText}>Loading articles...</Text>
        </View>
      ) : error ? (
        <View style={styles.centeredState}>
          <Ionicons name="alert-circle-outline" size={48} color={COLORS.primary} />
          <Text style={[styles.stateText, { marginTop: 12 }]}>
            Failed to load articles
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
          {/* Featured Article */}
          {featuredArticle && selectedCategory === "All" && (
            <View className="px-5">
              <Text
                className="text-xs font-bold uppercase tracking-wider mb-2"
                style={{ color: COLORS.textSecondary }}
              >
                Featured Article
              </Text>
              <FeaturedArticleCard
                article={featuredArticle}
                onPress={() => handleArticlePress(featuredArticle.id)}
              />
            </View>
          )}

          {/* Category Filter Chips */}
          <View>
            <Text
              className="text-xs font-bold uppercase tracking-wider px-5 mb-1"
              style={{ color: COLORS.textSecondary }}
            >
              Explore Categories
            </Text>
            <CategoryChips
              categories={categories}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
            />
          </View>

          {/* Latest Articles List */}
          <View className="px-5 pt-2 flex-1">
            <Text
              className="text-xs font-bold uppercase tracking-wider mb-3.5"
              style={{ color: COLORS.textSecondary }}
            >
              Latest Articles
            </Text>

            {latestArticles.length > 0 ? (
              latestArticles.map((article: any) => (
                <ArticleListItem
                  key={article.id}
                  article={article}
                  onPress={() => handleArticlePress(article.id)}
                />
              ))
            ) : (
              <View
                className="items-center justify-center py-12 px-6 rounded-[28px] border border-dashed"
                style={{
                  borderColor: COLORS.border,
                  backgroundColor: COLORS.surface,
                }}
              >
                <View
                  className="p-4 rounded-full mb-3"
                  style={{ backgroundColor: `${COLORS.primary}10` }}
                >
                  <Ionicons
                    name="document-text-outline"
                    size={48}
                    color={COLORS.primary}
                  />
                </View>
                <Text
                  className="text-lg font-extrabold mb-1"
                  style={{ color: COLORS.text }}
                >
                  No articles found
                </Text>
                <Text
                  className="text-sm text-center"
                  style={{ color: COLORS.textSecondary }}
                >
                  Try selecting a different category from the filters above.
                </Text>
              </View>
            )}
          </View>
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
    paddingBottom: 40,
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