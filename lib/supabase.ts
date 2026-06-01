import AsyncStorage from "@react-native-async-storage/async-storage"
import { createClient } from "@supabase/supabase-js"
import { Platform } from "react-native"

const SUPABASE_URL = "https://yywihupmghkhzqcsdtlf.supabase.co"
const SUPABASE_ANON_KEY = "sb_publishable_tLrGzUXtA9MLiBi3d9DPzA_TEe_1UZS"

const authStorage = Platform.OS === "web" ? undefined : AsyncStorage

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: authStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: Platform.OS === "web",
  },
})