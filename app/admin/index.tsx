import { Ionicons } from "@expo/vector-icons"
import { useRouter } from "expo-router"
import React, { useEffect, useState } from "react"
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { COLORS, FONT_SIZE, RADIUS } from "../../constants/theme"
import { supabase } from "../../lib/supabase"
import { Hostel } from "../../types/database"

const ADMIN_ID = "6523ed81-f774-4a01-ae5c-9de3d7cbe44c"

export default function AdminScreen() {
  const router = useRouter()
  const [pendingHostels, setPendingHostels] = useState<Hostel[]>([])
  const [allHostels, setAllHostels] = useState<Hostel[]>([])
  const [featuredRequests, setFeaturedRequests] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<"pending" | "all" | "featured">("pending")

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setCurrentUserId(session.user.id)
      } else {
        router.replace("/(auth)/login")
      }
    })
  }, [])

  useEffect(() => {
    if (!currentUserId) return
    if (currentUserId !== ADMIN_ID) {
      Alert.alert("Access Denied", "You are not authorized to view this page")
      router.back()
      return
    }
    fetchAll()
  }, [currentUserId])

  async function fetchAll() {
    setLoading(true)

    const { data: pending } = await supabase
      .from("hostels")
      .select(`*, hostel_images(*), users(full_name, phone)`)
      .eq("is_approved", false)
      .order("created_at", { ascending: false })

    const { data: all } = await supabase
      .from("hostels")
      .select(`*, hostel_images(*), users(full_name, phone)`)
      .order("created_at", { ascending: false })

    const { data: requests } = await supabase
      .from("featured_requests")
      .select(`
        *,
        hostels (name, area),
        users (full_name, phone)
      `)
      .eq("status", "pending")
      .order("created_at", { ascending: false })

    setPendingHostels(pending ?? [])
    setAllHostels(all ?? [])
    setFeaturedRequests(requests ?? [])
    setLoading(false)
  }

  async function handleApprove(hostelId: string) {
    const { error } = await supabase
      .from("hostels")
      .update({ is_approved: true })
      .eq("id", hostelId)

    if (error) {
      Alert.alert("Error", error.message)
      return
    }

    Alert.alert("✅ Approved!", "Hostel is now live on the app")
    fetchAll()
  }

  async function handleReject(hostelId: string) {
    Alert.alert(
      "Reject Listing",
      "Are you sure you want to delete this listing?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            await supabase.from("hostels").delete().eq("id", hostelId)
            fetchAll()
          },
        },
      ]
    )
  }

  async function handleFeature(hostelId: string, isFeatured: boolean) {
    await supabase
      .from("hostels")
      .update({ is_featured: !isFeatured })
      .eq("id", hostelId)
    fetchAll()
  }

  async function handleApproveFeatured(requestId: string, hostelId: string) {
    await supabase
      .from("hostels")
      .update({ is_featured: true })
      .eq("id", hostelId)

    await supabase
      .from("featured_requests")
      .update({ status: "approved" })
      .eq("id", requestId)

    Alert.alert("✅ Featured activated!", "Hostel is now featured")
    fetchAll()
  }

  async function handleRejectFeatured(requestId: string) {
    await supabase
      .from("featured_requests")
      .update({ status: "rejected" })
      .eq("id", requestId)

    fetchAll()
  }

  function renderHostelItem({ item }: { item: any }) {
    return (
      <View style={styles.hostelCard}>
        <View style={styles.imageWrapper}>
          {item.hostel_images?.[0]?.image_url ? (
            <Image
              source={{ uri: item.hostel_images[0].image_url }}
              style={styles.hostelImage}
            />
          ) : (
            <View style={[styles.hostelImage, styles.imagePlaceholder]}>
              <Ionicons
                name="image-outline"
                size={28}
                color={COLORS.muted}
              />
            </View>
          )}
          {item.is_featured && (
            <View style={styles.featuredBadge}>
              <Text style={styles.featuredBadgeText}>⭐ Featured</Text>
            </View>
          )}
        </View>

        <View style={styles.hostelDetails}>
          <Text style={styles.hostelName} numberOfLines={1}>
            {item.name}
          </Text>
          <View style={styles.detailRow}>
            <Ionicons name="location-outline" size={12} color={COLORS.primary} />
            <Text style={styles.detailText}>{item.area}</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="cash-outline" size={12} color={COLORS.primary} />
            <Text style={styles.detailText}>
              UGX {item.price_per_month.toLocaleString()}/mo
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="person-outline" size={12} color={COLORS.primary} />
            <Text style={styles.detailText}>
              {item.users?.full_name ?? "Unknown"}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="call-outline" size={12} color={COLORS.primary} />
            <Text style={styles.detailText}>
              {item.users?.phone ?? "No phone"}
            </Text>
          </View>
          <View
            style={[
              styles.statusBadge,
              item.is_approved ? styles.badgeApproved : styles.badgePending,
            ]}
          >
            <Text
              style={[
                styles.statusText,
                item.is_approved
                  ? styles.statusTextApproved
                  : styles.statusTextPending,
              ]}
            >
              {item.is_approved ? "✓ Live" : "⏳ Pending"}
            </Text>
          </View>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => router.push(`/hostel/${item.id}` as any)}
          >
            <Ionicons name="eye-outline" size={18} color={COLORS.primary} />
          </TouchableOpacity>
          {!item.is_approved && (
            <TouchableOpacity
              style={[styles.actionBtn, styles.approveBtn]}
              onPress={() => handleApprove(item.id)}
            >
              <Ionicons name="checkmark-outline" size={18} color={COLORS.white} />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.actionBtn, item.is_featured && styles.featuredBtn]}
            onPress={() => handleFeature(item.id, item.is_featured)}
          >
            <Ionicons
              name="star"
              size={18}
              color={item.is_featured ? COLORS.white : "#F59E0B"}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.rejectBtn]}
            onPress={() => handleReject(item.id)}
          >
            <Ionicons name="trash-outline" size={18} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      </View>
    )
  }

  function renderFeaturedRequest({ item }: { item: any }) {
    return (
      <View style={styles.requestCard}>
        <View style={styles.requestHeader}>
          <View>
            <Text style={styles.requestHostelName}>
              {item.hostels?.name ?? "Unknown Hostel"}
            </Text>
            <Text style={styles.requestArea}>
              {item.hostels?.area}, Kampala
            </Text>
          </View>
          <View style={styles.requestBadge}>
            <Text style={styles.requestBadgeText}>⏳ Pending</Text>
          </View>
        </View>
        <View style={styles.requestDetails}>
          <View style={styles.detailRow}>
            <Ionicons name="person-outline" size={12} color={COLORS.primary} />
            <Text style={styles.detailText}>
              {item.users?.full_name ?? "Unknown"}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="call-outline" size={12} color={COLORS.primary} />
            <Text style={styles.detailText}>
              {item.users?.phone ?? "No phone"}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="calendar-outline" size={12} color={COLORS.primary} />
            <Text style={styles.detailText}>Plan: {item.plan}</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="cash-outline" size={12} color={COLORS.primary} />
            <Text style={styles.detailText}>
              UGX {item.amount?.toLocaleString()}
            </Text>
          </View>
        </View>
        <View style={styles.requestActions}>
          <TouchableOpacity
            style={styles.approveRequestBtn}
            onPress={() => handleApproveFeatured(item.id, item.hostel_id)}
          >
            <Ionicons name="checkmark-outline" size={18} color={COLORS.white} />
            <Text style={styles.approveRequestBtnText}>
              Approve & Feature
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.rejectRequestBtn}
            onPress={() => handleRejectFeatured(item.id)}
          >
            <Ionicons name="close-outline" size={18} color={COLORS.danger} />
          </TouchableOpacity>
        </View>
      </View>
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

  const displayData =
    activeTab === "pending"
      ? pendingHostels
      : activeTab === "all"
      ? allHostels
      : featuredRequests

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
        <Text style={styles.headerTitle}>Admin Panel</Text>
        <TouchableOpacity onPress={fetchAll}>
          <Ionicons name="refresh-outline" size={22} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{pendingHostels.length}</Text>
          <Text style={styles.statLabel}>Pending</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>
            {allHostels.filter((h) => h.is_approved).length}
          </Text>
          <Text style={styles.statLabel}>Live</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>
            {allHostels.filter((h) => h.is_featured).length}
          </Text>
          <Text style={styles.statLabel}>Featured</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{featuredRequests.length}</Text>
          <Text style={styles.statLabel}>Requests</Text>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "pending" && styles.tabActive]}
          onPress={() => setActiveTab("pending")}
        >
          <Text style={[styles.tabText, activeTab === "pending" && styles.tabTextActive]}>
            Pending ({pendingHostels.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "featured" && styles.tabActive]}
          onPress={() => setActiveTab("featured")}
        >
          <Text style={[styles.tabText, activeTab === "featured" && styles.tabTextActive]}>
            ⭐ ({featuredRequests.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "all" && styles.tabActive]}
          onPress={() => setActiveTab("all")}
        >
          <Text style={[styles.tabText, activeTab === "all" && styles.tabTextActive]}>
            All ({allHostels.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* List */}
      <FlatList
        data={displayData}
        keyExtractor={(item) => item.id}
        renderItem={
          activeTab === "featured"
            ? renderFeaturedRequest
            : renderHostelItem
        }
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        onRefresh={fetchAll}
        refreshing={loading}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons
              name="checkmark-circle-outline"
              size={48}
              color={COLORS.primary}
            />
            <Text style={styles.emptyText}>
              {activeTab === "pending"
                ? "No pending listings!"
                : activeTab === "featured"
                ? "No featured requests!"
                : "No listings yet"}
            </Text>
          </View>
        }
      />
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
  statsRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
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
    marginTop: 2,
  },
  tabs: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: RADIUS.md,
  },
  tabActive: {
    backgroundColor: COLORS.primary,
  },
  tabText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: "600",
    color: COLORS.muted,
  },
  tabTextActive: {
    color: COLORS.white,
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 12,
  },
  hostelCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
  },
  imageWrapper: {
    position: "relative",
  },
  hostelImage: {
    width: "100%",
    height: 140,
    resizeMode: "cover",
  },
  imagePlaceholder: {
    backgroundColor: COLORS.border,
    justifyContent: "center",
    alignItems: "center",
  },
  featuredBadge: {
    position: "absolute",
    top: 8,
    left: 8,
    backgroundColor: "#FFF9C4",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.xl,
  },
  featuredBadgeText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: "700",
    color: "#B7791F",
  },
  hostelDetails: {
    padding: 12,
    gap: 4,
  },
  hostelName: {
    fontSize: FONT_SIZE.md,
    fontWeight: "700",
    color: COLORS.dark,
    marginBottom: 4,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  detailText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.muted,
  },
  statusBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.xl,
    marginTop: 6,
  },
  badgeApproved: {
    backgroundColor: "#DCFCE7",
  },
  badgePending: {
    backgroundColor: "#FEF9C3",
  },
  statusText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: "700",
  },
  statusTextApproved: {
    color: "#16A34A",
  },
  statusTextPending: {
    color: "#CA8A04",
  },
  actions: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    padding: 8,
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    padding: 10,
    borderRadius: RADIUS.md,
    alignItems: "center",
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  approveBtn: {
    backgroundColor: "#16A34A",
    borderColor: "#16A34A",
  },
  rejectBtn: {
    backgroundColor: COLORS.danger,
    borderColor: COLORS.danger,
  },
  featuredBtn: {
    backgroundColor: "#F59E0B",
    borderColor: "#F59E0B",
  },
  requestCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    gap: 12,
  },
  requestHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  requestHostelName: {
    fontSize: FONT_SIZE.md,
    fontWeight: "700",
    color: COLORS.dark,
  },
  requestArea: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.muted,
    marginTop: 2,
  },
  requestBadge: {
    backgroundColor: "#FEF9C3",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.xl,
  },
  requestBadgeText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: "700",
    color: "#CA8A04",
  },
  requestDetails: {
    gap: 4,
  },
  requestActions: {
    flexDirection: "row",
    gap: 8,
  },
  approveRequestBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#16A34A",
    paddingVertical: 12,
    borderRadius: RADIUS.lg,
    gap: 6,
  },
  approveRequestBtnText: {
    color: COLORS.white,
    fontWeight: "700",
    fontSize: FONT_SIZE.sm,
  },
  rejectRequestBtn: {
    padding: 12,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    borderColor: COLORS.danger,
    alignItems: "center",
    justifyContent: "center",
    width: 48,
  },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
    gap: 12,
  },
  emptyText: {
    fontSize: FONT_SIZE.lg,
    fontWeight: "700",
    color: COLORS.muted,
  },
})