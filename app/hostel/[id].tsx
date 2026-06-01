import { Ionicons } from "@expo/vector-icons"
import { useLocalSearchParams, useRouter } from "expo-router"
import React, { useEffect, useState } from "react"
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import ReviewsSection from "../../components/ReviewsSection"
import RoomTypesSection from "../../components/RoomTypesSection"
import { COLORS, FONT_SIZE, RADIUS } from "../../constants/theme"
import { supabase } from "../../lib/supabase"
import { Hostel, RoomType } from "../../types/database"

const { width } = Dimensions.get("window")

export default function HostelDetailScreen() {
  const { id } = useLocalSearchParams()
  const router = useRouter()
  const [activeImage, setActiveImage] = useState(0)
  const [hostel, setHostel] = useState<Hostel | null>(null)
  const [loading, setLoading] = useState(true)
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([])
  const [roomTypesLoading, setRoomTypesLoading] = useState(true)

  useEffect(() => {
    fetchHostel()
    fetchRoomTypes()
  }, [id])

  async function fetchHostel() {
    const { data, error } = await supabase
      .from("hostels")
      .select(`*, hostel_images(*), amenities(*)`)
      .eq("id", id)
      .single()

    if (error) {
      setLoading(false)
      return
    }
    setHostel(data)
    setLoading(false)
  }

  async function fetchRoomTypes() {
    const { data } = await supabase
      .from("room_types")
      .select("*")
      .eq("hostel_id", id)
      .order("price", { ascending: true })

    setRoomTypes(data ?? [])
    setRoomTypesLoading(false)
  }

  async function handleShare() {
    try {
      await Share.share({
        message: `Check out ${hostel?.name} on UniHostel!\n\nLocation: ${hostel?.area}, Kampala\nPrice: UGX ${hostel?.price_per_month.toLocaleString()}/month\n\nDownload UniHostel to find student accommodation in Kampala.`,
        title: hostel?.name,
      })
    } catch (error) {
      console.log("Share error:", error)
    }
  }

  function handleBook(roomType: RoomType) {
    router.push(`/booking/${roomType.id}` as any)
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </SafeAreaView>
    )
  }

  if (!hostel) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.notFound}>
          <Ionicons
            name="alert-circle-outline"
            size={48}
            color={COLORS.muted}
          />
          <Text style={styles.notFoundText}>Hostel not found</Text>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backBtn}
          >
            <Text style={styles.backBtnText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    )
  }

  const images = hostel.hostel_images ?? []
  const amenities = hostel.amenities ?? []

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Photo Carousel */}
        <View style={styles.carouselContainer}>
          <FlatList
            data={
              images.length > 0
                ? images
                : [{ id: "placeholder", image_url: null }]
            }
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.id}
            onMomentumScrollEnd={(e) => {
              const index = Math.round(
                e.nativeEvent.contentOffset.x / width
              )
              setActiveImage(index)
            }}
            renderItem={({ item }) => (
              <View style={{ width }}>
                {item.image_url ? (
                  <Image
                    source={{ uri: item.image_url }}
                    style={styles.carouselImage}
                  />
                ) : (
                  <View
                    style={[styles.carouselImage, styles.imagePlaceholder]}
                  >
                    <Ionicons
                      name="image-outline"
                      size={60}
                      color={COLORS.muted}
                    />
                  </View>
                )}
              </View>
            )}
          />

          {/* Dot indicators */}
          {images.length > 1 && (
            <View style={styles.dotsContainer}>
              {images.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.dot,
                    activeImage === index && styles.dotActive,
                  ]}
                />
              ))}
            </View>
          )}

          {/* Back button */}
          <TouchableOpacity
            style={styles.backOverlay}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={22} color={COLORS.white} />
          </TouchableOpacity>

          {/* Share button */}
          <TouchableOpacity
            style={styles.shareOverlay}
            onPress={handleShare}
          >
            <Ionicons name="share-outline" size={22} color={COLORS.white} />
          </TouchableOpacity>

          {/* Featured badge */}
          {hostel.is_featured && (
            <View style={styles.featuredOverlay}>
              <Text style={styles.featuredText}>⭐ Featured</Text>
            </View>
          )}
        </View>

        {/* Main content */}
        <View style={styles.content}>

          {/* Name and price */}
          <View style={styles.nameRow}>
            <Text style={styles.name}>{hostel.name}</Text>
            <View style={styles.priceBox}>
              <Text style={styles.price}>
                UGX {hostel.price_per_month.toLocaleString()}
              </Text>
              <Text style={styles.perMonth}>/month</Text>
            </View>
          </View>

          {/* Location */}
          <View style={styles.locationRow}>
            <Ionicons
              name="location-outline"
              size={16}
              color={COLORS.primary}
            />
            <Text style={styles.location}>
              {hostel.address ?? hostel.area + ", Kampala"}
            </Text>
          </View>

          <View style={styles.divider} />

          {/* Description */}
          {hostel.description && (
            <>
              <Text style={styles.sectionTitle}>About this hostel</Text>
              <Text style={styles.description}>{hostel.description}</Text>
              <View style={styles.divider} />
            </>
          )}

          {/* Amenities */}
          {amenities.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Amenities</Text>
              <View style={styles.amenitiesGrid}>
                {amenities.map((a) => (
                  <View key={a.id} style={styles.amenityItem}>
                    <Ionicons
                      name={getAmenityIcon(a.label)}
                      size={20}
                      color={COLORS.primary}
                    />
                    <Text style={styles.amenityLabel}>{a.label}</Text>
                  </View>
                ))}
              </View>
              <View style={styles.divider} />
            </>
          )}

          {/* Room Types */}
          <Text style={styles.sectionTitle}>Room Types</Text>
          <RoomTypesSection
            hostelId={hostel.id}
            ownerId={hostel.owner_id}
            roomTypes={roomTypes}
            loading={roomTypesLoading}
            onBook={handleBook}
          />

          <View style={styles.divider} />

          {/* Owner info */}
          <Text style={styles.sectionTitle}>Hosted by</Text>
          <View style={styles.ownerCard}>
            <View style={styles.ownerAvatar}>
              <Ionicons name="person" size={28} color={COLORS.white} />
            </View>
            <View style={styles.ownerInfo}>
              <Text style={styles.ownerName}>Hostel Owner</Text>
              <Text style={styles.ownerSub}>Member since 2024</Text>
            </View>
            <TouchableOpacity style={styles.callBtn}>
              <Ionicons
                name="call-outline"
                size={20}
                color={COLORS.primary}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />

          {/* Reviews */}
          <ReviewsSection hostelId={hostel.id} />

          <View style={{ height: 100 }} />
        </View>
      </ScrollView>

      {/* Chat button */}
      <SafeAreaView edges={["bottom"]} style={styles.chatBarWrapper}>
        <View style={styles.chatBar}>
          <TouchableOpacity
            style={styles.chatBtn}
            onPress={() => router.push(`/chat/${hostel.id}` as any)}
            activeOpacity={0.9}
          >
            <Ionicons
              name="chatbubble-outline"
              size={20}
              color={COLORS.white}
            />
            <Text style={styles.chatBtnText}>Chat with Owner</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  )
}

