"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { Star, Loader2, Send, CheckCircle } from "lucide-react"
import { formatDate, cn } from "@/lib/utils"
import { toast } from "@/components/ui/use-toast"

interface Review {
  id: string
  rating: number
  title: string | null
  content: string
  is_verified_purchase: boolean
  helpful_count: number
  created_at: string
  profiles: {
    full_name: string | null
    avatar_url: string | null
  }
}

interface ProductReviewsProps {
  productId: string
  initialReviews: Review[]
  avgRating: number
  reviewCount: number
  loading: boolean
}

export function ProductReviews({ productId, initialReviews, avgRating, reviewCount, loading }: ProductReviewsProps) {
  const [reviews, setReviews] = useState<Review[]>(initialReviews)
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    rating: 0,
    title: "",
    content: "",
  })

  const supabase = createClient()

  useEffect(() => {
    setReviews(initialReviews)
  }, [initialReviews])

  const handleRatingChange = (rating: number) => {
    setFormData(prev => ({ ...prev, rating }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.rating || !formData.content.trim()) return

    setSubmitting(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        toast({ title: "Sign in required", description: "Please sign in to write a review", variant: "destructive" })
        return
      }

      const { error } = await supabase
        .from("reviews")
        .insert({
          product_id: productId,
          user_id: user.id,
          rating: formData.rating,
          title: formData.title || null,
          content: formData.content,
        })

      if (error) throw error

      toast({ title: "Review submitted", description: "Thank you for your review!" })
      setShowForm(false)
      setFormData({ rating: 0, title: "", content: "" })

      // Refresh reviews
      const { data } = await supabase
        .from("reviews")
        .select(`
          *,
          profiles(full_name, avatar_url)
        `)
        .eq("product_id", productId)
        .eq("is_approved", true)
        .order("created_at", { ascending: false })
        .limit(10)

      if (data) setReviews(data)
    } catch (error) {
      toast({ title: "Error", description: "Failed to submit review", variant: "destructive" })
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="animate-pulse space-y-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-muted rounded-full" />
              <div className="space-y-2">
                <div className="h-4 bg-muted rounded w-1/4" />
                <div className="h-4 bg-muted rounded w-1/2" />
              </div>
            </div>
            <div className="h-12 bg-muted rounded" />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Rating Summary */}
      <div className="flex flex-col md:flex-row gap-8 items-start md:items-center">
        <div className="text-center md:min-w-[150px]">
          <p className="text-5xl font-bold">{avgRating.toFixed(1)}</p>
          <div className="flex items-center justify-center gap-1 mt-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={cn(
                  "h-6 w-6",
                  star <= Math.round(avgRating)
                    ? "fill-yellow-400 text-yellow-400"
                    : "text-muted-foreground"
                )}
              />
            ))}
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            Based on {reviewCount} {reviewCount === 1 ? "review" : "reviews"}
          </p>
        </div>

        <div className="flex-1 space-y-3">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = reviews.filter(r => r.rating === star).length
            const percentage = reviewCount > 0 ? (count / reviewCount) * 100 : 0
            return (
              <div key={star} className="flex items-center gap-3">
                <span className="text-sm text-muted-foreground w-8">{star}★</span>
                <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-yellow-400 transition-all duration-500"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <span className="text-sm text-muted-foreground w-12 text-right">{count}</span>
              </div>
            )
          })}
        </div>

        <Button variant="outline" onClick={() => setShowForm(!showForm)} className="w-full md:w-auto">
          {showForm ? "Cancel" : "Write a Review"}
        </Button>
      </div>

      {/* Write Review Form */}
      {showForm && (
        <Card className="border-primary">
          <CardHeader>
            <CardTitle>Write a Review</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label className="block mb-2">Your Rating *</Label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => handleRatingChange(star)}
                      className={cn(
                        "p-2 rounded-lg transition-colors",
                        formData.rating >= star
                          ? "bg-yellow-100 text-yellow-600"
                          : "hover:bg-muted"
                      )}
                      aria-label={`${star} star${star > 1 ? "s" : ""}`}
                    >
                      <Star className={cn("h-6 w-6", formData.rating >= star ? "fill-current" : "")} />
                    </button>
                  ))}
                </div>
                {!formData.rating && <p className="text-sm text-destructive mt-1">Please select a rating</p>}
              </div>

              <div>
                <Label htmlFor="title">Review Title (optional)</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Summarize your experience"
                />
              </div>

              <div>
                <Label htmlFor="content">Your Review *</Label>
                <Textarea
                  id="content"
                  value={formData.content}
                  onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                  placeholder="Share your experience with this product..."
                  className="min-h-[120px]"
                  required
                />
              </div>

              <div className="flex gap-3">
                <Button type="submit" disabled={submitting || !formData.rating}>
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send className="mr-2 h-4 w-4" />
                      Submit Review
                    </>
                  )}
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Reviews List */}
      <div className="space-y-6">
        {reviews.length === 0 ? (
          <div className="text-center py-12">
            <Star className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-semibold mb-2">No reviews yet</h3>
            <p className="text-muted-foreground">Be the first to review this product!</p>
          </div>
        ) : (
          reviews.map((review) => (
            <article key={review.id} className="space-y-3 p-4 border rounded-lg">
              <div className="flex items-start gap-4">
                <Avatar className="h-10 w-10 flex-shrink-0">
                  <AvatarImage src={review.profiles?.avatar_url || ""} alt={review.profiles?.full_name || "User"} />
                  <AvatarFallback>
                    {review.profiles?.full_name?.[0]?.toUpperCase() || "U"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <p className="font-medium">{review.profiles?.full_name || "Anonymous"}</p>
                    {review.is_verified_purchase && (
                      <span className="px-2 py-0.5 bg-green-100 text-green-800 text-xs rounded-full">
                        Verified Purchase
                      </span>
                    )}
                    <span className="text-sm text-muted-foreground">{formatDate(review.created_at)}</span>
                  </div>
                  <div className="flex items-center gap-1 mt-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={cn(
                          "h-5 w-5",
                          star <= review.rating
                            ? "fill-yellow-400 text-yellow-400"
                            : "text-muted-foreground"
                        )}
                      />
                    ))}
                  </div>
                  {review.title && (
                    <p className="font-medium mt-2">{review.title}</p>
                  )}
                  <p className="mt-2 whitespace-pre-wrap">{review.content}</p>
                  <div className="flex items-center gap-4 pt-2 border-t">
                    <button className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">
                      <span>{review.helpful_count}</span> Helpful
                    </button>
                    <button className="text-sm text-muted-foreground hover:text-foreground">Report</button>
                  </div>
                </div>
              </div>
              <Separator />
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}