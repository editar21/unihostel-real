import { useEffect, useState } from "react"
import { supabase } from "../lib/supabase"
import { Message } from "../types/database"

export function useMessages(hostelId: string, ownerId: string) {
  const [messages, setMessages] = useState<Message[]>([])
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
    if (!currentUserId || !hostelId) return

    fetchMessages()

    const channel = supabase
      .channel(`chat:${hostelId}:${currentUserId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `hostel_id=eq.${hostelId}`,
        },
        (payload) => {
          setMessages((prev) => [...prev, payload.new as Message])
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [currentUserId, hostelId])

  async function fetchMessages() {
    setLoading(true)

    const { data } = await supabase
      .from("messages")
      .select("*")
      .eq("hostel_id", hostelId)
      .order("created_at", { ascending: true })

    setMessages(data ?? [])
    setLoading(false)
  }

  async function sendMessage(body: string) {
    if (!currentUserId || !body.trim() || !hostelId) return

    // insert message
    const { error } = await supabase.from("messages").insert({
      hostel_id: hostelId,
      sender_id: currentUserId,
      receiver_id: ownerId,
      body: body.trim(),
    })

    if (error) {
      console.log("Send error:", error.message)
      return
    }

    // send push notification to receiver
    if (ownerId) {
      try {
        // get receiver push token
        const { data: ownerData } = await supabase
          .from("users")
          .select("push_token, full_name")
          .eq("id", ownerId)
          .single()

        // get sender name
        const { data: senderData } = await supabase
          .from("users")
          .select("full_name")
          .eq("id", currentUserId)
          .single()

        // send notification if owner has token
        if (ownerData?.push_token) {
          await fetch("https://exp.host/--/api/v2/push/send", {
            method: "POST",
            headers: {
              Accept: "application/json",
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              to: ownerData.push_token,
              sound: "default",
              title: `New message from ${senderData?.full_name ?? "Student"}`,
              body: body.trim(),
              data: { hostelId },
            }),
          })
        }
      } catch (err) {
        console.log("Notification error:", err)
      }
    }
  }

  return { messages, loading, currentUserId, sendMessage }
}