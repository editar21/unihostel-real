import { useEffect, useState } from "react"
import { supabase } from "../lib/supabase"
import { Hostel } from "../types/database"

export function useSaved() {
  const [saved, setSaved] = useState<Hostel[]>([])
  const [loading, setLoading] = useState(true)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setCurrentUserId(session.user.id)
      } else {
        setLoading(false)
      }
    })
  }, [])

  useEffect(() => {
    if (!currentUserId) return
    fetchSaved()
  }, [currentUserId])

  async function fetchSaved() {
    setLoading(true)

    const { data } = await supabase
      .from("saved_hostels")
      .select(`
        hostel_id,
        hostels (
          *,
          hostel_images(*),
          amenities(*)
        )
      `)
      .eq("student_id", currentUserId)

    const hostels = data
      ?.map((row: any) => row.hostels)
      .filter(Boolean) ?? []

    setSaved(hostels)
    setLoading(false)
  }

  async function toggleSave(hostelId: string) {
    if (!currentUserId) return false

    const isSaved = saved.some((h) => h.id === hostelId)

    if (isSaved) {
      await supabase
        .from("saved_hostels")
        .delete()
        .eq("student_id", currentUserId)
        .eq("hostel_id", hostelId)

      setSaved((prev) => prev.filter((h) => h.id !== hostelId))
    } else {
      await supabase
        .from("saved_hostels")
        .insert({
          student_id: currentUserId,
          hostel_id: hostelId,
        })

      fetchSaved()
    }

    return !isSaved
  }

  function isSaved(hostelId: string) {
    return saved.some((h) => h.id === hostelId)
  }

  return { saved, loading, currentUserId, toggleSave, isSaved, refetch: fetchSaved }
}