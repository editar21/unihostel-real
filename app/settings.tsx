import { Ionicons } from "@expo/vector-icons"
import { useRouter } from "expo-router"
import React from "react"
import {
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { FONT_SIZE, RADIUS } from "../constants/theme"
import { useTheme } from "../lib/theme"

export default function SettingsScreen() {
  const router = useRouter()
  const { isDark, toggleTheme, colors } = useTheme()

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.header,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Settings
        </Text>
        <View style={{ width: 30 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Appearance */}
        <Text style={[styles.sectionLabel, { color: colors.subtext }]}>
          APPEARANCE
        </Text>
        <View
          style={[
            styles.menuSection,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={styles.menuItem}>
            <View style={styles.menuItemLeft}>
              <View
                style={[
                  styles.menuIcon,
                  { backgroundColor: colors.primaryLight },
                ]}
              >
                <Ionicons
                  name={isDark ? "moon" : "sunny-outline"}
                  size={18}
                  color={colors.primary}
                />
              </View>
              <View>
                <Text
                  style={[styles.menuItemText, { color: colors.text }]}
                >
                  Dark Mode
                </Text>
                <Text
                  style={[styles.menuItemSub, { color: colors.subtext }]}
                >
                  {isDark ? "Currently on" : "Currently off"}
                </Text>
              </View>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{
                false: colors.border,
                true: colors.primary,
              }}
              thumbColor={colors.white}
            />
          </View>
        </View>

        {/* About */}
        <Text style={[styles.sectionLabel, { color: colors.subtext }]}>
          ABOUT
        </Text>
        <View
          style={[
            styles.menuSection,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
          ]}
        >
          {[
            {
              icon: "information-circle-outline",
              label: "App Version",
              value: "1.0.0",
              onPress: () => {},
            },
            {
              icon: "shield-checkmark-outline",
              label: "Privacy Policy",
              value: "",
              onPress: () => router.push("/privacy"),
            },
            {
              icon: "document-text-outline",
              label: "Terms of Service",
              value: "",
              onPress: () => router.push("/terms"),
            },
          ].map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.menuItem,
                {
                  borderBottomWidth: index < 2 ? 1 : 0,
                  borderBottomColor: colors.border,
                },
              ]}
              onPress={item.onPress}
              activeOpacity={0.7}
            >
              <View style={styles.menuItemLeft}>
                <View
                  style={[
                    styles.menuIcon,
                    { backgroundColor: colors.primaryLight },
                  ]}
                >
                  <Ionicons
                    name={item.icon as any}
                    size={18}
                    color={colors.primary}
                  />
                </View>
                <Text
                  style={[styles.menuItemText, { color: colors.text }]}
                >
                  {item.label}
                </Text>
              </View>
              <View style={styles.menuItemRight}>
                {item.value ? (
                  <Text
                    style={[
                      styles.menuItemValue,
                      { color: colors.subtext },
                    ]}
                  >
                    {item.value}
                  </Text>
                ) : (
                  <Ionicons
                    name="chevron-forward"
                    size={16}
                    color={colors.subtext}
                  />
                )}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* App info */}
        <View style={styles.appInfo}>
          <View
            style={[
              styles.appLogoBox,
              { backgroundColor: colors.primary },
            ]}
          >
            <Ionicons name="home" size={28} color="#FFFFFF" />
          </View>
          <Text style={[styles.appName, { color: colors.text }]}>
            UniHostel
          </Text>
          <Text style={[styles.appTagline, { color: colors.subtext }]}>
            Find your student home in Uganda
          </Text>
          <Text style={[styles.appVersion, { color: colors.subtext }]}>
            Version 1.0.0
          </Text>
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backBtn: {
    padding: 4,
  },
  headerTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: "700",
  },
  sectionLabel: {
    fontSize: FONT_SIZE.xs,
    fontWeight: "700",
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 8,
    letterSpacing: 1,
  },
  menuSection: {
    marginHorizontal: 16,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    overflow: "hidden",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
  },
  menuItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  menuItemRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    justifyContent: "center",
    alignItems: "center",
  },
  menuItemText: {
    fontSize: FONT_SIZE.md,
    fontWeight: "500",
  },
  menuItemSub: {
    fontSize: FONT_SIZE.xs,
    marginTop: 2,
  },
  menuItemValue: {
    fontSize: FONT_SIZE.sm,
  },
  appInfo: {
    alignItems: "center",
    paddingTop: 32,
    gap: 8,
  },
  appLogoBox: {
    width: 64,
    height: 64,
    borderRadius: RADIUS.xl,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 4,
  },
  appName: {
    fontSize: FONT_SIZE.xl,
    fontWeight: "800",
  },
  appTagline: {
    fontSize: FONT_SIZE.sm,
  },
  appVersion: {
    fontSize: FONT_SIZE.xs,
  },
})