import { useEffect, useState } from "react"
import { supabase } from "../lib/supabase"
import { Hostel } from "../types/database"

const KAMPALA_AREAS = [
  "Makerere", "Wandegeya", "Kikoni", "Ntinda",
  "Kalerwe", "Bwaise", "Katanga", "Mulago", "Naguru", "Nakawa",
]

const CITY_AREAS: Record<string, string[]> = {
  "Entebbe": ["Entebbe", "Entebbe Town"],
  "Jinja": ["Jinja", "Jinja Town", "Walukuba"],
  "Mbarara": ["Mbarara", "Kakoba", "Ruharo"],
  "Gulu": ["Gulu"],
  "Mukono": ["Mukono"],
  "Masaka": ["Masaka"],
}

export function useHostels(area?: string) {
  const [hostels, setHostels] = useState<Hostel[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchHostels()
  }, [area])

  async function fetchHostels() {
    setLoading(true)
    setError(null)

    let query = supabase
      .from("hostels")
      .select(`*, hostel_images(*), amenities(*)`)
      .eq("is_approved", true)
      .order("is_featured", { ascending: false })

    if (area && area !== "all") {
      // check if it's a specific Kampala area
      if (KAMPALA_AREAS.includes(area)) {
        query = query.eq("area", area)
      }
      // check if it's a city name
      else if (CITY_AREAS[area]) {
        query = query.in("area", CITY_AREAS[area])
      }
      // otherwise filter by the value directly
      else {
        query = query.eq("area", area)
      }
    }

    const { data, error } = await query

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    setHostels(data ?? [])
    setLoading(false)
  }

  return { hostels, loading, error, refetch: fetchHostels }
}