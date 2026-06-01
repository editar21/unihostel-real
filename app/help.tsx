import { Ionicons } from "@expo/vector-icons"
import { useRouter } from "expo-router"
import React from "react"
import {
    Linking,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { COLORS, FONT_SIZE, RADIUS } from "../constants/theme"

const FAQS = [
  {
    question: "How do I find a hostel near my university?",
    answer:
      "Use the area filter tabs on the home screen to browse hostels by location. Tap any area like Makerere or Wandegeya to see hostels in that zone.",
  },
  {
    question: "How do I contact a hostel owner?",
    answer:
      "Tap on any hostel card to open the detail page, then tap the green 'Chat with Owner' button at the bottom. You need an account to chat.",
  },
  {
    question: "How do I list my hostel?",
    answer:
      "Create an account and select 'Hostel Owner' as your role. Then go to your Profile tab and tap 'Owner Dashboard' to add your listing.",
  },
  {
    question: "How long does listing approval take?",
    answer:
      "Our team reviews all listings within 24 hours to make sure they meet our quality standards.",
  },
  {
    question: "Is UniHostel free to use?",
    answer:
      "Yes! Browsing and basic listings are completely free. We offer premium featured placements for owners who want more visibility.",
  },
  {
    question: "How do I report a suspicious listing?",
    answer:
      "Tap the hostel detail page and use the report button. Our team will investigate within 24 hours.",
  },
]

export default function HelpScreen() {
  const router = useRouter()

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={22} color={COLORS.dark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Help & Support</Text>
        <View style={{ width: 30 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Contact card */}
        <View style={styles.contactCard}>
          <Ionicons name="headset-outline" size={32} color={COLORS.primary} />
          <Text style={styles.contactTitle}>We're here to help</Text>
          <Text style={styles.contactSub}>
            Reach us directly and we'll get back to you quickly
          </Text>
          <TouchableOpacity
            style={styles.contactBtn}
            onPress={() => Linking.openURL("mailto:support@unihostel.ug")}
          >
            <Ionicons name="mail-outline" size={18} color={COLORS.white} />
            <Text style={styles.contactBtnText}>Email Support</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.contactBtnOutline}
            onPress={() => Linking.openURL("tel:+256700000000")}
          >
            <Ionicons name="call-outline" size={18} color={COLORS.primary} />
            <Text style={styles.contactBtnOutlineText}>Call Us</Text>
          </TouchableOpacity>
        </View>

        {/* FAQs */}
        <Text style={styles.faqTitle}>Frequently Asked Questions</Text>
        {FAQS.map((faq, index) => (
          <View key={index} style={styles.faqCard}>
            <Text style={styles.faqQuestion}>{faq.question}</Text>
            <Text style={styles.faqAnswer}>{faq.answer}</Text>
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
    padding: 16,
  },
  contactCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 24,
    alignItems: "center",
    gap: 8,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  contactTitle: {
    fontSize: FONT_SIZE.xl,
    fontWeight: "800",
    color: COLORS.dark,
  },
  contactSub: {
    fontSize: FONT_SIZE.md,
    color: COLORS.muted,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 8,
  },
  contactBtn: {
    backgroundColor: COLORS.primary,
    width: "100%",
    paddingVertical: 14,
    borderRadius: RADIUS.lg,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  contactBtnText: {
    color: COLORS.white,
    fontWeight: "700",
    fontSize: FONT_SIZE.md,
  },
  contactBtnOutline: {
    width: "100%",
    paddingVertical: 14,
    borderRadius: RADIUS.lg,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },
  contactBtnOutlineText: {
    color: COLORS.primary,
    fontWeight: "700",
    fontSize: FONT_SIZE.md,
  },
  faqTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: "700",
    color: COLORS.dark,
    marginBottom: 12,
  },
  faqCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  faqQuestion: {
    fontSize: FONT_SIZE.md,
    fontWeight: "700",
    color: COLORS.dark,
  },
  faqAnswer: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.muted,
    lineHeight: 22,
  },
})