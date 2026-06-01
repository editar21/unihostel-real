import { Ionicons } from "@expo/vector-icons"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { useRouter } from "expo-router"
import React, { useState } from "react"
import {
    Dimensions,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { COLORS, FONT_SIZE, RADIUS } from "../constants/theme"

const { width } = Dimensions.get("window")

const SLIDES = [
  {
    id: "1",
    icon: "home",
    title: "Find Your Student Home",
    subtitle:
      "Browse hundreds of verified hostels near Makerere, MUBS, UCU,Ishaka and many others in Uganda",
    color: "#1D9E75",
  },
  {
    id: "2",
    icon: "chatbubbles",
    title: "Chat with Owners Directly",
    subtitle:
      "Message hostel owners instantly, ask questions and book your room without any middleman",
    color: "#6366F1",
  },
  {
    id: "3",
    icon: "shield-checkmark",
    title: "Verified & Trusted Listings",
    subtitle:
      "Every hostel is reviewed by our team so you only see real, quality accommodation",
    color: "#F59E0B",
  },
]

export default function OnboardingScreen() {
  const router = useRouter()
  const [currentIndex, setCurrentIndex] = useState(0)

  async function handleFinish() {
    await AsyncStorage.setItem("onboarded", "true")
    router.replace("/(tabs)")
  }

  function handleNext() {
    if (currentIndex < SLIDES.length - 1) {
      setCurrentIndex(currentIndex + 1)
    } else {
      handleFinish()
    }
  }

  const slide = SLIDES[currentIndex]

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <View style={styles.skipRow}>
        <TouchableOpacity onPress={handleFinish}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      </View>

      {/* Slide content */}
      <View style={styles.slideContainer}>
        <View style={[styles.iconBox, { backgroundColor: slide.color }]}>
          <Ionicons name={slide.icon as any} size={64} color="#FFFFFF" />
        </View>
        <Text style={styles.title}>{slide.title}</Text>
        <Text style={styles.subtitle}>{slide.subtitle}</Text>
      </View>

      {/* Dots */}
      <View style={styles.dotsRow}>
        {SLIDES.map((_, index) => (
          <View
            key={index}
            style={[
              styles.dot,
              currentIndex === index && styles.dotActive,
              currentIndex === index && { backgroundColor: slide.color },
            ]}
          />
        ))}
      </View>

      {/* Button */}
      <View style={styles.btnContainer}>
        <TouchableOpacity
          style={[styles.nextBtn, { backgroundColor: slide.color }]}
          onPress={handleNext}
          activeOpacity={0.9}
        >
          <Text style={styles.nextBtnText}>
            {currentIndex === SLIDES.length - 1 ? "Get Started" : "Next"}
          </Text>
          <Ionicons
            name={
              currentIndex === SLIDES.length - 1
                ? "checkmark"
                : "arrow-forward"
            }
            size={20}
            color="#FFFFFF"
          />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  skipRow: {
    alignItems: "flex-end",
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  skipText: {
    fontSize: FONT_SIZE.md,
    color: COLORS.muted,
    fontWeight: "600",
  },
  slideContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    gap: 24,
  },
  iconBox: {
    width: 140,
    height: 140,
    borderRadius: 70,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  title: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: "800",
    color: COLORS.dark,
    textAlign: "center",
    lineHeight: 32,
  },
  subtitle: {
    fontSize: FONT_SIZE.md,
    color: COLORS.muted,
    textAlign: "center",
    lineHeight: 24,
  },
  dotsRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    paddingBottom: 32,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.border,
  },
  dotActive: {
    width: 24,
  },
  btnContainer: {
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  nextBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: RADIUS.lg,
    gap: 8,
  },
  nextBtnText: {
    color: "#FFFFFF",
    fontSize: FONT_SIZE.md,
    fontWeight: "700",
  },
})