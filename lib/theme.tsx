import React, { createContext, useContext, useState } from "react"
import { useColorScheme } from "react-native"

interface ThemeContextType {
  isDark: boolean
  toggleTheme: () => void
  colors: typeof lightColors
}

const lightColors = {
  primary: "#1D9E75",
  primaryLight: "#E1F5EE",
  dark: "#1A1A1A",
  muted: "#6B7280",
  background: "#F8F8F5",
  white: "#FFFFFF",
  border: "#E5E7EB",
  danger: "#E24B4A",
  card: "#FFFFFF",
  text: "#1A1A1A",
  subtext: "#6B7280",
  tabBar: "#FFFFFF",
  header: "#FFFFFF",
  input: "#FFFFFF",
  inputBackground: "#F8F8F5",
}

const darkColors = {
  primary: "#1D9E75",
  primaryLight: "#0D3D2E",
  dark: "#F8F8F5",
  muted: "#9CA3AF",
  background: "#0F0F0F",
  white: "#1A1A1A",
  border: "#2D2D2D",
  danger: "#E24B4A",
  card: "#1A1A1A",
  text: "#F8F8F5",
  subtext: "#9CA3AF",
  tabBar: "#1A1A1A",
  header: "#1A1A1A",
  input: "#1A1A1A",
  inputBackground: "#0F0F0F",
}

const ThemeContext = createContext<ThemeContextType>({
  isDark: false,
  toggleTheme: () => {},
  colors: lightColors,
})

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme()
  const [isDark, setIsDark] = useState(systemScheme === "dark")

  function toggleTheme() {
    setIsDark((prev) => !prev)
  }

  const colors = isDark ? darkColors : lightColors

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme, colors }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  return useContext(ThemeContext)
}

export { darkColors, lightColors }
