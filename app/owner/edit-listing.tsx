import { Ionicons } from "@expo/vector-icons"
import { useLocalSearchParams, useRouter } from "expo-router"
import React, { useEffect, useState } from "react"
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { AREAS } from "../../constants/areas"
import { COLORS, FONT_SIZE, RADIUS } from "../../constants/theme"
import { supabase } from "../../lib/supabase"

const AMENITY_OPTIONS = [
  "WiFi", "Security", "Water 24/7", "Hot Shower",
  "Generator", "Parking", "CCTV", "Laundry",
  "Kitchen", "Study Room",
]

export default function EditListingScreen() {
  const router = useRouter()
  const { id } = useLocalSearchParams()
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [address, setAddress] = useState("")
  const [selectedArea, setSelectedArea] = useState("")
  const [price, setPrice] = useState("")
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    fetchHostel()
  }, [id])

  async function fetchHostel() {
    const { data } = await supabase
      .from("hostels")
      .select(`*, amenities(*)`)
      .eq("id", id)
      .single()

    if (data) {
      setName(data.name ?? "")
      setDescription(data.description ?? "")
      setAddress(data.address ?? "")
      setSelectedArea(data.area ?? "")
      setPrice(String(data.price_per_month ?? ""))
      setSelectedAmenities(
        data.amenities?.map((a: any) => a.label) ?? []
      )
    }
    setFetching(false)
  }

  function toggleAmenity(label: string) {
    setSelectedAmenities((prev) =>
      prev.includes(label)
        ? prev.filter((a) => a !== label)
        : [...prev, label]
    )
  }

  function validate() {
    if (!name.trim()) return "Please enter the hostel name"
    if (!selectedArea) return "Please select an area"
    if (!address.trim()) return "Please enter the address"
    if (!price.trim()) return "Please enter the starting price"
    if (isNaN(Number(price))) return "Price must be a number"
    if (Number(price) < 1000) return "Please enter a valid price in UGX"
    return null
  }

  async function handleSave() {
    const err = validate()
    if (err) { setError(err); return }
    setError("")
    setLoading(true)

    const { error: hostelError } = await supabase
      .from("hostels")
      .update({
        name: name.trim(),
        description: description.trim(),
        area: selectedArea,
        address: address.trim(),
        price_per_month: Number(price),
      })
      .eq("id", id)

    if (hostelError) {
      setError(hostelError.message)
      setLoading(false)
      return
    }

    await supabase.from("amenities").delete().eq("hostel_id", id)

    if (selectedAmenities.length > 0) {
      await supabase.from("amenities").insert(
        selectedAmenities.map((label) => ({
          hostel_id: id,
          label,
        }))
      )
    }

    setLoading(false)
    setSuccess(true)
    setTimeout(() => router.back(), 1500)
  }

  if (fetching) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backBtn}
          >
            <Ionicons name="arrow-back" size={22} color={COLORS.dark} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Hostel</Text>
          <View style={{ width: 30 }} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {success && (
            <View style={styles.successBox}>
              <Ionicons
                name="checkmark-circle-outline"
                size={16}
                color="#16A34A"
              />
              <Text style={styles.successText}>
                Hostel updated successfully!
              </Text>
            </View>
          )}

          {error !== "" && (
            <View style={styles.errorBox}>
              <Ionicons
                name="alert-circle-outline"
                size={16}
                color={COLORS.danger}
              />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {/* Hostel name */}
          <Text style={styles.label}>Hostel name</Text>
          <View style={styles.inputWrapper}>
            <Ionicons name="home-outline" size={18} color={COLORS.muted} />
            <TextInput
              style={styles.input}
              placeholder="e.g. Makerere View Hostel"
              placeholderTextColor={COLORS.muted}
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
            />
          </View>

          {/* Area */}
          <Text style={styles.label}>Area</Text>
          <View style={styles.areaGrid}>
            {AREAS.filter((a) => a.value !== "all").map((area) => (
              <TouchableOpacity
                key={area.value}
                style={[
                  styles.areaPill,
                  selectedArea === area.value && styles.areaPillActive,
                ]}
                onPress={() => setSelectedArea(area.value)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.areaPillText,
                    selectedArea === area.value &&
                      styles.areaPillTextActive,
                  ]}
                >
                  {area.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Address */}
          <Text style={styles.label}>Full address</Text>
          <View style={styles.inputWrapper}>
            <Ionicons
              name="location-outline"
              size={18}
              color={COLORS.muted}
            />
            <TextInput
              style={styles.input}
              placeholder="e.g. Plot 12, Makerere Hill Road"
              placeholderTextColor={COLORS.muted}
              value={address}
              onChangeText={setAddress}
              autoCapitalize="words"
            />
          </View>

          {/* Starting price */}
          <Text style={styles.label}>Starting price (UGX)</Text>
          <Text style={styles.labelHint}>
            Enter your lowest room price — students see this first
          </Text>
          <View style={styles.inputWrapper}>
            <Text style={styles.currencyLabel}>UGX</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 500000"
              placeholderTextColor={COLORS.muted}
              value={price}
              onChangeText={setPrice}
              keyboardType="numeric"
            />
          </View>

          {/* Description */}
          <Text style={styles.label}>Description</Text>
          <View style={[styles.inputWrapper, styles.textAreaWrapper]}>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Describe your hostel..."
              placeholderTextColor={COLORS.muted}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              autoCapitalize="sentences"
            />
          </View>

          {/* Amenities */}
          <Text style={styles.label}>Amenities</Text>
          <View style={styles.amenitiesGrid}>
            {AMENITY_OPTIONS.map((amenity) => {
              const isSelected = selectedAmenities.includes(amenity)
              return (
                <TouchableOpacity
                  key={amenity}
                  style={[
                    styles.amenityChip,
                    isSelected && styles.amenityChipActive,
                  ]}
                  onPress={() => toggleAmenity(amenity)}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name={
                      isSelected
                        ? "checkmark-circle"
                        : "add-circle-outline"
                    }
                    size={16}
                    color={isSelected ? COLORS.white : COLORS.muted}
                  />
                  <Text
                    style={[
                      styles.amenityChipText,
                      isSelected && styles.amenityChipTextActive,
                    ]}
                  >
                    {amenity}
                  </Text>
                </TouchableOpacity>
              )
            })}
          </View>

          {/* Save button */}
          <TouchableOpacity
            style={[
              styles.saveBtn,
              loading && styles.saveBtnDisabled,
            ]}
            onPress={handleSave}
            disabled={loading}
            activeOpacity={0.9}
          >
            {loading ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <Text style={styles.saveBtnText}>Save Changes</Text>
            )}
          </TouchableOpacity>

          <View style={{ height: 32 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  flex: {
    flex: 1,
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
  scroll: {
    padding: 20,
  },
  successBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#DCFCE7",
    padding: 12,
    borderRadius: RADIUS.md,
    marginBottom: 16,
  },
  successText: {
    fontSize: FONT_SIZE.sm,
    color: "#16A34A",
    fontWeight: "600",
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#FEE2E2",
    padding: 12,
    borderRadius: RADIUS.md,
    marginBottom: 16,
  },
  errorText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.danger,
    flex: 1,
  },
  label: {
    fontSize: FONT_SIZE.sm,
    fontWeight: "600",
    color: COLORS.dark,
    marginBottom: 4,
  },
  labelHint: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.muted,
    marginBottom: 10,
    marginTop: -2,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
    marginBottom: 16,
  },
  textAreaWrapper: {
    alignItems: "flex-start",
    paddingVertical: 14,
  },
  input: {
    flex: 1,
    fontSize: FONT_SIZE.md,
    color: COLORS.dark,
    padding: 0,
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  currencyLabel: {
    fontSize: FONT_SIZE.sm,
    fontWeight: "700",
    color: COLORS.muted,
  },
  areaGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 16,
  },
  areaPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: RADIUS.xl,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  areaPillActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  areaPillText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: "600",
    color: COLORS.muted,
  },
  areaPillTextActive: {
    color: COLORS.white,
  },
  amenitiesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 24,
  },
  amenityChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.xl,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  amenityChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  amenityChipText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: "600",
    color: COLORS.muted,
  },
  amenityChipTextActive: {
    color: COLORS.white,
  },
  saveBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: RADIUS.lg,
    alignItems: "center",
    marginBottom: 12,
  },
  saveBtnDisabled: {
    opacity: 0.7,
  },
  saveBtnText: {
    color: COLORS.white,
    fontSize: FONT_SIZE.md,
    fontWeight: "700",
  },
})