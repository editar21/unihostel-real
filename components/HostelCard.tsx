import { Ionicons } from "@expo/vector-icons"
import { useRouter } from "expo-router"
import React, { useState } from "react"
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native"
import { COLORS, FONT_SIZE, RADIUS } from "../constants/theme"
import { supabase } from "../lib/supabase"
import { Hostel } from "../types/database"

interface Props {
  hostel: Hostel
}

export default function HostelCard({ hostel }: Props) {
  const router = useRouter()
  const image = hostel.hostel_images?.[0]?.image_url
  const topAmenities = hostel.amenities?.slice(0, 3) ?? []
  const [bookmarked, setBookmarked] = useState(false)

  async function handleBookmark() {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
      router.push("/(auth)/login")
      return
    }

    const userId = session.user.id

    if (bookmarked) {
      await supabase
        .from("saved_hostels")
        .delete()
        .eq("student_id", userId)
        .eq("hostel_id", hostel.id)
      setBookmarked(false)
    } else {
      await supabase
        .from("saved_hostels")
        .insert({
          student_id: userId,
          hostel_id: hostel.id,
        })
      setBookmarked(true)
    }
  }

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.9}
      onPress={() => router.push(`/hostel/${hostel.id}` as any)}
    >
      {/* Photo */}
      <View style={styles.imageWrapper}>
        {image ? (
          <Image source={{ uri: image }} style={styles.image} />
        ) : (
          <View style={[styles.image, styles.imagePlaceholder]}>
            <Ionicons name="home-outline" size={40} color={COLORS.muted} />
          </View>
        )}

        {/* Featured badge */}
        {hostel.is_featured && (
          <View style={styles.featuredBadge}>
            <Text style={styles.featuredText}>Featured</Text>
          </View>
        )}

        {/* Bookmark button */}
        <TouchableOpacity
          style={styles.bookmarkBtn}
          onPress={handleBookmark}
          activeOpacity={0.8}
        >
          <Ionicons
            name={bookmarked ? "bookmark" : "bookmark-outline"}
            size={18}
            color={bookmarked ? COLORS.primary : COLORS.white}
          />
        </TouchableOpacity>

        {/* Price badge */}
        <View style={styles.priceBadge}>
          <Text style={styles.priceText}>
            From UGX {hostel.price_per_month.toLocaleString()}
          </Text>
        </View>
      </View>

      {/* Details */}
      <View style={styles.details}>
        <Text style={styles.name} numberOfLines={1}>
          {hostel.name}
        </Text>
        <View style={styles.locationRow}>
          <Ionicons
            name="location-outline"
            size={13}
            color={COLORS.primary}
          />
          <Text style={styles.location}>{hostel.area}, Kampala</Text>
        </View>
        {topAmenities.length > 0 && (
          <View style={styles.amenitiesRow}>
            {topAmenities.map((a) => (
              <View key={a.id} style={styles.amenityPill}>
                <Text style={styles.amenityText}>{a.label}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    marginBottom: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  imageWrapper: {
    position: "relative",
  },
  image: {
    width: "100%",
    height: 200,
    resizeMode: "cover",
  },
  imagePlaceholder: {
    backgroundColor: COLORS.border,
    justifyContent: "center",
    alignItems: "center",
  },
  featuredBadge: {
    position: "absolute",
    top: 12,
    left: 12,
    backgroundColor: "#F59E0B",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.xl,
  },
  featuredText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: "700",
    color: COLORS.white,
    letterSpacing: 0.5,
  },
  bookmarkBtn: {
    position: "absolute",
    top: 12,
    right: 12,
    backgroundColor: "rgba(0,0,0,0.35)",
    borderRadius: 20,
    padding: 7,
  },
  priceBadge: {
    position: "absolute",
    bottom: 12,
    right: 12,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.xl,
  },
  priceText: {
    color: COLORS.white,
    fontWeight: "700",
    fontSize: FONT_SIZE.xs,
  },
  details: {
    padding: 14,
    gap: 6,
  },
  name: {
    fontSize: FONT_SIZE.lg,
    fontWeight: "700",
    color: COLORS.dark,
    letterSpacing: -0.2,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  location: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.muted,
  },
  amenitiesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 2,
  },
  amenityPill: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: RADIUS.xl,
  },
  amenityText: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.primary,
    fontWeight: "600",
  },
})