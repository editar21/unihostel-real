import { Ionicons } from "@expo/vector-icons"
import { useRouter } from "expo-router"
import React, { useState } from "react"
import {
    ActivityIndicator,
    Alert,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native"
import { COLORS, FONT_SIZE, RADIUS } from "../constants/theme"
import { useReviews } from "../hooks/useReviews"
import StarRating from "./StarRating"

interface Props {
  hostelId: string
}

export default function ReviewsSection({ hostelId }: Props) {
  const router = useRouter()
  const {
    reviews,
    loading,
    averageRating,
    hasReviewed,
    currentUserId,
    submitReview,
    deleteReview,
  } = useReviews(hostelId)

  const [selectedRating, setSelectedRating] = useState(0)
  const [comment, setComment] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [showForm, setShowForm] = useState(false)

  async function handleSubmit() {
    if (selectedRating === 0) {
      Alert.alert("Rating required", "Please select a star rating")
      return
    }

    setSubmitting(true)
    const success = await submitReview(selectedRating, comment)
    setSubmitting(false)

    if (success) {
      setSelectedRating(0)
      setComment("")
      setShowForm(false)
    } else {
      Alert.alert("Error", "Could not submit review. Please try again.")
    }
  }

  function handleDelete(reviewId: string) {
    Alert.alert(
      "Delete Review",
      "Are you sure you want to delete your review?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteReview(reviewId),
        },
      ]
    )
  }

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString("en-UG", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
  }

  return (
    <View style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.sectionTitle}>Reviews</Text>
        {reviews.length > 0 && (
          <View style={styles.avgRow}>
            <StarRating rating={averageRating} size={16} />
            <Text style={styles.avgText}>
              {averageRating} ({reviews.length})
            </Text>
          </View>
        )}
      </View>

      {/* Write review button */}
      {!hasReviewed && currentUserId && !showForm && (
        <TouchableOpacity
          style={styles.writeReviewBtn}
          onPress={() => setShowForm(true)}
          activeOpacity={0.8}
        >
          <Ionicons name="star-outline" size={18} color={COLORS.primary} />
          <Text style={styles.writeReviewBtnText}>Write a Review</Text>
        </TouchableOpacity>
      )}

      {/* Not logged in prompt */}
      {!currentUserId && (
        <TouchableOpacity
          style={styles.loginPrompt}
          onPress={() => router.push("/(auth)/login")}
        >
          <Text style={styles.loginPromptText}>
            Sign in to leave a review
          </Text>
          <Ionicons
            name="chevron-forward"
            size={16}
            color={COLORS.primary}
          />
        </TouchableOpacity>
      )}

      {/* Review form */}
      {showForm && !hasReviewed && (
        <View style={styles.reviewForm}>
          <Text style={styles.formLabel}>Your rating</Text>
          <StarRating
            rating={selectedRating}
            size={32}
            interactive
            onRate={setSelectedRating}
          />
          <Text style={styles.formLabel}>Your comment (optional)</Text>
          <TextInput
            style={styles.commentInput}
            placeholder="Share your experience..."
            placeholderTextColor={COLORS.muted}
            value={comment}
            onChangeText={setComment}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />
          <View style={styles.formButtons}>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => {
                setShowForm(false)
                setSelectedRating(0)
                setComment("")
              }}
            >
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.submitBtn,
                submitting && styles.submitBtnDisabled,
              ]}
              onPress={handleSubmit}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator size="small" color={COLORS.white} />
              ) : (
                <Text style={styles.submitBtnText}>Submit</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Loading */}
      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={COLORS.primary} />
        </View>
      )}

      {/* Empty state */}
      {!loading && reviews.length === 0 && (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>
            No reviews yet. Be the first to review!
          </Text>
        </View>
      )}

      {/* Reviews list */}
      {!loading &&
        reviews.map((review) => (
          <View key={review.id} style={styles.reviewCard}>
            <View style={styles.reviewHeader}>
              <View style={styles.reviewAvatar}>
                <Ionicons name="person" size={16} color={COLORS.white} />
              </View>
              <View style={styles.reviewMeta}>
                <Text style={styles.reviewerName}>
                  {review.users?.full_name ?? "Student"}
                </Text>
                <Text style={styles.reviewDate}>
                  {formatDate(review.created_at)}
                </Text>
              </View>
              {review.student_id === currentUserId && (
                <TouchableOpacity
                  onPress={() => handleDelete(review.id)}
                  style={styles.deleteBtn}
                >
                  <Ionicons
                    name="trash-outline"
                    size={16}
                    color={COLORS.danger}
                  />
                </TouchableOpacity>
              )}
            </View>
            <StarRating rating={review.rating} size={14} />
            {review.comment && (
              <Text style={styles.reviewComment}>{review.comment}</Text>
            )}
          </View>
        ))}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: "700",
    color: COLORS.dark,
  },
  avgRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  avgText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: "700",
    color: COLORS.dark,
  },
  writeReviewBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  writeReviewBtnText: {
    color: COLORS.primary,
    fontWeight: "700",
    fontSize: FONT_SIZE.md,
  },
  loginPrompt: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.white,
    padding: 14,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  loginPromptText: {
    fontSize: FONT_SIZE.md,
    color: COLORS.primary,
    fontWeight: "600",
  },
  reviewForm: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  formLabel: {
    fontSize: FONT_SIZE.sm,
    fontWeight: "600",
    color: COLORS.dark,
  },
  commentInput: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: FONT_SIZE.md,
    color: COLORS.dark,
    height: 80,
  },
  formButtons: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: RADIUS.lg,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  cancelBtnText: {
    fontSize: FONT_SIZE.md,
    fontWeight: "600",
    color: COLORS.muted,
  },
  submitBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: RADIUS.lg,
    alignItems: "center",
    backgroundColor: COLORS.primary,
  },
  submitBtnDisabled: {
    opacity: 0.7,
  },
  submitBtnText: {
    fontSize: FONT_SIZE.md,
    fontWeight: "700",
    color: COLORS.white,
  },
  loadingContainer: {
    padding: 24,
    alignItems: "center",
  },
  empty: {
    padding: 16,
    alignItems: "center",
  },
  emptyText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.muted,
    textAlign: "center",
  },
  reviewCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  reviewHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  reviewAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  reviewMeta: {
    flex: 1,
  },
  reviewerName: {
    fontSize: FONT_SIZE.sm,
    fontWeight: "700",
    color: COLORS.dark,
  },
  reviewDate: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.muted,
  },
  deleteBtn: {
    padding: 4,
  },
  reviewComment: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.muted,
    lineHeight: 20,
  },
})