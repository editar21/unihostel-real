import { Ionicons } from "@expo/vector-icons"
import { useLocalSearchParams, useRouter } from "expo-router"
import React, { useEffect, useRef, useState } from "react"
import {
    ActivityIndicator,
    FlatList,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { COLORS, FONT_SIZE, RADIUS } from "../../constants/theme"
import { useMessages } from "../../hooks/useMessages"
import { supabase } from "../../lib/supabase"
import { Hostel } from "../../types/database"

export default function ChatScreen() {
  const { id } = useLocalSearchParams()
  const hostelId = id as string
  const router = useRouter()
  const [inputText, setInputText] = useState("")
  const [hostel, setHostel] = useState<Hostel | null>(null)
  const flatListRef = useRef<FlatList>(null)

  useEffect(() => {
    if (!hostelId) return
    supabase
      .from("hostels")
      .select("*")
      .eq("id", hostelId)
      .single()
      .then(({ data }) => setHostel(data))
  }, [hostelId])

  const { messages, loading, currentUserId, sendMessage } = useMessages(
    hostelId,
    hostel?.owner_id ?? ""
  )

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true })
      }, 100)
    }
  }, [messages])

  async function handleSend() {
    if (inputText.trim() === "") return
    const text = inputText.trim()
    setInputText("")
    await sendMessage(text)
  }

  function formatTime(dateStr: string) {
    const date = new Date(dateStr)
    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  if (!currentUserId && !loading) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.headerBack}
          >
            <Ionicons name="arrow-back" size={22} color={COLORS.dark} />
          </TouchableOpacity>
          <Text style={styles.headerName}>Chat</Text>
          <View style={{ width: 30 }} />
        </View>
        <View style={styles.authPrompt}>
          <Ionicons name="lock-closed-outline" size={48} color={COLORS.muted} />
          <Text style={styles.authPromptTitle}>Sign in to chat</Text>
          <Text style={styles.authPromptSub}>
            You need an account to message hostel owners
          </Text>
          <TouchableOpacity
            style={styles.authPromptBtn}
            onPress={() => router.push("/(auth)/login")}
          >
            <Text style={styles.authPromptBtnText}>Sign In</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.authPromptBtnOutline}
            onPress={() => router.push("/(auth)/register")}
          >
            <Text style={styles.authPromptBtnOutlineText}>
              Create Account
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.headerBack}
        >
          <Ionicons name="arrow-back" size={22} color={COLORS.dark} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <View style={styles.headerAvatar}>
            <Ionicons name="person" size={18} color={COLORS.white} />
          </View>
          <View>
            <Text style={styles.headerName} numberOfLines={1}>
              {hostel?.name ?? "Loading..."}
            </Text>
            <Text style={styles.headerStatus}>● Online</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.headerCall}>
          <Ionicons name="call-outline" size={22} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={0}
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.messagesList}
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() =>
              flatListRef.current?.scrollToEnd({ animated: false })
            }
            ListEmptyComponent={
              <View style={styles.emptyChat}>
                <Ionicons
                  name="chatbubbles-outline"
                  size={48}
                  color={COLORS.border}
                />
                <Text style={styles.emptyChatText}>No messages yet</Text>
                <Text style={styles.emptyChatSub}>
                  Send a message to start the conversation
                </Text>
              </View>
            }
            renderItem={({ item, index }) => {
              const isMe = item.sender_id === currentUserId
              const prevMsg = messages[index - 1]
              const showTime =
                !prevMsg ||
                new Date(item.created_at).getTime() -
                  new Date(prevMsg.created_at).getTime() >
                  60000 * 5

              return (
                <View>
                  {showTime && (
                    <Text style={styles.timeSeparator}>
                      {formatTime(item.created_at)}
                    </Text>
                  )}
                  <View
                    style={[
                      styles.bubbleRow,
                      isMe ? styles.bubbleRowMe : styles.bubbleRowThem,
                    ]}
                  >
                    <View
                      style={[
                        styles.bubble,
                        isMe ? styles.bubbleMe : styles.bubbleThem,
                      ]}
                    >
                      <Text
                        style={[
                          styles.bubbleText,
                          isMe ? styles.bubbleTextMe : styles.bubbleTextThem,
                        ]}
                      >
                        {item.body}
                      </Text>
                    </View>
                    {isMe && (
                      <Ionicons
                        name={
                          item.is_read
                            ? "checkmark-done"
                            : "checkmark-done-outline"
                        }
                        size={14}
                        color={COLORS.primary}
                        style={styles.readReceipt}
                      />
                    )}
                  </View>
                </View>
              )
            }}
          />
        )}

        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            placeholder="Type a message..."
            placeholderTextColor={COLORS.muted}
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            style={[
              styles.sendBtn,
              inputText.trim() === "" && styles.sendBtnDisabled,
            ]}
            onPress={handleSend}
            disabled={inputText.trim() === ""}
            activeOpacity={0.8}
          >
            <Ionicons name="send" size={18} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 12,
  },
  headerBack: {
    padding: 4,
  },
  headerCenter: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  headerName: {
    fontSize: FONT_SIZE.md,
    fontWeight: "700",
    color: COLORS.dark,
    maxWidth: 180,
  },
  headerStatus: {
    fontSize: FONT_SIZE.xs,
    color: "#22C55E",
    marginTop: 1,
  },
  headerCall: {
    padding: 8,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyChat: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
    gap: 8,
  },
  emptyChatText: {
    fontSize: FONT_SIZE.lg,
    fontWeight: "700",
    color: COLORS.muted,
  },
  emptyChatSub: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.muted,
    textAlign: "center",
    paddingHorizontal: 32,
  },
  messagesList: {
    padding: 16,
    gap: 4,
    flexGrow: 1,
  },
  timeSeparator: {
    textAlign: "center",
    fontSize: FONT_SIZE.xs,
    color: COLORS.muted,
    marginVertical: 12,
  },
  bubbleRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginBottom: 4,
    gap: 4,
  },
  bubbleRowMe: {
    justifyContent: "flex-end",
  },
  bubbleRowThem: {
    justifyContent: "flex-start",
  },
  bubble: {
    maxWidth: "75%",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADIUS.lg,
  },
  bubbleMe: {
    backgroundColor: COLORS.primary,
    borderBottomRightRadius: 4,
  },
  bubbleThem: {
    backgroundColor: COLORS.white,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  bubbleText: {
    fontSize: FONT_SIZE.md,
    lineHeight: 22,
  },
  bubbleTextMe: {
    color: COLORS.white,
  },
  bubbleTextThem: {
    color: COLORS.dark,
  },
  readReceipt: {
    marginBottom: 2,
  },
  inputBar: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: 10,
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.xl,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: FONT_SIZE.md,
    color: COLORS.dark,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    maxHeight: 100,
  },
  sendBtn: {
    backgroundColor: COLORS.primary,
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  sendBtnDisabled: {
    backgroundColor: COLORS.border,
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
  authPromptBtn: {
    backgroundColor: COLORS.primary,
    width: "100%",
    paddingVertical: 16,
    borderRadius: RADIUS.lg,
    alignItems: "center",
  },
  authPromptBtnText: {
    color: COLORS.white,
    fontSize: FONT_SIZE.md,
    fontWeight: "700",
  },
  authPromptBtnOutline: {
    width: "100%",
    paddingVertical: 16,
    borderRadius: RADIUS.lg,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },
  authPromptBtnOutlineText: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.md,
    fontWeight: "700",
  },
})