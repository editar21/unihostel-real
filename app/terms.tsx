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
    title: "Acceptance of Terms",
    content:
      "By downloading or using UniHostel you agree to be bound by these terms of service. If you do not agree to these terms please do not use the app.",
  },
  {
    title: "User Accounts",
    content:
      "You must create an account to access certain features. You are responsible for maintaining the security of your account and for all activities that occur under it. You must provide accurate and complete information when creating your account.",
  },
  {
    title: "Hostel Listings",
    content:
      "Hostel owners are responsible for the accuracy of their listings. UniHostel reviews all listings before they go live but does not guarantee the accuracy of any listing. We reserve the right to remove any listing that violates our guidelines.",
  },
  {
    title: "Bookings and Payments",
    content:
      "UniHostel facilitates connections between students and hostel owners but does not process payments directly. All payment transactions are between the student and the hostel owner. UniHostel is not responsible for any disputes arising from these transactions.",
  },
  {
    title: "User Conduct",
    content:
      "You agree not to use UniHostel to post false or misleading information, harass other users, attempt to gain unauthorized access to other accounts, or engage in any activity that violates applicable laws.",
  },
  {
    title: "Featured Listings",
    content:
      "Featured listing fees are non-refundable once the listing has been activated. UniHostel reserves the right to remove featured status from any listing that violates our guidelines without refund.",
  },
  {
    title: "Intellectual Property",
    content:
      "All content on UniHostel including logos, designs and software is the property of UniHostel. You may not copy, modify or distribute any content without our written permission.",
  },
  {
    title: "Limitation of Liability",
    content:
      "UniHostel is not liable for any damages arising from your use of the app, including but not limited to disputes with hostel owners or other users, loss of data, or unauthorized access to your account.",
  },
  {
    title: "Termination",
    content:
      "We reserve the right to suspend or terminate your account at any time for violations of these terms. You may also delete your account at any time through your profile settings.",
  },
  {
    title: "Changes to Terms",
    content:
      "We may update these terms from time to time. We will notify you of significant changes. Your continued use of the app after changes constitutes acceptance of the new terms.",
  },
  {
    title: "Governing Law",
    content:
      "These terms are governed by the laws of Uganda. Any disputes will be resolved in the courts of Kampala, Uganda.",
  },
  {
    title: "Contact",
    content:
      "For questions about these terms contact us at support@unihostel.ug or WhatsApp us on +256 77 123 4567.",
  },
]

export default function TermsScreen() {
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
        <Text style={styles.headerTitle}>Terms of Service</Text>
        <View style={{ width: 30 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.lastUpdated}>Last updated: May 2026</Text>
        <Text style={styles.intro}>
          These terms of service govern your use of the UniHostel mobile
          application. Please read them carefully before using the app.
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