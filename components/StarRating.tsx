import { Ionicons } from "@expo/vector-icons"
import React from "react"
import { StyleSheet, TouchableOpacity, View } from "react-native"

interface Props {
  rating: number
  maxStars?: number
  size?: number
  color?: string
  interactive?: boolean
  onRate?: (rating: number) => void
}

export default function StarRating({
  rating,
  maxStars = 5,
  size = 20,
  color = "#F59E0B",
  interactive = false,
  onRate,
}: Props) {
  return (
    <View style={styles.row}>
      {Array.from({ length: maxStars }, (_, i) => {
        const filled = i < Math.floor(rating)
        return (
          <TouchableOpacity
            key={i}
            onPress={() => interactive && onRate?.(i + 1)}
            disabled={!interactive}
            activeOpacity={0.7}
          >
            <Ionicons
              name={filled ? "star" : "star-outline"}
              size={size}
              color={filled ? color : "#D1D5DB"}
            />
          </TouchableOpacity>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 2,
  },
})