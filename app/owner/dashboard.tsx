import { Ionicons } from "@expo/vector-icons"
import { useRouter } from "expo-router"
import React, { useEffect, useState } from "react"
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { COLORS, FONT_SIZE, RADIUS } from "../../constants/theme"
import { supabase } from "../../lib/supabase"
import { Hostel } from "../../types/database"

export default function OwnerDashboard() {
  const router = useRouter()
  const [hostels, setHostels] = useState<Hostel[]>([])
  const [loading, setLoading] = useState(true)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setCurrentUserId(session.user.id)
      } else {
        setLoading(false)
      }
    })
  }, [])

  useEffect(() => {
    if (!currentUserId) return
    fetchHostels()
  }, [currentUserId])

  async function fetchHostels() {
    setLoading(true)
    const { data } = await supabase
      .from("hostels")
      .select(`*, hostel_images(*)`)
      .eq("owner_id", currentUserId)
      .order("created_at", { ascending: false })

    setHostels(data ?? [])
    setLoading(false)
  }

  async function handleDelete(hostelId: string) {
    Alert.alert(
      "Delete Hostel",
      "Are you sure you want to delete this listing? This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            const { error } = await supabase
              .from("hostels")
              .delete()
              .eq("id", hostelId)

            if (error) {
              Alert.alert("Error", error.message)
              return
            }

            setHostels((prev) => prev.filter((h) => h.id !== hostelId))
          },
        },
      ]
    )
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>My Dashboard</Text>
            <Text style={styles.subtitle}>Manage your listings</Text>
          </View>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => router.push("/owner/create-listing")}
            activeOpacity={0.9}
          >
            <Ionicons name="add" size={22} color={COLORS.white} />
            <Text style={styles.addBtnText}>Add Hostel</Text>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Ionicons
              name="home-outline"
              size={24}
              color={COLORS.primary}
            />
            <Text style={styles.statNumber}>{hostels.length}</Text>
            <Text style={styles.statLabel}>Listings</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons
              name="checkmark-circle-outline"
              size={24}
              color="#22C55E"
            />
            <Text style={styles.statNumber}>
              {hostels.filter((h) => h.is_approved).length}
            </Text>
            <Text style={styles.statLabel}>Approved</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="time-outline" size={24} color="#F59E0B" />
            <Text style={styles.statNumber}>
              {hostels.filter((h) => !h.is_approved).length}
            </Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>
        </View>

        {/* Listings */}
        <Text style={styles.sectionTitle}>My Listings</Text>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>
        ) : hostels.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons
              name="home-outline"
              size={48}
              color={COLORS.border}
            />
            <Text style={styles.emptyText}>No listings yet</Text>
            <Text style={styles.emptySubText}>
              Tap "Add Hostel" to create your first listing
            </Text>
            <TouchableOpacity
              style={styles.emptyBtn}
              onPress={() => router.push("/owner/create-listing")}
            >
              <Text style={styles.emptyBtnText}>Add your first hostel</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.listingsList}>
            {hostels.map((hostel) => (
              <View key={hostel.id} style={styles.listingCard}>

                {/* Image */}
                <View style={styles.listingImageWrapper}>
                  {hostel.hostel_images?.[0]?.image_url ? (
                    <Image
                      source={{
                        uri: hostel.hostel_images[0].image_url,
                      }}
                      style={styles.listingImage}
                    />
                  ) : (
                    <View
                      style={[
                        styles.listingImage,
                        styles.listingImagePlaceholder,
                      ]}
                    >
                      <Ionicons
                        name="home-outline"
                        size={28}
                        color={COLORS.muted}
                      />
                    </View>
                  )}
                </View>

                {/* Details */}
                <View style={styles.listingDetails}>
                  <Text style={styles.listingName} numberOfLines={2}>
                    {hostel.name}
                  </Text>
                  <View style={styles.locationRow}>
                    <Ionicons
                      name="location-outline"
                      size={12}
                      color={COLORS.primary}
                    />
                    <Text style={styles.listingArea}>
                      {hostel.area}, Kampala
                    </Text>
                  </View>
                  <Text style={styles.listingPrice}>
                    UGX {hostel.price_per_month.toLocaleString()}/mo
                  </Text>
                  <View style={styles.badgesRow}>
                    <View
                      style={[
                        styles.statusBadge,
                        hostel.is_approved
                          ? styles.badgeApproved
                          : styles.badgePending,
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusBadgeText,
                          hostel.is_approved
                            ? styles.badgeApprovedText
                            : styles.badgePendingText,
                        ]}
                      >
                        {hostel.is_approved ? "✓ Approved" : "⏳ Pending"}
                      </Text>
                    </View>
                    {hostel.is_featured && (
                      <View style={styles.featuredBadge}>
                        <Text style={styles.featuredBadgeText}>
                          ⭐ Featured
                        </Text>
                      </View>
                    )}
                  </View>
                </View>

                {/* Actions */}
                <View style={styles.listingActions}>
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() =>
                      router.push(`/hostel/${hostel.id}` as any)
                    }
                  >
                    <Ionicons
                      name="eye-outline"
                      size={18}
                      color={COLORS.primary}
                    />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() =>
                      router.push(
                        `/owner/edit-listing?id=${hostel.id}` as any
                      )
                    }
                  >
                    <Ionicons
                      name="create-outline"
                      size={18}
                      color={COLORS.muted}
                    />
                  </TouchableOpacity>
                  {!hostel.is_featured && (
                    <TouchableOpacity
                      style={styles.actionBtn}
                      onPress={() =>
                        router.push(
                          `/owner/upgrade?hostelId=${hostel.id}` as any
                        )
                      }
                    >
                      <Ionicons
                        name="star-outline"
                        size={18}
                        color="#F59E0B"
                      />
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => handleDelete(hostel.id)}
                  >
                    <Ionicons
                      name="trash-outline"
                      size={18}
                      color={COLORS.danger}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Tips */}
        <View style={styles.tipsCard}>
          <Ionicons name="bulb-outline" size={20} color="#F59E0B" />
          <Text style={styles.tipsTitle}>Get more inquiries</Text>
          <Text style={styles.tipText}>
            • Add at least 3 photos of your hostel{"\n"}
            • Keep your price updated{"\n"}
            • Respond to messages quickly{"\n"}
            • Upgrade to Featured to appear at the top
          </Text>
          <TouchableOpacity
            style={styles.upgradeBtn}
            onPress={() =>
              hostels.length > 0
                ? router.push(
                    `/owner/upgrade?hostelId=${hostels[0].id}` as any
                  )
                : null
            }
          >
            <Text style={styles.upgradeBtnText}>
              ⭐ Upgrade to Featured
            </Text>
          </TouchableOpacity>
        </View>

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
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
  },
  greeting: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: "800",
    color: COLORS.dark,
  },
  subtitle: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.muted,
    marginTop: 2,
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: RADIUS.lg,
    gap: 6,
  },
  addBtnText: {
    color: COLORS.white,
    fontWeight: "700",
    fontSize: FONT_SIZE.sm,
  },
  statsRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 16,
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statNumber: {
    fontSize: FONT_SIZE.xl,
    fontWeight: "800",
    color: COLORS.dark,
  },
  statLabel: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.muted,
    fontWeight: "600",
  },
  sectionTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: "700",
    color: COLORS.dark,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  loadingContainer: {
    padding: 48,
    alignItems: "center",
  },
  empty: {
    alignItems: "center",
    padding: 32,
    gap: 8,
  },
  emptyText: {
    fontSize: FONT_SIZE.lg,
    fontWeight: "700",
    color: COLORS.muted,
  },
  emptySubText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.muted,
    textAlign: "center",
  },
  emptyBtn: {
    marginTop: 12,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: RADIUS.lg,
  },
  emptyBtnText: {
    color: COLORS.white,
    fontWeight: "700",
    fontSize: FONT_SIZE.md,
  },
  listingsList: {
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 24,
  },
  listingCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: "row",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    minHeight: 110,
  },
  listingImageWrapper: {
    width: 100,
  },
  listingImage: {
    width: 100,
    height: "100%",
    resizeMode: "cover",
  },
  listingImagePlaceholder: {
    backgroundColor: COLORS.border,
    justifyContent: "center",
    alignItems: "center",
    height: 110,
  },
  listingDetails: {
    flex: 1,
    padding: 12,
    gap: 4,
  },
  listingName: {
    fontSize: FONT_SIZE.md,
    fontWeight: "700",
    color: COLORS.dark,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  listingArea: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.muted,
  },
  listingPrice: {
    fontSize: FONT_SIZE.sm,
    fontWeight: "700",
    color: COLORS.primary,
  },
  badgesRow: {
    flexDirection: "row",
    gap: 6,
    flexWrap: "wrap",
    marginTop: 4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.xl,
  },
  badgeApproved: {
    backgroundColor: "#DCFCE7",
  },
  badgePending: {
    backgroundColor: "#FEF9C3",
  },
  statusBadgeText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: "700",
  },
  badgeApprovedText: {
    color: "#16A34A",
  },
  badgePendingText: {
    color: "#CA8A04",
  },
  featuredBadge: {
    backgroundColor: "#FFF9C4",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.xl,
  },
  featuredBadgeText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: "700",
    color: "#B7791F",
  },
  listingActions: {
    padding: 8,
    justifyContent: "space-around",
    borderLeftWidth: 1,
    borderLeftColor: COLORS.border,
    gap: 4,
  },
  actionBtn: {
    padding: 8,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.background,
    alignItems: "center",
  },
  tipsCard: {
    marginHorizontal: 16,
    backgroundColor: "#FFFBEB",
    borderRadius: RADIUS.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: "#FDE68A",
    gap: 8,
  },
  tipsTitle: {
    fontSize: FONT_SIZE.md,
    fontWeight: "700",
    color: COLORS.dark,
  },
  tipText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.muted,
    lineHeight: 22,
  },
  upgradeBtn: {
    backgroundColor: "#F59E0B",
    paddingVertical: 12,
    borderRadius: RADIUS.lg,
    alignItems: "center",
    marginTop: 4,
  },
  upgradeBtnText: {
    color: COLORS.white,
    fontWeight: "700",
    fontSize: FONT_SIZE.sm,
  },
})