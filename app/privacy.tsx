import { Ionicons } from "@expo/vector-icons"
import { useRouter } from "expo-router"
import React from "react"
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { COLORS, FONT_SIZE, RADIUS } from "../constants/theme"

const SECTIONS = [
  {
    title: "Information We Collect",
    content:
      "We collect information you provide when creating an account including your name, email address and phone number. We also collect information about how you use the app such as hostels you view, save and inquire about.",
  },
  {
    title: "How We Use Your Information",
    content:
      "We use your information to provide and improve our services, connect students with hostel owners, send you relevant notifications about your inquiries and bookings, and ensure the safety and security of our platform.",
  },
  {
    title: "Information Sharing",
    content:
      "We do not sell your personal information to third parties. When you contact a hostel owner, your name is shared with them so they can respond to your inquiry. Hostel owners' contact details are shared with students who express interest in their listings.",
  },
  {
    title: "Data Security",
    content:
      "We take reasonable measures to protect your personal information from unauthorized access, use or disclosure. Your data is stored securely on Supabase servers with industry standard encryption.",
  },
  {
    title: "Your Rights",
    content:
      "You have the right to access, update or delete your personal information at any time. You can do this through your profile settings or by contacting us directly at support@unihostel.ug.",
  },
  {
    title: "Cookies and Tracking",
    content:
      "We use minimal tracking to improve app performance and user experience. We do not use advertising cookies or share tracking data with advertising networks.",
  },
  {
    title: "Children's Privacy",
    content:
      "UniHostel is intended for university students who are 18 years of age or older. We do not knowingly collect information from anyone under 18.",
  },
  {
    title: "Changes to This Policy",
    content:
      "We may update this privacy policy from time to time. We will notify you of any changes by posting the new policy in the app. Your continued use of the app after changes constitutes acceptance of the new policy.",
  },
  {
    title: "Contact Us",
    content:
      "If you have any questions about this privacy policy please contact us at support@unihostel.ug or WhatsApp us on +256 77 123 4567.",
  },
]

export default function PrivacyScreen() {
  const router = useRouter()

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={22} color={COLORS.dark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Privacy Policy</Text>
        <View style={{ width: 30 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.lastUpdated}>Last updated: May 2026</Text>
        <Text style={styles.intro}>
          At UniHostel, we are committed to protecting your privacy. This
          policy explains how we collect, use and protect your personal
          information when you use our app.
        </Text>

        {SECTIONS.map((section, index) => (
          <View key={index} style={styles.section}>
            <Text style={styles.sectionTitle}>
              {index + 1}. {section.title}
            </Text>
            <Text style={styles.sectionContent}>{section.content}</Text>
          </View>
        ))}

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
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: {
    padding: 4,
  },
  headerTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: "700",
    color: COLORS.dark,
  },
  scroll: {
    padding: 20,
  },
  lastUpdated: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.muted,
    marginBottom: 12,
  },
  intro: {
    fontSize: FONT_SIZE.md,
    color: COLORS.muted,
    lineHeight: 24,
    marginBottom: 24,
    padding: 16,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.lg,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  section: {
    marginBottom: 20,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.md,
    fontWeight: "700",
    color: COLORS.dark,
  },
  sectionContent: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.muted,
    lineHeight: 22,
  },
})