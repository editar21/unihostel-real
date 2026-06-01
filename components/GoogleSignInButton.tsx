import { useRouter } from "expo-router"
import * as WebBrowser from "expo-web-browser"
import React, { useState } from "react"
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native"
import { FONT_SIZE, RADIUS } from "../constants/theme"
import { supabase } from "../lib/supabase"
import { useTheme } from "../lib/theme"

WebBrowser.maybeCompleteAuthSession()

export default function GoogleSignInButton() {
  const router = useRouter()
  const { colors } = useTheme()
  const [loading, setLoading] = useState(false)

  async function handleGoogleSignIn() {
    setLoading(true)
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: "unihostel://",
          skipBrowserRedirect: true,
        },
      })

      if (error) {
        console.log("Google sign in error:", error.message)
        setLoading(false)
        return
      }

      if (data?.url) {
        const result = await WebBrowser.openAuthSessionAsync(
          data.url,
          "unihostel://"
        )

        if (result.type === "success") {
          const url = result.url
          const params = new URLSearchParams(url.split("#")[1])
          const accessToken = params.get("access_token")
          const refreshToken = params.get("refresh_token")

          if (accessToken && refreshToken) {
            await supabase.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken,
            })
            router.replace("/(tabs)")
          }
        }
      }
    } catch (err) {
      console.log("Error:", err)
    }
    setLoading(false)
  }

  return (
    <TouchableOpacity
      style={[
        styles.btn,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
        },
      ]}
      onPress={handleGoogleSignIn}
      disabled={loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator size="small" color={colors.primary} />
      ) : (
        <>
          <View style={styles.googleIcon}>
            <Text style={styles.googleIconText}>G</Text>
          </View>
          <Text style={[styles.btnText, { color: colors.text }]}>
            Continue with Google
          </Text>
        </>
      )}
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    gap: 12,
    width: "100%",
  },
  googleIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#4285F4",
    justifyContent: "center",
    alignItems: "center",
  },
  googleIconText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 14,
  },
  btnText: {
    fontSize: FONT_SIZE.md,
    fontWeight: "600",
  },
})