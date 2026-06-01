import { Ionicons } from "@expo/vector-icons"
import { useLocalSearchParams, useRouter } from "expo-router"
import React, { useEffect, useState } from "react"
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
import { RoomType } from "../../types/database"

export default function BookingScreen() {
  const { roomId } = useLocalSearchParams()
  const router = useRouter()
  const [roomType, setRoomType] = useState<RoomType | null>(null)
  const [hostelName, setHostelName] = useState("")
  const [ownerPhone, setOwnerPhone] = useState("")
  const [ownerName, setOwnerName] = useState("")
  const [loading, setLoading] = useState(true)
  const [booked, setBooked] = useState(false)

  useEffect(() => {
    fetchRoomDetails()
  }, [roomId])

  async function fetchRoomDetails() {
    const { data } = await supabase
      .from("room_types")
      .select(`
        *,
        hostels (
          name,
          owner_id,
          users (
            full_name,
            phone
          )
        )
      `)
      .eq("id", roomId)
      .single()

    if (data) {
      setRoomType(data)
      const hostel = (data as any).hostels
      setHostelName(hostel?.name ?? "")
      setOwnerPhone(hostel?.users?.phone ?? "")
      setOwnerName(hostel?.users?.full_name ?? "Owner")
    }
    setLoading(false)
  }

  function handleCallOwner() {
    if (!ownerPhone) {
      Alert.alert("No phone number", "Owner has not added a phone number yet")
      return
    }
    Linking.openURL(`tel:${ownerPhone}`)
  }

  function handleWhatsApp() {
    if (!ownerPhone) {
      Alert.alert("No phone number", "Owner has not added a phone number yet")
      return
    }
    const message = `Hello! I am interested in booking a ${roomType?.name} at ${hostelName}. Booking fee: UGX ${roomType?.booking_fee.toLocaleString()}`
    Linking.openURL(
      `whatsapp://send?phone=256${ownerPhone.replace(/^0/, "")}&text=${encodeURIComponent(message)}`
    )
  }

  function handleConfirmPayment() {
    Alert.alert(
      "Confirm Payment",
      `Have you sent UGX ${roomType?.booking_fee.toLocaleString()} to ${ownerName}?`,
      [
        { text: "Not yet", style: "cancel" },
        {
          text: "Yes I have paid",
          onPress: () => {
            setBooked(true)
          },
        },
      ]
    )
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </SafeAreaView>
    )
  }

  if (booked) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.successContainer}>
          <View style={styles.successIcon}>
            <Ionicons name="checkmark" size={48} color={COLORS.white} />
          </View>
          <Text style={styles.successTitle}>Booking Confirmed! 🎉</Text>
          <Text style={styles.successSub}>
            Your booking request has been sent to {ownerName}. They will
            confirm once they receive your payment.
          </Text>
          <TouchableOpacity
            style={styles.doneBtn}
            onPress={() => router.push("/(tabs)")}
          >
            <Text style={styles.doneBtnText}>Back to Home</Text>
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
        <Text style={styles.headerTitle}>Book Room</Text>
        <View style={{ width: 30 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Room summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryHostel}>{hostelName}</Text>
          <Text style={styles.summaryRoom}>{roomType?.name}</Text>
          <View style={styles.summaryPriceRow}>
            <Text style={styles.summaryPriceLabel}>Monthly rent</Text>
            <Text style={styles.summaryPrice}>
              UGX {roomType?.price.toLocaleString()}
            </Text>
          </View>
          {(roomType?.booking_fee ?? 0) > 0 && (
            <View style={styles.summaryPriceRow}>
              <Text style={styles.summaryPriceLabel}>Booking fee</Text>
              <Text style={styles.summaryBookingFee}>
                UGX {roomType?.booking_fee.toLocaleString()}
              </Text>
            </View>
          )}
        </View>

        {/* How to pay */}
        <View style={styles.stepsCard}>
          <Text style={styles.stepsTitle}>How to book</Text>

          <View style={styles.step}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>1</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Contact the owner</Text>
              <Text style={styles.stepDesc}>
                Call or WhatsApp {ownerName} to confirm the room is
                available and get their payment details
              </Text>
            </View>
          </View>

          <View style={styles.step}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>2</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Send the booking fee</Text>
              <Text style={styles.stepDesc}>
                Send UGX {roomType?.booking_fee.toLocaleString()} via MTN
                MoMo or Airtel Money to secure your room
              </Text>
            </View>
          </View>

          <View style={styles.step}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>3</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Confirm your payment</Text>
              <Text style={styles.stepDesc}>
                Tap "I have paid" below so the owner knows to confirm
                your booking
              </Text>
            </View>
          </View>
        </View>

        {/* Contact buttons */}
        <Text style={styles.contactLabel}>Contact {ownerName}</Text>
        <View style={styles.contactButtons}>
          <TouchableOpacity
            style={styles.callBtn}
            onPress={handleCallOwner}
            activeOpacity={0.8}
          >
            <Ionicons name="call-outline" size={20} color={COLORS.white} />
            <Text style={styles.callBtnText}>Call Owner</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.whatsappBtn}
            onPress={handleWhatsApp}
            activeOpacity={0.8}
          >
            <Ionicons name="logo-whatsapp" size={20} color={COLORS.white} />
            <Text style={styles.whatsappBtnText}>WhatsApp</Text>
          </TouchableOpacity>
        </View>

        {/* Paid button */}
        <TouchableOpacity
          style={styles.paidBtn}
          onPress={handleConfirmPayment}
          activeOpacity={0.9}
        >
          <Ionicons
            name="checkmark-circle-outline"
            size={20}
            color={COLORS.white}
          />
          <Text style={styles.paidBtnText}>I Have Paid the Booking Fee</Text>
        </TouchableOpacity>

        <Text style={styles.disclaimer}>
          UniHostel does not process payments. All transactions are directly
          between you and the hostel owner. Always verify payment details
          before sending money.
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
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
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
  summaryCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
    marginBottom: 16,
  },
  summaryHostel: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.muted,
    fontWeight: "600",
  },
  summaryRoom: {
    fontSize: FONT_SIZE.xl,
    fontWeight: "800",
    color: COLORS.dark,
  },
  summaryPriceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  summaryPriceLabel: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.muted,
  },
  summaryPrice: {
    fontSize: FONT_SIZE.md,
    fontWeight: "700",
    color: COLORS.dark,
  },
  summaryBookingFee: {
    fontSize: FONT_SIZE.md,
    fontWeight: "700",
    color: "#F59E0B",
  },
  stepsCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 16,
    marginBottom: 16,
  },
  stepsTitle: {
    fontSize: FONT_SIZE.md,
    fontWeight: "700",
    color: COLORS.dark,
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
  contactLabel: {
    fontSize: FONT_SIZE.sm,
    fontWeight: "600",
    color: COLORS.dark,
    marginBottom: 8,
  },
  contactButtons: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  callBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: RADIUS.lg,
    gap: 8,
  },
  callBtnText: {
    color: COLORS.white,
    fontWeight: "700",
    fontSize: FONT_SIZE.md,
  },
  whatsappBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#25D366",
    paddingVertical: 14,
    borderRadius: RADIUS.lg,
    gap: 8,
  },
  whatsappBtnText: {
    color: COLORS.white,
    fontWeight: "700",
    fontSize: FONT_SIZE.md,
  },
  paidBtn: {
    backgroundColor: COLORS.dark,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: RADIUS.lg,
    gap: 8,
    marginBottom: 12,
  },
  paidBtnText: {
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