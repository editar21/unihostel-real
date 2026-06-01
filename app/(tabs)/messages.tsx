import { Ionicons } from "@expo/vector-icons"
import { useRouter } from "expo-router"
import React, { useEffect, useState } from "react"
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { COLORS, FONT_SIZE, RADIUS } from "../../constants/theme"
import { supabase } from "../../lib/supabase"

interface Conversation {
  hostel_id: string
  hostel_name: string
  last_message: string
  last_message_time: string
  is_read: boolean
  unread_count: number
}

export default function MessagesScreen() {
  const router = useRouter()
  const [conversations, setConversations] = useState<Conversation[]>([])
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
    fetchConversations()
  }, [currentUserId])

  async function fetchConversations() {
    setLoading(true)

    const { data: messages } = await supabase
      .from("messages")
      .select(`
        id,
        hostel_id,
        sender_id,
        receiver_id,
        body,
        is_read,
        created_at,
        hostels (name)
      `)
      .or(
        `sender_id.eq.${currentUserId},receiver_id.eq.${currentUserId}`
      )
      .order("created_at", { ascending: false })

    if (!messages) {
      setLoading(false)
      return
    }

    const seen = new Set<string>()
    const convos: Conversation[] = []

    for (const msg of messages) {
      if (seen.has(msg.hostel_id)) continue
      seen.add(msg.hostel_id)

      const hostel = msg.hostels as any
      const isMe = msg.sender_id === currentUserId

      // count unread
      const unread = messages.filter(
        (m) =>
          m.hostel_id === msg.hostel_id &&
          m.receiver_id === currentUserId &&
          !m.is_read
      ).length

      convos.push({
        hostel_id: msg.hostel_id,
        hostel_name: hostel?.name ?? "Unknown Hostel",
        last_message: isMe ? `You: ${msg.body}` : msg.body,
        last_message_time: msg.created_at,
        is_read: msg.is_read,
        unread_count: unread,
      })
    }

    setConversations(convos)
    setLoading(false)
  }

  function formatTime(dateStr: string) {
    const date = new Date(dateStr)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 1) return "Just now"
    if (minutes < 60) return `${minutes}m`
    if (hours < 24) return `${hours}h`
    if (days === 1) return "Yesterday"
    return date.toLocaleDateString("en-UG", {
      day: "numeric",
      month: "short",
    })
  }

  function getInitials(name: string) {
    return name
      .split(" ")
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  function getAvatarColor(name: string) {
    const colors = [
      "#1D9E75", "#6366F1", "#F59E0B",
      "#EF4444", "#8B5CF6", "#EC4899",
    ]
    const index = name.charCodeAt(0) % colors.length
    return colors[index]
  }

  // not logged in
  if (!currentUserId && !loading) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.header}>
          <Text style={styles.title}>Messages</Text>
        </View>
        <View style={styles.authPrompt}>
          <Ionicons
            name="chatbubbles-outline"
            size={48}
            color={COLORS.muted}
          />
          <Text style={styles.authPromptTitle}>Sign in to see messages</Text>
          <Text style={styles.authPromptSub}>
            Create an account to chat with hostel owners
          </Text>
          <TouchableOpacity
            style={styles.authBtn}
            onPress={() => router.push("/(auth)/login")}
          >
            <Text style={styles.authBtnText}>Sign In</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.authBtnOutline}
            onPress={() => router.push("/(auth)/register")}
          >
            <Text style={styles.authBtnOutlineText}>Create Account</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Messages</Text>
        {conversations.length > 0 && (
          <View style={styles.countBadge}>
            <Text style={styles.countBadgeText}>
              {conversations.length}
            </Text>
          </View>
        )}
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : conversations.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIconBox}>
            <Ionicons
              name="chatbubbles-outline"
              size={36}
              color={COLORS.primary}
            />
          </View>
          <Text style={styles.emptyTitle}>No conversations yet</Text>
          <Text style={styles.emptySub}>
            Browse hostels and tap "Chat with Owner" to start a
            conversation
          </Text>
          <TouchableOpacity
            style={styles.browseBtn}
            onPress={() => router.push("/(tabs)")}
          >
            <Text style={styles.browseBtnText}>Browse Hostels</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={(item) => item.hostel_id}
          showsVerticalScrollIndicator={false}
          onRefresh={fetchConversations}
          refreshing={loading}
          ItemSeparatorComponent={() => (
            <View style={styles.separator} />
          )}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.conversationCard}
              onPress={() =>
                router.push(`/chat/${item.hostel_id}` as any)
              }
              activeOpacity={0.7}
            >
              {/* Avatar with initials */}
              <View
                style={[
                  styles.avatar,
                  {
                    backgroundColor: getAvatarColor(item.hostel_name),
                  },
                ]}
              >
                <Text style={styles.avatarText}>
                  {getInitials(item.hostel_name)}
                </Text>
              </View>

              {/* Content */}
              <View style={styles.conversationContent}>
                <View style={styles.conversationTop}>
                  <Text
                    style={[
                      styles.conversationName,
                      item.unread_count > 0 && styles.conversationNameUnread,
                    ]}
                    numberOfLines={1}
                  >
                    {item.hostel_name}
                  </Text>
                  <Text style={styles.conversationTime}>
                    {formatTime(item.last_message_time)}
                  </Text>
                </View>
                <View style={styles.conversationBottom}>
                  <Text
                    style={[
                      styles.conversationLastMsg,
                      item.unread_count > 0 &&
                        styles.conversationLastMsgUnread,
                    ]}
                    numberOfLines={1}
                  >
                    {item.last_message}
                  </Text>
                  {item.unread_count > 0 && (
                    <View style={styles.unreadBadge}>
                      <Text style={styles.unreadBadgeText}>
                        {item.unread_count}
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: COLORS.dark,
    letterSpacing: -0.3,
  },
  countBadge: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  countBadgeText: {
    color: COLORS.white,
    fontSize: FONT_SIZE.xs,
    fontWeight: "700",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  authPrompt: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    gap: 12,
  },
  authPromptTitle: {
    fontSize: FONT_SIZE.xl,
    fontWeight: "800",
    color: COLORS.dark,
  },
  authPromptSub: {
    fontSize: FONT_SIZE.md,
    color: COLORS.muted,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 8,
  },
  authBtn: {
    backgroundColor: COLORS.primary,
    width: "100%",
    paddingVertical: 16,
    borderRadius: RADIUS.lg,
    alignItems: "center",
  },
  authBtnText: {
    color: COLORS.white,
    fontSize: FONT_SIZE.md,
    fontWeight: "700",
  },
  authBtnOutline: {
    width: "100%",
    paddingVertical: 16,
    borderRadius: RADIUS.lg,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },
  authBtnOutlineText: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.md,
    fontWeight: "700",
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    gap: 10,
  },
  emptyIconBox: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.primaryLight,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: "700",
    color: COLORS.dark,
  },
  emptySub: {
    fontSize: FONT_SIZE.md,
    color: COLORS.muted,
    textAlign: "center",
    lineHeight: 22,
  },
  browseBtn: {
    marginTop: 8,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: RADIUS.lg,
  },
  browseBtnText: {
    color: COLORS.white,
    fontWeight: "700",
    fontSize: FONT_SIZE.md,
  },
  separator: {
    height: 1,
    backgroundColor: COLORS.border,
    marginLeft: 78,
  },
  conversationCard: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: COLORS.white,
    gap: 12,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    color: COLORS.white,
    fontWeight: "800",
    fontSize: FONT_SIZE.md,
  },
  conversationContent: {
    flex: 1,
    gap: 4,
  },
  conversationTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  conversationName: {
    fontSize: FONT_SIZE.md,
    fontWeight: "600",
    color: COLORS.dark,
    flex: 1,
  },
  conversationNameUnread: {
    fontWeight: "800",
  },
  conversationTime: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.muted,
  },
  conversationBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  conversationLastMsg: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.muted,
    flex: 1,
  },
  conversationLastMsgUnread: {
    color: COLORS.dark,
    fontWeight: "600",
  },
  unreadBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  unreadBadgeText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: "700",
  },
})