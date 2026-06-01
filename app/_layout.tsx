import AsyncStorage from "@react-native-async-storage/async-storage"
import { Stack, useRouter } from "expo-router"
import { StatusBar } from "expo-status-bar"
import { useEffect, useState } from "react"
import { ThemeProvider, useTheme } from "../lib/theme"

function RootLayoutInner() {
  const { isDark } = useTheme()
  const router = useRouter()
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    checkOnboarding()
  }, [])

  async function checkOnboarding() {
    try {
      const onboarded = await AsyncStorage.getItem("onboarded")
      if (!onboarded) {
        router.replace("/onboarding")
      }
      setChecked(true)
    } catch (err) {
      setChecked(true)
    }
  }

  return (
    <>
      <StatusBar style={isDark ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  )
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <RootLayoutInner />
    </ThemeProvider>
  )
}