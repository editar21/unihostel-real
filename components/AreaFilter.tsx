import React from "react"
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native"
import { AREAS } from "../constants/areas"
import { COLORS, FONT_SIZE, RADIUS } from "../constants/theme"

interface Props {
  selected: string
  onSelect: (value: string) => void
}

export default function AreaFilter({ selected, onSelect }: Props) {
  return (
    <View style={styles.wrapper}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        {AREAS.map((area) => {
          const isActive = selected === area.value
          return (
            <TouchableOpacity
              key={area.value}
              onPress={() => onSelect(area.value)}
              style={[styles.pill, isActive && styles.pillActive]}
              activeOpacity={0.8}
            >
              <Text style={[styles.pillText, isActive && styles.pillTextActive]}>
                {area.label}
              </Text>
            </TouchableOpacity>
          )
        })}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    marginVertical: 12,
  },
  container: {
    paddingHorizontal: 16,
    gap: 8,
    flexDirection: "row",
  },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: RADIUS.xl,
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.border,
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
  pillTextActive: {
    color: COLORS.white,
  },
})