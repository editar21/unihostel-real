import { Ionicons } from "@expo/vector-icons"
import React from "react"
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native"
import { COLORS, FONT_SIZE, RADIUS } from "../constants/theme"
import { RoomType } from "../types/database"

interface Props {
  hostelId: string
  ownerId: string
  roomTypes: RoomType[]
  loading: boolean
  onBook: (roomType: RoomType) => void
}

export default function RoomTypesSection({
  hostelId,
  ownerId,
  roomTypes,
  loading,
  onBook,
}: Props) {
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color={COLORS.primary} />
      </View>
    )
  }

  if (roomTypes.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>
          No room types listed yet. Contact the owner for pricing.
        </Text>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      {roomTypes.map((room) => (
        <View
          key={room.id}
          style={[
            styles.roomCard,
            !room.is_available && styles.roomCardUnavailable,
          ]}
        >
          <View style={styles.roomTop}>
            <View style={styles.roomLeft}>
              <Text style={styles.roomName}>{room.name}</Text>
              {room.description && (
                <Text style={styles.roomDesc}>{room.description}</Text>
              )}
            </View>
            <View style={styles.roomRight}>
              <Text style={styles.roomPrice}>
                UGX {room.price.toLocaleString()}
              </Text>
            </View>
          </View>

          {/* Booking fee */}
          {room.booking_fee > 0 && (
            <View style={styles.bookingFeeRow}>
              <Ionicons
                name="information-circle-outline"
                size={14}
                color={COLORS.muted}
              />
              <Text style={styles.bookingFeeText}>
                Booking fee: UGX {room.booking_fee.toLocaleString()}
              </Text>
            </View>
          )}

          {/* Availability + Book button */}
          <View style={styles.roomBottom}>
            <View
              style={[
                styles.availabilityBadge,
                room.is_available
                  ? styles.availableGreen
                  : styles.unavailableRed,
              ]}
            >
              <Text
                style={[
                  styles.availabilityText,
                  room.is_available
                    ? styles.availableTextGreen
                    : styles.availableTextRed,
                ]}
              >
                {room.is_available ? "Available" : "Not Available"}
              </Text>
            </View>

            {room.is_available && (
              <TouchableOpacity
                style={styles.bookBtn}
                onPress={() => onBook(room)}
                activeOpacity={0.8}
              >
                <Text style={styles.bookBtnText}>Book Room</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  loadingContainer: {
    padding: 24,
    alignItems: "center",
  },
  empty: {
    padding: 16,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
  },
  emptyText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.muted,
    textAlign: "center",
    lineHeight: 20,
  },
  roomCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  roomCardUnavailable: {
    opacity: 0.6,
  },
  roomTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },
  roomLeft: {
    flex: 1,
    gap: 4,
  },
  roomName: {
    fontSize: FONT_SIZE.md,
    fontWeight: "700",
    color: COLORS.dark,
  },
  roomDesc: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.muted,
    lineHeight: 18,
  },
  roomRight: {
    alignItems: "flex-end",
  },
  roomPrice: {
    fontSize: FONT_SIZE.md,
    fontWeight: "800",
    color: COLORS.primary,
  },
  bookingFeeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#FFF9C4",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.md,
  },
  bookingFeeText: {
    fontSize: FONT_SIZE.xs,
    color: "#B7791F",
    fontWeight: "600",
  },
  roomBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  availabilityBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.xl,
  },
  availableGreen: {
    backgroundColor: "#DCFCE7",
  },
  unavailableRed: {
    backgroundColor: "#FEE2E2",
  },
  availabilityText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: "700",
  },
  availableTextGreen: {
    color: "#16A34A",
  },
  availableTextRed: {
    color: COLORS.danger,
  },
  bookBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: RADIUS.lg,
  },
  bookBtnText: {
    color: COLORS.white,
    fontWeight: "700",
    fontSize: FONT_SIZE.sm,
  },
})