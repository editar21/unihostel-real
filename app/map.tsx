import { Ionicons } from "@expo/vector-icons"
import { useRouter } from "expo-router"
import React, { useEffect, useState } from "react"
import {
  ActivityIndicator,
  Dimensions,
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { COLORS, FONT_SIZE, RADIUS } from "../constants/theme"
import { supabase } from "../lib/supabase"
import { Hostel } from "../types/database"

const { width } = Dimensions.get("window")

const DEFAULT_REGION = {
  latitude: 0.3347,
  longitude: 32.5679,
  latitudeDelta: 0.05,
  longitudeDelta: 0.05,
}

// only import maps on mobile
let MapView: any = null
let Marker: any = null
let PROVIDER_GOOGLE: any = null
let Location: any = null

if (Platform.OS !== "web") {
  const Maps = require("react-native-maps")
  MapView = Maps.default
  Marker = Maps.Marker
  PROVIDER_GOOGLE = Maps.PROVIDER_GOOGLE
  Location = require("expo-location")
}

export default function MapScreen() {
  const router = useRouter()
  const [hostels, setHostels] = useState<Hostel[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedHostel, setSelectedHostel] = useState<Hostel | null>(null)
  const [userLocation, setUserLocation] = useState<{
    latitude: number
    longitude: number
  } | null>(null)
  const [region, setRegion] = useState(DEFAULT_REGION)

  useEffect(() => {
    fetchHostels()
    getUserLocation()
  }, [])

  async function fetchHostels() {
    const { data } = await supabase
      .from("hostels")
      .select(`*, hostel_images(*)`)
      .eq("is_approved", true)
      .not("latitude", "is", null)
      .not("longitude", "is", null)

    setHostels(data ?? [])
    setLoading(false)
  }

  async function getUserLocation() {
    if (Platform.OS === "web" || !Location) return
    const { status } = await Location.requestForegroundPermissionsAsync()
    if (status !== "granted") return
    const location = await Location.getCurrentPositionAsync({})
    const coords = {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    }
    setUserLocation(coords)
    setRegion({
      ...coords,
      latitudeDelta: 0.05,
      longitudeDelta: 0.05,
    })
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
        <Text style={styles.headerTitle}>Hostel Map</Text>
        <TouchableOpacity
          style={styles.locationBtn}
          onPress={getUserLocation}
        >
          <Ionicons
            name="locate-outline"
            size={22}
            color={COLORS.primary}
          />
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading map...</Text>
        </View>
      ) : Platform.OS === "web" ? (
        // Web fallback — show list instead of map
        <View style={styles.webFallback}>
          <Ionicons name="map-outline" size={48} color={COLORS.muted} />
          <Text style={styles.webFallbackTitle}>Map view</Text>
          <Text style={styles.webFallbackSub}>
            Map is available on the mobile app.{"\n"}
            Download UniHostel on your phone to see hostels on the map.
          </Text>
          <View style={styles.hostelsList}>
            {hostels.map((hostel) => (
              <TouchableOpacity
                key={hostel.id}
                style={styles.hostelListItem}
                onPress={() =>
                  router.push(`/hostel/${hostel.id}` as any)
                }
              >
                <Ionicons
                  name="location"
                  size={16}
                  color={COLORS.primary}
                />
                <Text style={styles.hostelListName}>{hostel.name}</Text>
                <Text style={styles.hostelListArea}>{hostel.area}</Text>
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={COLORS.muted}
                />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ) : (
        <View style={styles.mapContainer}>
          {MapView && (
            <MapView
              style={styles.map}
              provider={PROVIDER_GOOGLE}
              region={region}
              onRegionChangeComplete={setRegion}
              showsUserLocation
              showsMyLocationButton={false}
            >
              {hostels.map((hostel) =>
                hostel.latitude && hostel.longitude ? (
                  <Marker
                    key={hostel.id}
                    coordinate={{
                      latitude: hostel.latitude,
                      longitude: hostel.longitude,
                    }}
                    onPress={() => setSelectedHostel(hostel)}
                  >
                    <View
                      style={[
                        styles.markerContainer,
                        hostel.is_featured && styles.markerFeatured,
                        selectedHostel?.id === hostel.id &&
                          styles.markerSelected,
                      ]}
                    >
                      <Text style={styles.markerPrice}>
                        {Math.round(hostel.price_per_month / 1000)}k
                      </Text>
                    </View>
                  </Marker>
                ) : null
              )}
            </MapView>
          )}

          {/* Selected hostel card */}
          {selectedHostel && (
            <TouchableOpacity
              style={styles.hostelCard}
              onPress={() =>
                router.push(`/hostel/${selectedHostel.id}` as any)
              }
              activeOpacity={0.9}
            >
              <View style={styles.hostelCardContent}>
                <View style={styles.hostelCardImage}>
                  {selectedHostel.hostel_images?.[0]?.image_url ? (
                    <Image
                      source={{
                        uri: selectedHostel.hostel_images[0].image_url,
                      }}
                      style={styles.hostelCardImg}
                    />
                  ) : (
                    <View style={styles.hostelCardImgPlaceholder}>
                      <Ionicons
                        name="home-outline"
                        size={28}
                        color={COLORS.muted}
                      />
                    </View>
                  )}
                </View>
                <View style={styles.hostelCardDetails}>
                  <Text style={styles.hostelCardName} numberOfLines={1}>
                    {selectedHostel.name}
                  </Text>
                  <View style={styles.hostelCardLocation}>
                    <Ionicons
                      name="location-outline"
                      size={12}
                      color={COLORS.primary}
                    />
                    <Text style={styles.hostelCardArea}>
                      {selectedHostel.area}
                    </Text>
                  </View>
                  <Text style={styles.hostelCardPrice}>
                    UGX {selectedHostel.price_per_month.toLocaleString()}/mo
                  </Text>
                  {selectedHostel.is_featured && (
                    <View style={styles.featuredBadge}>
                      <Text style={styles.featuredBadgeText}>
                        ⭐ Featured
                      </Text>
                    </View>
                  )}
                </View>
                <View style={styles.hostelCardArrow}>
                  <Ionicons
                    name="chevron-forward"
                    size={20}
                    color={COLORS.muted}
                  />
                </View>
              </View>
              <TouchableOpacity
                style={styles.closeCardBtn}
                onPress={() => setSelectedHostel(null)}
              >
                <Ionicons
                  name="close-circle"
                  size={24}
                  color={COLORS.muted}
                />
              </TouchableOpacity>
            </TouchableOpacity>
          )}

          {/* Hostels count */}
          <View style={styles.countBadge}>
            <Text style={styles.countBadgeText}>
              {hostels.length} hostels on map
            </Text>
          </View>
        </View>
      )}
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
  locationBtn: {
    padding: 4,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  loadingText: {
    fontSize: FONT_SIZE.md,
    color: COLORS.muted,
  },
  mapContainer: {
    flex: 1,
    position: "relative",
  },
  map: {
    width,
    height: "100%",
  },
  markerContainer: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.xl,
    borderWidth: 2,
    borderColor: COLORS.white,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  markerFeatured: {
    backgroundColor: "#F59E0B",
  },
  markerSelected: {
    transform: [{ scale: 1.2 }],
  },
  markerPrice: {
    color: COLORS.white,
    fontWeight: "800",
    fontSize: FONT_SIZE.xs,
  },
  hostelCard: {
    position: "absolute",
    bottom: 24,
    left: 16,
    right: 16,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
    overflow: "hidden",
  },
  hostelCardContent: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    gap: 12,
  },
  hostelCardImage: {
    width: 70,
    height: 70,
    borderRadius: RADIUS.md,
    overflow: "hidden",
  },
  hostelCardImg: {
    width: 70,
    height: 70,
    resizeMode: "cover",
  },
  hostelCardImgPlaceholder: {
    width: 70,
    height: 70,
    backgroundColor: COLORS.border,
    justifyContent: "center",
    alignItems: "center",
  },
  hostelCardDetails: {
    flex: 1,
    gap: 4,
  },
  hostelCardName: {
    fontSize: FONT_SIZE.md,
    fontWeight: "700",
    color: COLORS.dark,
  },
  hostelCardLocation: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  hostelCardArea: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.muted,
  },
  hostelCardPrice: {
    fontSize: FONT_SIZE.sm,
    fontWeight: "700",
    color: COLORS.primary,
  },
  featuredBadge: {
    backgroundColor: "#FFF9C4",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.xl,
    alignSelf: "flex-start",
  },
  featuredBadgeText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: "700",
    color: "#B7791F",
  },
  hostelCardArrow: {
    padding: 4,
  },
  closeCardBtn: {
    position: "absolute",
    top: 8,
    right: 8,
  },
  countBadge: {
    position: "absolute",
    top: 16,
    alignSelf: "center",
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: RADIUS.xl,
  },
  countBadgeText: {
    color: COLORS.white,
    fontSize: FONT_SIZE.xs,
    fontWeight: "600",
  },
  webFallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    gap: 12,
  },
  webFallbackTitle: {
    fontSize: FONT_SIZE.xl,
    fontWeight: "800",
    color: COLORS.dark,
  },
  webFallbackSub: {
    fontSize: FONT_SIZE.md,
    color: COLORS.muted,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 16,
  },
  hostelsList: {
    width: "100%",
    gap: 8,
  },
  hostelListItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.white,
    padding: 14,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  hostelListName: {
    flex: 1,
    fontSize: FONT_SIZE.md,
    fontWeight: "600",
    color: COLORS.dark,
  },
  hostelListArea: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.muted,
  },
})