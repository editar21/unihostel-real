import { Ionicons } from "@expo/vector-icons"
import { useLocalSearchParams, useRouter } from "expo-router"
import React, { useState } from "react"
import {
    ActivityIndicator,
    Alert,
    Linking,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { COLORS, FONT_SIZE, RADIUS } from "../../constants/theme"
import { supabase } from "../../lib/supabase"

// your mobile money details — update these
const PAYMENT_DETAILS = {
  mtn: "0771234567",
  airtel: "0701234567",
  name: "Edgar Baluku",
  amount: 50000,
}

const PLANS = [
  {
    id: "monthly",
    label: "1 Month",
    price: 50000,
    description: "Featured for 30 days",
    popular: false,
  },
  {
    id: "quarterly",
    label: "3 Months",
    price: 120000,
    description: "Featured for 90 days — save UGX 30,000",
    popular: true,
  },
  {
    id: "biannual",
    label: "6 Months",
    price: 200000,
    description: "Featured for 180 days — save UGX 100,000",
    popular: false,
  },
]

export default function UpgradeScreen() {
  const router = useRouter()
  const { hostelId } = useLocalSearchParams()
  const [selectedPlan, setSelectedPlan] = useState("monthly")
  const [loading, setLoading] = useState(false)
  const [paid, setPaid] = useState(false)

  const plan = PLANS.find((p) => p.id === selectedPlan)!

  function handleMTN() {
    Linking.openURL(
      `tel:*165*3*${PAYMENT_DETAILS.mtn}*${plan.price}#`
    )
  }

  function handleAirtel() {
    Linking.openURL(
      `tel:*185*9*${PAYMENT_DETAILS.airtel}*${plan.price}#`
    )
  }

  function handleWhatsApp() {
    const message =
      `Hello! I would like to upgrade my hostel listing to Featured.\n\n` +
      `Plan: ${plan.label}\n` +
      `Amount: UGX ${plan.price.toLocaleString()}\n` +
      `Hostel ID: ${hostelId}\n\n` +
      `I will send payment to ${PAYMENT_DETAILS.mtn} (MTN MoMo)`
    Linking.openURL(
      `whatsapp://send?phone=256${PAYMENT_DETAILS.mtn.replace(
        /^0/,
        ""
      )}&text=${encodeURIComponent(message)}`
    )
  }

  async function handleConfirmPayment() {
    Alert.alert(
      "Confirm Payment",
      `Have you sent UGX ${plan.price.toLocaleString()} to ${PAYMENT_DETAILS.name}?`,
      [
        { text: "Not yet", style: "cancel" },
        {
          text: "Yes I have paid",
          onPress: async () => {
            setLoading(true)
            // notify admin via a featured_requests table
            const { data: { session } } = await supabase.auth.getSession()
            if (!session) return

            await supabase.from("featured_requests").insert({
              hostel_id: hostelId,
              owner_id: session.user.id,
              plan: selectedPlan,
              amount: plan.price,
              status: "pending",
            })

            setLoading(false)
            setPaid(true)
          },
        },
      ]
    )
  }

  if (paid) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.successContainer}>
          <View style={styles.successIcon}>
            <Ionicons name="checkmark" size={48} color={COLORS.white} />
          </View>
          <Text style={styles.successTitle}>
            Payment Submitted! 🎉
          </Text>
          <Text style={styles.successSub}>
            We will review your payment and activate your Featured
            listing within 24 hours. Thank you!
          </Text>
          <TouchableOpacity
            style={styles.doneBtn}
            onPress={() => router.push("/owner/dashboard")}
          >
            <Text style={styles.doneBtnText}>Back to Dashboard</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    )
  }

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
        <Text style={styles.headerTitle}>Upgrade to Featured</Text>
        <View style={{ width: 30 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Benefits */}
        <View style={styles.benefitsCard}>
          <Text style={styles.benefitsTitle}>⭐ Featured Benefits</Text>
          {[
            "Appear at the top of all search results",
            "Gold star badge on your listing",
            "10x more views than regular listings",
            "Priority in area and city filters",
            "Stand out from other hostels",
          ].map((benefit, index) => (
            <View key={index} style={styles.benefitRow}>
              <Ionicons
                name="checkmark-circle"
                size={18}
                color={COLORS.primary}
              />
              <Text style={styles.benefitText}>{benefit}</Text>
            </View>
          ))}
        </View>

        {/* Plans */}
        <Text style={styles.sectionTitle}>Choose a Plan</Text>
        {PLANS.map((p) => (
          <TouchableOpacity
            key={p.id}
            style={[
              styles.planCard,
              selectedPlan === p.id && styles.planCardActive,
            ]}
            onPress={() => setSelectedPlan(p.id)}
            activeOpacity={0.8}
          >
            {p.popular && (
              <View style={styles.popularBadge}>
                <Text style={styles.popularBadgeText}>Most Popular</Text>
              </View>
            )}
            <View style={styles.planTop}>
              <View style={styles.planLeft}>
                <Text
                  style={[
                    styles.planLabel,
                    selectedPlan === p.id && styles.planLabelActive,
                  ]}
                >
                  {p.label}
                </Text>
                <Text
                  style={[
                    styles.planDesc,
                    selectedPlan === p.id && styles.planDescActive,
                  ]}
                >
                  {p.description}
                </Text>
              </View>
              <View style={styles.planRight}>
                <Text
                  style={[
                    styles.planPrice,
                    selectedPlan === p.id && styles.planPriceActive,
                  ]}
                >
                  UGX {p.price.toLocaleString()}
                </Text>
                <View
                  style={[
                    styles.radioBtn,
                    selectedPlan === p.id && styles.radioBtnActive,
                  ]}
                >
                  {selectedPlan === p.id && (
                    <View style={styles.radioBtnInner} />
                  )}
                </View>
              </View>
            </View>
          </TouchableOpacity>
        ))}

        {/* Payment instructions */}
        <Text style={styles.sectionTitle}>How to Pay</Text>
        <View style={styles.stepsCard}>
          <View style={styles.step}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>1</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Choose your plan above</Text>
              <Text style={styles.stepDesc}>
                Select the plan that works best for you
              </Text>
            </View>
          </View>
          <View style={styles.step}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>2</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Send payment</Text>
              <Text style={styles.stepDesc}>
                Send UGX {plan.price.toLocaleString()} via MTN MoMo or
                Airtel Money to {PAYMENT_DETAILS.name}
              </Text>
            </View>
          </View>
          <View style={styles.step}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>3</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Confirm payment</Text>
              <Text style={styles.stepDesc}>
                Tap confirm below and we activate your listing within
                24 hours
              </Text>
            </View>
          </View>
        </View>

        {/* Payment buttons */}
        <Text style={styles.sectionTitle}>
          Send UGX {plan.price.toLocaleString()} to
        </Text>
        <View style={styles.paymentButtons}>
          <TouchableOpacity
            style={styles.mtnBtn}
            onPress={handleMTN}
            activeOpacity={0.8}
          >
            <Text style={styles.mtnBtnText}>📱 MTN MoMo</Text>
            <Text style={styles.mtnBtnNumber}>
              {PAYMENT_DETAILS.mtn}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.airtelBtn}
            onPress={handleAirtel}
            activeOpacity={0.8}
          >
            <Text style={styles.airtelBtnText}>📱 Airtel Money</Text>
            <Text style={styles.airtelBtnNumber}>
              {PAYMENT_DETAILS.airtel}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.whatsappBtn}
          onPress={handleWhatsApp}
          activeOpacity={0.8}
        >
          <Ionicons name="logo-whatsapp" size={20} color={COLORS.white} />
          <Text style={styles.whatsappBtnText}>
            Contact us on WhatsApp
          </Text>
        </TouchableOpacity>

        {/* Confirm payment */}
        <TouchableOpacity
          style={[styles.confirmBtn, loading && styles.confirmBtnDisabled]}
          onPress={handleConfirmPayment}
          disabled={loading}
          activeOpacity={0.9}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <>
              <Ionicons
                name="checkmark-circle-outline"
                size={20}
                color={COLORS.white}
              />
              <Text style={styles.confirmBtnText}>
                I Have Paid — Activate Featured
              </Text>
            </>
          )}
        </TouchableOpacity>

        <Text style={styles.disclaimer}>
          Featured listings are activated within 24 hours after payment
          verification. Contact us on WhatsApp if you have any issues.
        </Text>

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
  successContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    gap: 16,
  },
  successIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  successTitle: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: "800",
    color: COLORS.dark,
    textAlign: "center",
  },
  successSub: {
    fontSize: FONT_SIZE.md,
    color: COLORS.muted,
    textAlign: "center",
    lineHeight: 22,
  },
  doneBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: RADIUS.lg,
    marginTop: 8,
  },
  doneBtnText: {
    color: COLORS.white,
    fontWeight: "700",
    fontSize: FONT_SIZE.md,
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
  benefitsCard: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.primary,
    gap: 10,
    marginBottom: 24,
  },
  benefitsTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: "700",
    color: COLORS.dark,
    marginBottom: 4,
  },
  benefitRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  benefitText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.dark,
    flex: 1,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: "700",
    color: COLORS.dark,
    marginBottom: 12,
  },
  planCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 16,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    marginBottom: 10,
    position: "relative",
    overflow: "hidden",
  },
  planCardActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  popularBadge: {
    position: "absolute",
    top: 0,
    right: 0,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderBottomLeftRadius: RADIUS.md,
  },
  popularBadgeText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: "700",
    color: COLORS.white,
  },
  planTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  planLeft: {
    flex: 1,
    gap: 4,
  },
  planLabel: {
    fontSize: FONT_SIZE.md,
    fontWeight: "700",
    color: COLORS.dark,
  },
  planLabelActive: {
    color: COLORS.primary,
  },
  planDesc: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.muted,
  },
  planDescActive: {
    color: COLORS.primary,
  },
  planRight: {
    alignItems: "flex-end",
    gap: 8,
  },
  planPrice: {
    fontSize: FONT_SIZE.md,
    fontWeight: "800",
    color: COLORS.dark,
  },
  planPriceActive: {
    color: COLORS.primary,
  },
  radioBtn: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.border,
    justifyContent: "center",
    alignItems: "center",
  },
  radioBtnActive: {
    borderColor: COLORS.primary,
  },
  radioBtnInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
  },
  stepsCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 16,
    marginBottom: 24,
  },
  step: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  stepNumberText: {
    color: COLORS.white,
    fontWeight: "700",
    fontSize: FONT_SIZE.sm,
  },
  stepContent: {
    flex: 1,
    gap: 4,
  },
  stepTitle: {
    fontSize: FONT_SIZE.md,
    fontWeight: "700",
    color: COLORS.dark,
  },
  stepDesc: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.muted,
    lineHeight: 20,
  },
  paymentButtons: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
  },
  mtnBtn: {
    flex: 1,
    backgroundColor: "#FCD34D",
    paddingVertical: 14,
    borderRadius: RADIUS.lg,
    alignItems: "center",
    gap: 4,
  },
  mtnBtnText: {
    fontWeight: "700",
    fontSize: FONT_SIZE.sm,
    color: COLORS.dark,
  },
  mtnBtnNumber: {
    fontSize: FONT_SIZE.sm,
    fontWeight: "800",
    color: COLORS.dark,
  },
  airtelBtn: {
    flex: 1,
    backgroundColor: "#EF4444",
    paddingVertical: 14,
    borderRadius: RADIUS.lg,
    alignItems: "center",
    gap: 4,
  },
  airtelBtnText: {
    fontWeight: "700",
    fontSize: FONT_SIZE.sm,
    color: COLORS.white,
  },
  airtelBtnNumber: {
    fontSize: FONT_SIZE.sm,
    fontWeight: "800",
    color: COLORS.white,
  },
  whatsappBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#25D366",
    paddingVertical: 14,
    borderRadius: RADIUS.lg,
    gap: 8,
    marginBottom: 16,
  },
  whatsappBtnText: {
    color: COLORS.white,
    fontWeight: "700",
    fontSize: FONT_SIZE.md,
  },
  confirmBtn: {
    backgroundColor: COLORS.dark,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: RADIUS.lg,
    gap: 8,
    marginBottom: 12,
  },
  confirmBtnDisabled: {
    opacity: 0.7,
  },
  confirmBtnText: {
    color: COLORS.white,
    fontWeight: "700",
    fontSize: FONT_SIZE.md,
  },
  disclaimer: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.muted,
    textAlign: "center",
    lineHeight: 18,
  },
})