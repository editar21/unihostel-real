import { Ionicons } from "@expo/vector-icons"
import { useRouter } from "expo-router"
import React, { useState } from "react"
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import HostelCard from "../../components/HostelCard"
import { COLORS, FONT_SIZE, RADIUS } from "../../constants/theme"
import { useHostels } from "../../hooks/useHostels"
import { Hostel } from "../../types/database"

const CITIES = [
  { label: "All Uganda", value: "all" },
  { label: "Kampala", value: "Kampala" },
  { label: "Entebbe", value: "Entebbe" },
  { label: "Jinja", value: "Jinja" },
  { label: "Mbarara", value: "Mbarara" },
  { label: "Gulu", value: "Gulu" },
  { label: "Mukono", value: "Mukono" },
  { label: "Masaka", value: "Masaka" },
]

const KAMPALA_AREAS = [
  { label: "All Areas", value: "all" },
  { label: "Makerere", value: "Makerere" },
  { label: "Wandegeya", value: "Wandegeya" },
  { label: "Kikoni", value: "Kikoni" },
  { label: "Ntinda", value: "Ntinda" },
  { label: "Kalerwe", value: "Kalerwe" },
  { label: "Bwaise", value: "Bwaise" },
  { label: "Katanga", value: "Katanga" },
  { label: "Mulago", value: "Mulago" },
  { label: "Naguru", value: "Naguru" },
  { label: "Nakawa", value: "Nakawa" },
]

export default function HomeScreen() {
  const router = useRouter()
  const [selectedCity, setSelectedCity] = useState("all")
  const [selectedArea, setSelectedArea] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")

  const { hostels, loading, error, refetch } = useHostels(
    selectedCity === "all"
      ? undefined
      : selectedCity === "Kampala"
      ? selectedArea
      : selectedCity
  )

  const filtered: Hostel[] = hostels.filter((h) => {
    const matchesSearch =
      searchQuery === "" ||
      h.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      h.area.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesSearch
  })

  function handleMapPress() {
    if (Platform.OS === "web") {
      Alert.alert("Mobile Only", "Map view is available on the mobile app only")
      return
    }
    router.push("/map")
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.appName}>UniHostel</Text>
          <Text style={styles.tagline}>Student accommodation in Uganda</Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={handleMapPress}
          >
            <Ionicons name="map-outline" size={22} color={COLORS.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => router.push("/(tabs)/profile")}
          >
            <Ionicons
              name="person-circle-outline"
              size={28}
              color={COLORS.dark}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Search bar */}
      <View style={styles.searchWrapper}>
        <Ionicons name="search-outline" size={18} color={COLORS.muted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name or location..."
          placeholderTextColor={COLORS.muted}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery("")}>
            <Ionicons name="close-circle" size={18} color={COLORS.muted} />
          </TouchableOpacity>
        )}
      </View>

      {/* City filter */}
      <View style={styles.filterSection}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {CITIES.map((city) => {
            const isActive = selectedCity === city.value
            return (
              <TouchableOpacity
                key={city.value}
                onPress={() => {
                  setSelectedCity(city.value)
                  setSelectedArea("all")
                }}
                style={[styles.pill, isActive && styles.pillActive]}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.pillText,
                    isActive && styles.pillTextActive,
                  ]}
                >
                  {city.label}
                </Text>
              </TouchableOpacity>
            )
          })}
        </ScrollView>
      </View>

      {/* Area filter for Kampala */}
      {selectedCity === "Kampala" && (
        <View style={styles.filterSection}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
          >
            {KAMPALA_AREAS.map((area) => {
              const isActive = selectedArea === area.value
              return (
                <TouchableOpacity
                  key={area.value}
                  onPress={() => setSelectedArea(area.value)}
                  style={[
                    styles.pill,
                    styles.pillSm,
                    isActive && styles.pillActive,
                  ]}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.pillText,
                      styles.pillTextSm,
                      isActive && styles.pillTextActive,
                    ]}
                  >
                    {area.label}
                  </Text>
                </TouchableOpacity>
              )
            })}
          </ScrollView>
        </View>
      )}

      {/* Loading */}
      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading hostels...</Text>
        </View>
      )}

      {/* Error */}
      {error && !loading && (
        <View style={styles.errorContainer}>
          <Ionicons
            name="alert-circle-outline"
            size={48}
            color={COLORS.danger}
          />
          <Text style={styles.errorText}>Could not load hostels</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={refetch}>
            <Text style={styles.retryBtnText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Results */}
      {!loading && !error && (
        <>
          <Text style={styles.resultsCount}>
            {filtered.length}{" "}
            {filtered.length === 1 ? "hostel" : "hostels"} found
          </Text>
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <HostelCard hostel={item} />}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            onRefresh={refetch}
            refreshing={loading}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Ionicons
                  name="home-outline"
                  size={48}
                  color={COLORS.border}
                />
                <Text style={styles.emptyText}>No hostels found</Text>
                <Text style={styles.emptySubText}>
                  Try a different city or search term
                </Text>
              </View>
            }
          />
        </>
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
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  appName: {
    fontSize: 26,
    fontWeight: "900",
    color: COLORS.primary,
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.muted,
    marginTop: 1,
    letterSpacing: 0.3,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  iconBtn: {
    padding: 8,
    borderRadius: RADIUS.md,
  },
  searchWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 4,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: FONT_SIZE.md,
    color: COLORS.dark,
    padding: 0,
  },
  filterSection: {
    marginTop: 8,
  },
  filterRow: {
    paddingHorizontal: 16,
    gap: 8,
    flexDirection: "row",
  },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: RADIUS.xl,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  pillSm: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  pillActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  pillText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: "600",
    color: COLORS.muted,
  },
  pillTextSm: {
    fontSize: FONT_SIZE.xs,
  },
  pillTextActive: {
    color: COLORS.white,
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
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    padding: 32,
  },
  errorText: {
    fontSize: FONT_SIZE.lg,
    fontWeight: "700",
    color: COLORS.muted,
  },
  retryBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: RADIUS.lg,
  },
  retryBtnText: {
    color: COLORS.white,
    fontWeight: "700",
    fontSize: FONT_SIZE.md,
  },
  resultsCount: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.muted,
    fontWeight: "600",
    paddingHorizontal: 16,
    marginTop: 10,
    marginBottom: 4,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    paddingTop: 4,
  },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
    gap: 8,
  },
  emptyText: {
    fontSize: FONT_SIZE.lg,
    fontWeight: "700",
    color: COLORS.muted,
  },
  emptySubText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.border,
  },
})