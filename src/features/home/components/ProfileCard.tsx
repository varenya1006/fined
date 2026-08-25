import { COLORS } from "@/constants/colors";
import { useAuth } from "@/features/auth/auth";
import { FontAwesome5, Ionicons } from "@expo/vector-icons";
import React from "react";
import { Image, Text, View } from "react-native";

interface UserData {
  fin_stars?: number;
  streak_count?: number;
  rank?: number | null;
  fin_score?: number;
}

interface ProfileCardProps {
  userData?: UserData;
}

function formatRank(rank: number | null | undefined): string {
  if (rank == null) return "—";
  return `#${rank}`;
}

function emailToName(email: string | null): string {
  if (!email) return "Learner";
  const local = email.split("@")[0];
  return local
    .replace(/[._]/g, " ")
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export default function ProfileCard({ userData }: ProfileCardProps) {
  const { userEmail } = useAuth();

  const finStars = userData?.fin_stars ?? 0;
  const streak = userData?.streak_count ?? 0;
  const rank = userData?.rank ?? null;
  const displayName = emailToName(userEmail);

  return (
    <View
      className="p-6 rounded-[32px] items-center shadow-md gap-4"
      style={{ backgroundColor: COLORS.primary }}
    >
      {/* Avatar */}
      <View className="relative">
        <Image
          source={require("../../../../assets/website/avatar.jpg")}
          className="w-20 h-20 rounded-full border-2 border-white/20"
          resizeMode="cover"
        />
      </View>

      {/* User Name derived from email */}
      <View className="items-center gap-0.5">
        <Text className="text-white text-2xl font-bold tracking-wide text-center">
          {displayName}
        </Text>
        <Text className="text-white/60 text-xs font-medium text-center" numberOfLines={1}>
          {userEmail}
        </Text>
      </View>

      {/* Stats Pills Row */}
      <View className="flex-row justify-between w-full gap-2 px-1">
        {/* Stars Pill */}
        <View className="bg-white flex-row items-center justify-center py-2 px-4 rounded-full flex-1 gap-1.5 shadow-sm">
          <Ionicons name="star-outline" size={15} color={COLORS.text} />
          <Text className="font-bold text-sm" style={{ color: COLORS.text }}>
            {finStars}
          </Text>
        </View>

        {/* Streak Pill */}
        <View className="bg-white flex-row items-center justify-center py-2 px-4 rounded-full flex-1 gap-1.5 shadow-sm">
          <Ionicons name="flame-outline" size={15} color={COLORS.text} />
          <Text className="font-bold text-sm" style={{ color: COLORS.text }}>
            {streak}
          </Text>
        </View>

        {/* Rank Pill */}
        <View className="bg-white flex-row items-center justify-center py-2 px-4 rounded-full flex-1 gap-1.5 shadow-sm">
          <Ionicons name="podium-outline" size={15} color={COLORS.text} />
          <Text className="font-bold text-sm" style={{ color: COLORS.text }}>
            {formatRank(rank)}
          </Text>
        </View>
      </View>
    </View>
  );
}
