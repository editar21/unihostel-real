import { useEffect, useState } from "react"
import { supabase } from "../lib/supabase"

export interface Review {
  id: string
  hostel_id: string
  student_id: string
  rating: number
  comment: string | null
  created_at: string
  users?: {
    full_name: string
  }
}

export function useReviews(hostelId: string) {
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [averageRating, setAverageRating] = useState(0)
  const [hasReviewed, setHasReviewed] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) setCurrentUserId(session.user.id)
    })
  }, [])

  useEffect(() => {
    if (!hostelId) return
    fetchReviews()
  }, [hostelId, currentUserId])

  async function fetchReviews() {
    setLoading(true)

    const { data } = await supabase
      .from("reviews")
      .select(`
        *,
        users (full_name)
      `)
      .eq("hostel_id", hostelId)
      .order("created_at", { ascending: false })

    const list = data ?? []
    setReviews(list)

    // calculate average
    if (list.length > 0) {
      const avg =
        list.reduce((sum, r) => sum + r.rating, 0) / list.length
      setAverageRating(Math.round(avg * 10) / 10)
    }

    // check if current user already reviewed
    if (currentUserId) {
      setHasReviewed(list.some((r) => r.student_id === currentUserId))
    }

    setLoading(false)
  }

  async function submitReview(rating: number, comment: string) {
    if (!currentUserId) return false

    const { error } = await supabase.from("reviews").insert({
      hostel_id: hostelId,
      student_id: currentUserId,
      rating,
      comment: comment.trim() || null,
    })

    if (error) return false

    fetchReviews()
    return true
  }

  async function deleteReview(reviewId: string) {
    await supabase.from("reviews").delete().eq("id", reviewId)
    fetchReviews()
  }

  return {
    reviews,
    loading,
    averageRating,
    hasReviewed,
    currentUserId,
    submitReview,
    deleteReview,
    refetch: fetchReviews,
  }
}