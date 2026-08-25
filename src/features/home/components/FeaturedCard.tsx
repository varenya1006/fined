import React from "react";
import { View, Text, Pressable } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "@/constants/colors";
import { router } from "expo-router";

interface FeaturedArticle {
  id?: string;
  title?: string;
  description?: string;
  image_url?: string;
  tag?: string;
}

interface FeaturedCardProps {
  article?: FeaturedArticle | null;
}

const FALLBACK_IMG = require("../../../../assets/images/featured.png");

export default function FeaturedCard({ article }: FeaturedCardProps) {
  const handleViewMore = () => {
    router.push("/(tabs)/articles");
  };

  const handleArticlePress = () => {
    if (article?.id) {
      router.push(`/article-detail?id=${article.id}`);
    }
  };

  return (
    <View
      className="p-5 rounded-[28px] border shadow-sm"
      style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
    >
      {/* Header Row */}
      <View className="flex-row justify-between items-center mb-3">
        <Text className="font-extrabold text-lg" style={{ color: COLORS.text }}>
          Featured
        </Text>
        <Pressable className="flex-row items-center gap-1" onPress={handleViewMore}>
          <Text className="text-xs font-semibold" style={{ color: COLORS.textSecondary }}>
            View More
          </Text>
          <Ionicons name="arrow-forward" size={12} color={COLORS.textSecondary} />
        </Pressable>
      </View>

      {/* Featured Thumbnail */}
      <Pressable onPress={handleArticlePress}>
        <View
          className="rounded-2xl overflow-hidden mb-3 border"
          style={{ borderColor: COLORS.border }}
        >
          <Image
            source={article?.image_url ? { uri: article.image_url } : FALLBACK_IMG}
            style={{ width: "100%", aspectRatio: 16 / 9 }}
            contentFit="cover"
            transition={400}
          />
        </View>

        {/* Tag Pill */}
        {article?.tag && (
          <View
            className="self-start mb-1 px-2.5 py-0.5 rounded-full"
            style={{ backgroundColor: `${COLORS.primary}18` }}
          >
            <Text className="text-xs font-semibold" style={{ color: COLORS.primary }}>
              {article.tag}
            </Text>
          </View>
        )}

        {/* Article Title */}
        <Text
          className="font-extrabold text-base leading-5 text-slate-800"
          numberOfLines={2}
        >
          {article?.title || "Latest Article"}
        </Text>

        {article?.description && (
          <Text
            className="text-xs mt-1 leading-4"
            style={{ color: COLORS.textSecondary }}
            numberOfLines={2}
          >
            {article.description}
          </Text>
        )}
      </Pressable>
    </View>
  );
}