function getAmenityIcon(label: string): any {
  const map: Record<string, string> = {
    "WiFi": "wifi-outline",
    "Security": "shield-checkmark-outline",
    "Water 24/7": "water-outline",
    "Hot Shower": "thermometer-outline",
    "Generator": "flash-outline",
    "Parking": "car-outline",
    "CCTV": "videocam-outline",
  }
  return map[label] ?? "checkmark-circle-outline"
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
  notFound: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  notFoundText: {
    fontSize: FONT_SIZE.lg,
    color: COLORS.muted,
  },
  backBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: RADIUS.xl,
    marginTop: 8,
  },
  backBtnText: {
    color: COLORS.white,
    fontWeight: "700",
  },
  carouselContainer: {
    position: "relative",
  },
  carouselImage: {
    width,
    height: 300,
    resizeMode: "cover",
  },
  imagePlaceholder: {
    backgroundColor: COLORS.border,
    justifyContent: "center",
    alignItems: "center",
  },
  dotsContainer: {
    position: "absolute",
    bottom: 12,
    width: "100%",
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.5)",
  },
  dotActive: {
    backgroundColor: COLORS.white,
    width: 18,
  },
  backOverlay: {
    position: "absolute",
    top: 50,
    left: 16,
    backgroundColor: "rgba(0,0,0,0.4)",
    borderRadius: RADIUS.xl,
    padding: 8,
  },
  shareOverlay: {
    position: "absolute",
    top: 50,
    right: 70,
    backgroundColor: "rgba(0,0,0,0.4)",
    borderRadius: RADIUS.xl,
    padding: 8,
  },
  featuredOverlay: {
    position: "absolute",
    top: 50,
    right: 16,
    backgroundColor: "#FFF9C4",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADIUS.xl,
  },
  featuredText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: "700",
    color: "#B7791F",
  },
  content: {
    padding: 20,
  },
  nameRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },
  name: {
    fontSize: FONT_SIZE.xl,
    fontWeight: "800",
    color: COLORS.dark,
    flex: 1,
  },
  priceBox: {
    alignItems: "flex-end",
  },
  price: {
    fontSize: FONT_SIZE.lg,
    fontWeight: "800",
    color: COLORS.primary,
  },
  perMonth: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.muted,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 8,
  },
  location: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.muted,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 16,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: "700",
    color: COLORS.dark,
    marginBottom: 12,
  },
  description: {
    fontSize: FONT_SIZE.md,
    color: COLORS.muted,
    lineHeight: 24,
  },
  amenitiesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  amenityItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.white,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    minWidth: "45%",
  },
  amenityLabel: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.dark,
    fontWeight: "600",
  },
  ownerCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  ownerAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  ownerInfo: {
    flex: 1,
  },
  ownerName: {
    fontSize: FONT_SIZE.md,
    fontWeight: "700",
    color: COLORS.dark,
  },
  ownerSub: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.muted,
    marginTop: 2,
  },
  callBtn: {
    padding: 10,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },
  chatBarWrapper: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  chatBar: {
    padding: 16,
  },
  chatBtn: {
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: RADIUS.lg,
    gap: 8,
  },
  chatBtnText: {
    color: COLORS.white,
    fontSize: FONT_SIZE.md,
    fontWeight: "700",
  },
})