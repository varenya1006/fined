import React, { useState, useCallback } from "react";
import {
  ScrollView,
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { COLORS } from "@/constants/colors";
import { useAuth } from "@/features/auth/auth";
import { useDashboard } from "@/features/home/hooks/useDashboard";

// ── Helpers ────────────────────────────────────────────────────────────────

function emailToName(email: string | null): string {
  if (!email) return "Learner";
  const local = email.split("@")[0];
  return local
    .replace(/[._]/g, " ")
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

function formatScoreDelta(delta: number): string {
  return delta >= 0 ? `+${delta}` : `${delta}`;
}

// ── Sub-components ─────────────────────────────────────────────────────────

function StatBadge({
  icon,
  label,
  value,
}: {
  icon: string;
  label: string;
  value: string | number;
}) {
  return (
    <View style={styles.statBadge}>
      <Ionicons name={icon as any} size={20} color={COLORS.primary} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

interface LogEntry {
  description?: string;
  change?: number;
  new_score?: number;
  created_at?: string;
}

function ScoreLogItem({ entry }: { entry: LogEntry }) {
  const isPositive = (entry.change ?? 0) >= 0;
  return (
    <View style={styles.logItem}>
      <View
        style={[
          styles.logIconWrap,
          { backgroundColor: isPositive ? "#D1FAE5" : "#FEE2E2" },
        ]}
      >
        <Ionicons
          name={isPositive ? "trending-up" : "trending-down"}
          size={16}
          color={isPositive ? "#065F46" : "#991B1B"}
        />
      </View>
      <View style={styles.logInfo}>
        <Text style={styles.logDesc} numberOfLines={1}>
          {entry.description || "Score updated"}
        </Text>
        {entry.created_at && (
          <Text style={styles.logDate}>{formatDate(entry.created_at)}</Text>
        )}
      </View>
      <View style={styles.logScoreWrap}>
        <Text
          style={[
            styles.logDelta,
            { color: isPositive ? "#059669" : "#DC2626" },
          ]}
        >
          {formatScoreDelta(entry.change ?? 0)}
        </Text>
        {entry.new_score !== undefined && (
          <Text style={styles.logNewScore}>→ {entry.new_score}</Text>
        )}
      </View>
    </View>
  );
}

// ── Email Switcher ─────────────────────────────────────────────────────────

const DEMO_EMAILS = [
  "john.doe@example.com",
  "jane.smith@example.com",
  "alex.kumar@example.com",
];

function EmailSwitcher({
  current,
  onSwitch,
}: {
  current: string | null;
  onSwitch: (email: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [customEmail, setCustomEmail] = useState("");

  return (
    <View style={styles.switcherCard}>
      <Pressable
        style={styles.switcherHeader}
        onPress={() => setIsOpen((v) => !v)}
      >
        <View style={styles.switcherLeft}>
          <Ionicons name="people-outline" size={18} color={COLORS.primary} />
          <Text style={styles.switcherTitle}>Account Switcher</Text>
        </View>
        <Ionicons
          name={isOpen ? "chevron-up" : "chevron-down"}
          size={18}
          color={COLORS.textSecondary}
        />
      </Pressable>

      {isOpen && (
        <View style={styles.switcherBody}>
          <Text style={styles.switcherHint}>
            Tap a profile to switch (dev mode)
          </Text>
          {DEMO_EMAILS.map((email) => (
            <Pressable
              key={email}
              style={[
                styles.switcherOption,
                current === email && styles.switcherOptionActive,
              ]}
              onPress={() => {
                onSwitch(email);
                setIsOpen(false);
              }}
            >
              <Ionicons
                name={current === email ? "radio-button-on" : "radio-button-off"}
                size={16}
                color={current === email ? COLORS.primary : COLORS.inactive}
              />
              <Text
                style={[
                  styles.switcherOptionText,
                  current === email && { color: COLORS.primary, fontWeight: "700" },
                ]}
              >
                {email}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

// ── Main Profile Screen ────────────────────────────────────────────────────

export default function ProfileScreen() {
  const { userEmail, login, logout } = useAuth();
  const { data, isLoading, error, refetch, isRefetching } = useDashboard(userEmail);

  const onRefresh = useCallback(() => refetch(), [refetch]);

  const handleLogout = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: () => logout(),
      },
    ]);
  };

  const userData = data?.userData;
  const logData: LogEntry[] = data?.logData || [];
  const displayName = emailToName(userEmail);

  return (
    <SafeAreaView style={styles.safe}>
      {isLoading ? (
        <View style={styles.centeredState}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.stateText}>Loading profile...</Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scroll}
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
          {/* ── Hero Card ─────────────────────────────────────────── */}
          <View style={styles.heroCard}>
            <Image
              source={require("../../../assets/website/avatar.jpg")}
              style={styles.avatar}
              contentFit="cover"
            />
            <Text style={styles.heroName}>{displayName}</Text>
            <Text style={styles.heroEmail} numberOfLines={1}>
              {userEmail}
            </Text>

            {/* Stats Row */}
            <View style={styles.statsRow}>
              <StatBadge
                icon="star-outline"
                label="Stars"
                value={userData?.fin_stars ?? 0}
              />
              <View style={styles.statDivider} />
              <StatBadge
                icon="flame-outline"
                label="Streak"
                value={userData?.streak_count ?? 0}
              />
              <View style={styles.statDivider} />
              <StatBadge
                icon="podium-outline"
                label="Rank"
                value={userData?.rank != null ? `#${userData.rank}` : "—"}
              />
              <View style={styles.statDivider} />
              <StatBadge
                icon="bar-chart-outline"
                label="FinScore"
                value={userData?.fin_score ?? 0}
              />
            </View>
          </View>

          {/* ── Ongoing Course ────────────────────────────────────── */}
          {data?.ongoingCourseData && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Currently Learning</Text>
              <View style={styles.courseRow}>
                <Image
                  source={
                    data.ongoingCourseData.thumbnail_url
                      ? { uri: data.ongoingCourseData.thumbnail_url }
                      : require("../../../assets/images/course_1.png")
                  }
                  style={styles.courseThumb}
                  contentFit="cover"
                />
                <View style={styles.courseInfo}>
                  <Text style={styles.courseTitle} numberOfLines={2}>
                    {data.ongoingCourseData.title}
                  </Text>
                  <Text style={styles.courseMeta}>
                    {data.ongoingCourseData.modules_count} modules ·{" "}
                    {data.ongoingCourseData.duration} mins
                  </Text>
                  <View style={styles.progressBar}>
                    <View
                      style={[styles.progressFill, { width: "40%" }]}
                    />
                  </View>
                </View>
              </View>
            </View>
          )}

          {/* ── FinScore Log ──────────────────────────────────────── */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>FinScore History</Text>
            {logData.length === 0 ? (
              <View style={styles.emptyLog}>
                <Ionicons
                  name="bar-chart-outline"
                  size={32}
                  color={COLORS.inactive}
                />
                <Text style={styles.emptyLogText}>
                  No score changes yet. Start learning!
                </Text>
              </View>
            ) : (
              logData.slice(0, 10).map((entry, idx) => (
                <ScoreLogItem key={idx} entry={entry} />
              ))
            )}
          </View>

          {/* ── Account Switcher (Dev) ────────────────────────────── */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Developer Options</Text>
            <EmailSwitcher current={userEmail} onSwitch={login} />
          </View>

          {/* ── Sign Out ──────────────────────────────────────────── */}
          <Pressable style={styles.signOutBtn} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={18} color="#DC2626" />
            <Text style={styles.signOutText}>Sign Out</Text>
          </Pressable>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scroll: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 48,
    gap: 16,
  },
  centeredState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  stateText: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.text,
  },
  // Hero
  heroCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 28,
    alignItems: "center",
    padding: 24,
    gap: 8,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.3)",
  },
  heroName: {
    fontSize: 22,
    fontWeight: "800",
    color: "#fff",
    textAlign: "center",
  },
  heroEmail: {
    fontSize: 13,
    color: "rgba(255,255,255,0.65)",
    textAlign: "center",
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.12)",
    borderRadius: 16,
    marginTop: 8,
    paddingVertical: 12,
    paddingHorizontal: 8,
    width: "100%",
    justifyContent: "space-around",
  },
  statBadge: {
    alignItems: "center",
    flex: 1,
    gap: 2,
  },
  statValue: {
    fontSize: 18,
    fontWeight: "800",
    color: "#fff",
  },
  statLabel: {
    fontSize: 10,
    color: "rgba(255,255,255,0.7)",
    fontWeight: "600",
    letterSpacing: 0.4,
  },
  statDivider: {
    width: 1,
    height: 36,
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  // Sections
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: COLORS.text,
  },
  // Ongoing course
  courseRow: {
    flexDirection: "row",
    gap: 12,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    alignItems: "center",
  },
  courseThumb: {
    width: 72,
    height: 56,
    borderRadius: 10,
  },
  courseInfo: {
    flex: 1,
    gap: 4,
  },
  courseTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.text,
    lineHeight: 18,
  },
  courseMeta: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: "500",
  },
  progressBar: {
    height: 4,
    backgroundColor: "#E5E7EB",
    borderRadius: 2,
    overflow: "hidden",
    marginTop: 4,
  },
  progressFill: {
    height: "100%",
    backgroundColor: COLORS.primary,
    borderRadius: 2,
  },
  // Score Log
  logItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
  },
  logIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  logInfo: {
    flex: 1,
    gap: 2,
  },
  logDesc: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.text,
  },
  logDate: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  logScoreWrap: {
    alignItems: "flex-end",
  },
  logDelta: {
    fontSize: 14,
    fontWeight: "800",
  },
  logNewScore: {
    fontSize: 10,
    color: COLORS.textSecondary,
  },
  emptyLog: {
    alignItems: "center",
    paddingVertical: 32,
    gap: 8,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyLogText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: "center",
  },
  // Switcher
  switcherCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
  },
  switcherHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 14,
  },
  switcherLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  switcherTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.text,
  },
  switcherBody: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingHorizontal: 14,
    paddingBottom: 14,
    paddingTop: 10,
    gap: 6,
  },
  switcherHint: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  switcherOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  switcherOptionActive: {
    backgroundColor: `${COLORS.primary}12`,
  },
  switcherOptionText: {
    fontSize: 13,
    color: COLORS.text,
    flex: 1,
  },
  // Sign Out
  signOutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "#FCA5A5",
    backgroundColor: "#FFF5F5",
  },
  signOutText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#DC2626",
  },
});
