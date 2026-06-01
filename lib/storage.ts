import * as ImagePicker from "expo-image-picker"
import { Platform } from "react-native"
import { supabase } from "./supabase"

export async function pickAndUploadImage(
  userId: string
): Promise<string | null> {
  // ask permission
  const { status } =
    await ImagePicker.requestMediaLibraryPermissionsAsync()
  if (status !== "granted") {
    alert("Permission to access photos is required")
    return null
  }

  // open image picker
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    aspect: [16, 9],
    quality: 0.8,
  })

  if (result.canceled) return null

  const image = result.assets[0]
  const ext = image.uri.split(".").pop() ?? "jpg"
  const fileName = `${userId}/${Date.now()}.${ext}`

  // web needs different handling
  if (Platform.OS === "web") {
    const response = await fetch(image.uri)
    const blob = await response.blob()

    const { data, error } = await supabase.storage
      .from("hostel-images")
      .upload(fileName, blob, {
        contentType: `image/${ext}`,
        upsert: false,
      })

    if (error) {
      console.log("Upload error:", error.message)
      return null
    }

    const { data: urlData } = supabase.storage
      .from("hostel-images")
      .getPublicUrl(data.path)

    return urlData.publicUrl
  }

  // mobile handling
  const response = await fetch(image.uri)
  const blob = await response.blob()

  const { data, error } = await supabase.storage
    .from("hostel-images")
    .upload(fileName, blob, {
      contentType: `image/${ext}`,
      upsert: false,
    })

  if (error) {
    console.log("Upload error:", error.message)
    return null
  }

  const { data: urlData } = supabase.storage
    .from("hostel-images")
    .getPublicUrl(data.path)

  return urlData.publicUrl
}