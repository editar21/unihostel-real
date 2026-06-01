import { Ionicons } from "@expo/vector-icons"
import { useRouter } from "expo-router"
import React, { useEffect, useState } from "react"
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { COLORS, FONT_SIZE, RADIUS } from "../../constants/theme"
import { supabase } from "../../lib/supabase"
import { User } from "../../types/database"

const ADMIN_ID = "6523ed81-f774-4a01-ae5c-9de3d7cbe44c"

export default function ProfileScreen() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        fetchProfile(session.user.id)
      } else {
        setLoading(false)
      }
    })

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (session?.user) {
          fetchProfile(session.user.id)
        } else {
          setUser(null)
          setLoading(false)
        }
      }
    )

    return () => listener.subscription.unsubscribe()
  }, [])

  async function fetchProfile(userId: string) {
    const { data } = await supabase
      .from("users")
      .select("*")
      .eq("id", userId)
      .single()

    setUser(data)
    setIsAdmin(userId === ADMIN_ID)
    setLoading(false)
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    setUser(null)
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.guestContainer}>
          <Text style={{ color: COLORS.muted }}>Loading...</Text>
        </View>
      </SafeAreaView>
    )
  }

  // NOT logged in
  if (!user) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.guestContainer}>

          {/* Logo */}
          <View style={styles.logoBox}>
            <Ionicons name="home" size={40} color={COLORS.white} />
          </View>
          <Text style={styles.guestTitle}>Join UniHostel</Text>
          <Text style={styles.guestSubtitle}>
            Create an account to save hostels, chat with owners and list
            your property
          </Text>

          <TouchableOpacity
            style={styles.loginBtn}
            onPress={() => router.push("/(auth)/login")}
            activeOpacity={0.9}
          >
            <Text style={styles.loginBtnText}>Sign In</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.registerBtn}
            onPress={() => router.push("/(auth)/register")}
            activeOpacity={0.9}
          >
            <Text style={styles.registerBtnText}>Create Account</Text>
          </TouchableOpacity>

          <View style={styles.featuresList}>
            {[
              { icon: "bookmark-outline", text: "Save your favourite hostels" },
              { icon: "chatbubble-outline", text: "Chat directly with owners" },
              { icon: "home-outline", text: "List your hostel for free" },
              { icon: "shield-checkmark-outline", text: "Verified listings only" },
            ].map((item, index) => (
              <View key={index} style={styles.featureItem}>
                <View style={styles.featureIcon}>
                  <Ionicons
                    name={item.icon as any}
                    size={18}
                    color={COLORS.primary}
                  />
                </View>
                <Text style={styles.featureText}>{item.text}</Text>
              </View>
            ))}
          </View>
        </View>
      </SafeAreaView>
    )
  }

  // LOGGED IN
  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Profile header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarLarge}>
            <Ionicons name="person" size={40} color={COLORS.white} />
          </View>
          <Text style={styles.profileName}>{user?.full_name}</Text>
          <Text style={styles.profileEmail}>{user?.email}</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleBadgeText}>
              {user?.role === "owner"
                ? "🏠 Hostel Owner"
                : isAdmin
                ? "🛡️ Admin"
                : "🎓 Student"}
            </Text>
          </View>
        </View>

        {/* Owner dashboard shortcut */}
        {user?.role === "owner" && (
          <TouchableOpacity
            style={styles.dashboardCard}
            onPress={() => router.push("/owner/dashboard")}
            activeOpacity={0.9}
          >
            <View style={styles.dashboardCardLeft}>
              <Ionicons name="grid-outline" size={24} color={COLORS.primary} />
              <View>
                <Text style={styles.dashboardCardTitle}>
                  Owner Dashboard
                </Text>
                <Text style={styles.dashboardCardSub}>
                  Manage your listings
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.muted} />
          </TouchableOpacity>
        )}

        {/* Admin panel shortcut */}
        {isAdmin && (
          <TouchableOpacity
            style={styles.adminCard}
            onPress={() => router.push("/admin")}
            activeOpacity={0.9}
          >
            <View style={styles.dashboardCardLeft}>
              <Ionicons name="shield-outline" size={24} color="#6366F1" />
              <View>
                <Text style={styles.dashboardCardTitle}>Admin Panel</Text>
                <Text style={styles.dashboardCardSub}>
                  Approve and manage listings
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.muted} />
          </TouchableOpacity>
        )}

        {/* Menu items */}
        <View style={styles.menuSection}>
          {[
            {
              icon: "settings-outline",
              label: "Settings",
              onPress: () => router.push("/settings"),
            },
            {
              icon: "bookmark-outline",
              label: "Saved Hostels",
              onPress: () => router.push("/(tabs)/saved"),
            },
            {
              icon: "chatbubble-outline",
              label: "My Messages",
              onPress: () => router.push("/(tabs)/messages"),
            },
            {
              icon: "person-outline",
              label: "Edit Profile",
              onPress: () => router.push("/edit-profile"),
            },
            {
              icon: "lock-closed-outline",
              label: "Change Password",
              onPress: () => router.push("/change-password"),
            },
            {
              icon: "help-circle-outline",
              label: "Help & Support",
              onPress: () => router.push("/help"),
            },
          ].map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.menuItem}
              onPress={item.onPress}
              activeOpacity={0.7}
            >
              <View style={styles.menuItemLeft}>
                <Ionicons
                  name={item.icon as any}
                  size={20}
                  color={COLORS.primary}
                />
                <Text style={styles.menuItemText}>{item.label}</Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={COLORS.muted}
              />
            </TouchableOpacity>
          ))}
        </View>

        {/* Logout */}
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={handleLogout}
          activeOpacity={0.8}
        >
          <Ionicons name="log-out-outline" size={20} color={COLORS.danger} />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  guestContainer: {
    flex: 1,
    alignItems: "center",
    padding: 32,
    paddingTop: 48,
  },
  logoBox: {
    width: 80,
    height: 80,
    borderRadius: RADIUS.xl,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  guestTitle: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: "800",
    color: COLORS.dark,
    marginBottom: 10,
  },
  guestSubtitle: {
    fontSize: FONT_SIZE.md,
    color: COLORS.muted,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 32,
  },
  loginBtn: {
    backgroundColor: COLORS.primary,
    width: "100%",
    paddingVertical: 16,
    borderRadius: RADIUS.lg,
    alignItems: "center",
    marginBottom: 12,
  },
  loginBtnText: {
    color: COLORS.white,
    fontSize: FONT_SIZE.md,
    fontWeight: "700",
  },
  registerBtn: {
    backgroundColor: COLORS.white,
    width: "100%",
    paddingVertical: 16,
    borderRadius: RADIUS.lg,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    marginBottom: 40,
  },
  registerBtnText: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.md,
    fontWeight: "700",
  },
  featuresList: {
    width: "100%",
    gap: 16,
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  featureIcon: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },
  featureText: {
    fontSize: FONT_SIZE.md,
    color: COLORS.dark,
    fontWeight: "500",
  },
  profileHeader: {
    alignItems: "center",
    padding: 32,
    paddingBottom: 24,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  avatarLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  profileName: {
    fontSize: FONT_SIZE.xl,
    fontWeight: "800",
    color: COLORS.dark,
  },
  profileEmail: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.muted,
    marginTop: 4,
  },
  roleBadge: {
    marginTop: 10,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: RADIUS.xl,
  },
  roleBadgeText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: "700",
    color: COLORS.primary,
  },
  dashboardCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    margin: 16,
    marginBottom: 0,
    backgroundColor: COLORS.primaryLight,
    padding: 16,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  adminCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: 16,
    marginTop: 12,
    backgroundColor: "#EEF2FF",
    padding: 16,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: "#6366F1",
  },
  dashboardCardLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  dashboardCardTitle: {
    fontSize: FONT_SIZE.md,
    fontWeight: "700",
    color: COLORS.dark,
  },
  dashboardCardSub: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.muted,
    marginTop: 2,
  },
  menuSection: {
    backgroundColor: COLORS.white,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
    marginBottom: 16,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  menuItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  menuItemText: {
    fontSize: FONT_SIZE.md,
    color: COLORS.dark,
    fontWeight: "500",
  },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 16,
    padding: 16,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    borderColor: COLORS.danger,
    gap: 8,
  },
  logoutText: {
    fontSize: FONT_SIZE.md,
    fontWeight: "700",
    color: COLORS.danger,
  },
})