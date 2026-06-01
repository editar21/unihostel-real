import { Ionicons } from "@expo/vector-icons"
import { useRouter } from "expo-router"
import React, { useState } from "react"
import {
  ActivityIndicator,
  Image,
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
import { pickAndUploadImage } from "../../lib/storage"
import { supabase } from "../../lib/supabase"

const AMENITY_OPTIONS = [
  "WiFi", "Security", "Water 24/7", "Hot Shower",
  "Generator", "Parking", "CCTV", "Laundry",
  "Kitchen", "Study Room",
]

export default function CreateListingScreen() {
  const router = useRouter()
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [address, setAddress] = useState("")
  const [selectedArea, setSelectedArea] = useState("")
  const [price, setPrice] = useState("")
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([])
  const [images, setImages] = useState<string[]>([])
  const [uploading, setUploading] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [roomTypesList, setRoomTypesList] = useState([
    { name: "", price: "", booking_fee: "0", description: "" },
  ])

  function toggleAmenity(label: string) {
    setSelectedAmenities((prev) =>
      prev.includes(label)
        ? prev.filter((a) => a !== label)
        : [...prev, label]
    )
  }

  function addRoomType() {
    setRoomTypesList((prev) => [
      ...prev,
      { name: "", price: "", booking_fee: "0", description: "" },
    ])
  }

  function removeRoomType(index: number) {
    setRoomTypesList((prev) => prev.filter((_, i) => i !== index))
  }

  function updateRoomType(index: number, field: string, value: string) {
    setRoomTypesList((prev) =>
      prev.map((room, i) =>
        i === index ? { ...room, [field]: value } : room
      )
    )
  }

  async function handleAddImage() {
    const session = await supabase.auth.getSession()
    const userId = session.data.session?.user.id
    if (!userId) return
    setUploading(true)
    const url = await pickAndUploadImage(userId)
    setUploading(false)
    if (url) setImages((prev) => [...prev, url])
  }

  function removeImage(index: number) {
    setImages((prev) => prev.filter((_, i) => i !== index))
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

  async function handleSubmit() {
    const err = validate()
    if (err) { setError(err); return }
    setError("")
    setLoading(true)

    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
      setError("You must be logged in")
      setLoading(false)
      return
    }

    const { data: hostel, error: hostelError } = await supabase
      .from("hostels")
      .insert({
        owner_id: session.user.id,
        name: name.trim(),
        description: description.trim(),
        area: selectedArea,
        address: address.trim(),
        price_per_month: Number(price),
        is_approved: false,
        is_featured: false,
      })
      .select()
      .single()

    if (hostelError) {
      setError(hostelError.message)
      setLoading(false)
      return
    }

    if (images.length > 0) {
      await supabase.from("hostel_images").insert(
        images.map((url, index) => ({
          hostel_id: hostel.id,
          image_url: url,
          sort_order: index,
        }))
      )
    }

    if (selectedAmenities.length > 0) {
      await supabase.from("amenities").insert(
        selectedAmenities.map((label) => ({
          hostel_id: hostel.id,
          label,
        }))
      )
    }

    const validRooms = roomTypesList.filter(
      (r) => r.name.trim() && r.price.trim()
    )
    if (validRooms.length > 0) {
      await supabase.from("room_types").insert(
        validRooms.map((r) => ({
          hostel_id: hostel.id,
          name: r.name.trim(),
          price: Number(r.price),
          booking_fee: Number(r.booking_fee) || 0,
          description: r.description.trim() || null,
          is_available: true,
        }))
      )
    }

    setLoading(false)
    alert(
      "Listing submitted for approval! We will review it within 24 hours."
    )
    router.back()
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
          <Text style={styles.headerTitle}>Add New Hostel</Text>
          <View style={{ width: 30 }} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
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

          {/* Photos */}
          <Text style={styles.label}>Photos</Text>
          <View style={styles.imagesGrid}>
            {images.map((uri, index) => (
              <View key={index} style={styles.imageThumb}>
                <Image source={{ uri }} style={styles.thumbImage} />
                <TouchableOpacity
                  style={styles.removeImageBtn}
                  onPress={() => removeImage(index)}
                >
                  <Ionicons
                    name="close-circle"
                    size={22}
                    color={COLORS.danger}
                  />
                </TouchableOpacity>
              </View>
            ))}
            {images.length < 5 && (
              <TouchableOpacity
                style={styles.addImageBtn}
                onPress={handleAddImage}
                disabled={uploading}
              >
                {uploading ? (
                  <ActivityIndicator color={COLORS.primary} />
                ) : (
                  <>
                    <Ionicons
                      name="camera-outline"
                      size={28}
                      color={COLORS.muted}
                    />
                    <Text style={styles.addImageText}>Add Photo</Text>
                  </>
                )}
              </TouchableOpacity>
            )}
          </View>
          <Text style={styles.photoHint}>
            Add up to 5 photos. More photos = more inquiries.
          </Text>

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

          {/* Room Types */}
          <Text style={styles.label}>Room Types</Text>
          <Text style={styles.labelHint}>
            Add each room type with its own price and booking fee
          </Text>

          {roomTypesList.map((room, index) => (
            <View key={index} style={styles.roomTypeCard}>
              <View style={styles.roomTypeHeader}>
                <Text style={styles.roomTypeNumber}>
                  Room type {index + 1}
                </Text>
                {roomTypesList.length > 1 && (
                  <TouchableOpacity
                    onPress={() => removeRoomType(index)}
                  >
                    <Ionicons
                      name="close-circle"
                      size={20}
                      color={COLORS.danger}
                    />
                  </TouchableOpacity>
                )}
              </View>
              <TextInput
                style={styles.roomTypeInput}
                placeholder="Room name (e.g. Single Room, Double Room)"
                placeholderTextColor={COLORS.muted}
                value={room.name}
                onChangeText={(val) =>
                  updateRoomType(index, "name", val)
                }
                autoCapitalize="words"
              />
              <TextInput
                style={styles.roomTypeInput}
                placeholder="Room price in UGX (e.g. 500000)"
                placeholderTextColor={COLORS.muted}
                value={room.price}
                onChangeText={(val) =>
                  updateRoomType(index, "price", val)
                }
                keyboardType="numeric"
              />
              <TextInput
                style={styles.roomTypeInput}
                placeholder="Booking fee in UGX (0 if none)"
                placeholderTextColor={COLORS.muted}
                value={room.booking_fee}
                onChangeText={(val) =>
                  updateRoomType(index, "booking_fee", val)
                }
                keyboardType="numeric"
              />
              <TextInput
                style={styles.roomTypeInput}
                placeholder="Description (optional)"
                placeholderTextColor={COLORS.muted}
                value={room.description}
                onChangeText={(val) =>
                  updateRoomType(index, "description", val)
                }
              />
            </View>
          ))}

          <TouchableOpacity
            style={styles.addRoomTypeBtn}
            onPress={addRoomType}
          >
            <Ionicons
              name="add-circle-outline"
              size={20}
              color={COLORS.primary}
            />
            <Text style={styles.addRoomTypeBtnText}>Add Room Type</Text>
          </TouchableOpacity>

          {/* Submit */}
          <TouchableOpacity
            style={[
              styles.submitBtn,
              loading && styles.submitBtnDisabled,
            ]}
            onPress={handleSubmit}
            disabled={loading}
            activeOpacity={0.9}
          >
            {loading ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <>
                <Ionicons
                  name="cloud-upload-outline"
                  size={20}
                  color={COLORS.white}
                />
                <Text style={styles.submitBtnText}>Submit Listing</Text>
              </>
            )}
          </TouchableOpacity>

          <Text style={styles.approvalNote}>
            Your listing will be reviewed before going live. Usually under
            24 hours.
          </Text>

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
  imagesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 8,
  },
  imageThumb: {
    width: 90,
    height: 90,
    borderRadius: RADIUS.md,
    position: "relative",
  },
  thumbImage: {
    width: 90,
    height: 90,
    borderRadius: RADIUS.md,
    resizeMode: "cover",
  },
  removeImageBtn: {
    position: "absolute",
    top: -8,
    right: -8,
  },
  addImageBtn: {
    width: 90,
    height: 90,
    borderRadius: RADIUS.md,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderStyle: "dashed",
    backgroundColor: COLORS.white,
    justifyContent: "center",
    alignItems: "center",
    gap: 4,
  },
  addImageText: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.muted,
    fontWeight: "600",
  },
  photoHint: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.muted,
    marginBottom: 20,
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
  roomTypeCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
    marginBottom: 12,
  },
  roomTypeHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  roomTypeNumber: {
    fontSize: FONT_SIZE.sm,
    fontWeight: "700",
    color: COLORS.dark,
  },
  roomTypeInput: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: FONT_SIZE.md,
    color: COLORS.dark,
  },
  addRoomTypeBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    borderStyle: "dashed",
    marginBottom: 24,
  },
  addRoomTypeBtnText: {
    color: COLORS.primary,
    fontWeight: "700",
    fontSize: FONT_SIZE.md,
  },
  submitBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: RADIUS.lg,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    marginBottom: 12,
  },
  submitBtnDisabled: {
    opacity: 0.7,
  },
  submitBtnText: {
    color: COLORS.white,
    fontSize: FONT_SIZE.md,
    fontWeight: "700",
  },
  approvalNote: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.muted,
    textAlign: "center",
    lineHeight: 20,
  },
})