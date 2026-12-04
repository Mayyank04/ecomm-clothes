"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { ShoppingBag, Check, Loader2 } from "lucide-react"
import { toast } from "@/components/ui/use-toast"

interface AddToCartButtonProps {
  productId: string
  variantId: string | undefined
  quantity: number
  disabled?: boolean
  className?: string
}

export function AddToCartButton({
  productId,
  variantId,
  quantity,
  disabled = false,
  className,
}: AddToCartButtonProps) {
  const [loading, setLoading] = useState(false)
  const [added, setAdded] = useState(false)

  const supabase = createClient()

  const handleAddToCart = async () => {
    if (!variantId || loading) return

    setLoading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        // Store in localStorage for guest cart
        const guestCart = JSON.parse(localStorage.getItem("guest_cart") || "[]")
        const existingIndex = guestCart.findIndex((item: any) => item.variantId === variantId)

        if (existingIndex >= 0) {
          guestCart[existingIndex].quantity += quantity
        } else {
          guestCart.push({ variantId, quantity })
        }

        localStorage.setItem("guest_cart", JSON.stringify(guestCart))
        setAdded(true)
        setTimeout(() => setAdded(false), 2000)

        toast({
          title: "Added to cart",
          description: "Item added to your cart.",
        })
        return
      }

      // Check if item already in cart
      const { data: existing } = await supabase
        .from("cart_items")
        .select("id, quantity")
        .eq("user_id", user.id)
        .eq("variant_id", variantId)
        .single()

      if (existing) {
        await supabase
          .from("cart_items")
          .update({ quantity: existing.quantity + quantity })
          .eq("id", existing.id)
      } else {
        await supabase
          .from("cart_items")
          .insert({ user_id: user.id, variant_id: variantId, quantity })
      }

      setAdded(true)
      setTimeout(() => setAdded(false), 2000)

      toast({
        title: "Added to cart",
        description: "Item added to your cart.",
      })
    } catch (error) {
      console.error("Error adding to cart:", error)
      toast({
        title: "Error",
        description: "Failed to add item to cart. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      size="lg"
      className={className}
      onClick={handleAddToCart}
      disabled={disabled || loading || !variantId}
    >
      {loading ? (
        <>
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          Adding...
        </>
      ) : added ? (
        <>
          <Check className="mr-2 h-5 w-5" />
          Added to Cart
        </>
      ) : (
        <>
          <ShoppingBag className="mr-2 h-5 w-5" />
          Add to Cart
        </>
      )}
    </Button>
  )
}