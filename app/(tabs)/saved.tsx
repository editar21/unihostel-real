import { Ionicons } from "@expo/vector-icons"
import { useRouter } from "expo-router"
import React from "react"
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import HostelCard from "../../components/HostelCard"
import { COLORS, FONT_SIZE, RADIUS } from "../../constants/theme"
import { useSaved } from "../../hooks/useSaved"

export default function SavedScreen() {
  const router = useRouter()
  const { saved, loading, currentUserId } = useSaved()

  // not logged in
  if (!currentUserId && !loading) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.header}>
          <Text style={styles.title}>Saved Hostels</Text>
        </View>
        <View style={styles.authPrompt}>
          <Ionicons
            name="bookmark-outline"
            size={48}
            color={COLORS.muted}
          />
          <Text style={styles.authPromptTitle}>Sign in to save hostels</Text>
          <Text style={styles.authPromptSub}>
            Create an account to bookmark your favourite hostels
          </Text>
          <TouchableOpacity
            style={styles.authBtn}
            onPress={() => router.push("/(auth)/login")}
          >
            <Text style={styles.authBtnText}>Sign In</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.authBtnOutline}
            onPress={() => router.push("/(auth)/register")}
          >
            <Text style={styles.authBtnOutlineText}>Create Account</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.title}>Saved Hostels</Text>
        <Text style={styles.subtitle}>
          {saved.length} saved
        </Text>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : saved.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="bookmark-outline" size={48} color={COLORS.border} />
          <Text style={styles.emptyTitle}>No saved hostels yet</Text>
          <Text style={styles.emptySub}>
            Tap the bookmark icon on any hostel to save it here
          </Text>
          <TouchableOpacity
            style={styles.browseBtn}
            onPress={() => router.push("/(tabs)")}
          >
            <Text style={styles.browseBtnText}>Browse Hostels</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={saved}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <HostelCard hostel={item} />}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
  },
  title: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: "800",
    color: COLORS.dark,
  },
  subtitle: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.muted,
    marginTop: 2,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  authPrompt: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    gap: 12,
  },
  authPromptTitle: {
    fontSize: FONT_SIZE.xl,
    fontWeight: "800",
    color: COLORS.dark,
  },
  authPromptSub: {
    fontSize: FONT_SIZE.md,
    color: COLORS.muted,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 8,
  },
  authBtn: {
    backgroundColor: COLORS.primary,
    width: "100%",
    paddingVertical: 16,
    borderRadius: RADIUS.lg,
    alignItems: "center",
  },
  authBtnText: {
    color: COLORS.white,
    fontSize: FONT_SIZE.md,
    fontWeight: "700",
  },
  authBtnOutline: {
    width: "100%",
    paddingVertical: 16,
    borderRadius: RADIUS.lg,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },
  authBtnOutlineText: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.md,
    fontWeight: "700",
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    gap: 10,
  },
  emptyTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: "700",
    color: COLORS.muted,
  },
  emptySub: {
    fontSize: FONT_SIZE.md,
    color: COLORS.muted,
    textAlign: "center",
    lineHeight: 22,
  },
  browseBtn: {
    marginTop: 8,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: RADIUS.lg,
  },
  browseBtnText: {
    color: COLORS.white,
    fontWeight: "700",
    fontSize: FONT_SIZE.md,
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
})