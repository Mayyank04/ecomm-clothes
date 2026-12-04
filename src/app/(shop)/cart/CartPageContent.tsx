"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import Image from "next/image"
import Link from "next/link"
import { Plus, Minus, Trash2, Loader2, ArrowLeft, Gift } from "lucide-react"
import { formatPrice, cn } from "@/lib/utils"
import { toast } from "@/components/ui/use-toast"

interface CartItem {
  id: string
  quantity: number
  product_variants: {
    id: string
    size: string
    color: string
    price: number
    compare_at_price: number | null
    stock: number
    sku: string
    products: {
      id: string
      name: string
      slug: string
      product_images: { url: string; alt_text: string }[]
    }
  }
}

interface Coupon {
  id: string
  code: string
  name: string
  type: "percentage" | "fixed_amount" | "free_shipping"
  value: number
  min_order_amount: number
  max_discount_amount: number | null
}

export function CartPageContent() {
  const [items, setItems] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState<string | null>(null)
  const [couponCode, setCouponCode] = useState("")
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null)
  const [couponLoading, setCouponLoading] = useState(false)
  const [guestCart, setGuestCart] = useState<any[]>([])

  const supabase = createClient()

  const fetchCart = async () => {
    setLoading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()

      if (user) {
        const { data, error } = await supabase
          .from("cart_items")
          .select(`
            id,
            quantity,
            product_variants (
              id,
              size,
              color,
              price,
              compare_at_price,
              stock,
              sku,
              products (
                id,
                name,
                slug,
                product_images (url, alt_text)
              )
            )
          `)
          .eq("user_id", user.id)

        if (!error && data) {
          setItems(data as CartItem[])
        }
      } else {
        // Guest cart from localStorage
        const stored = localStorage.getItem("guest_cart")
        if (stored) {
          const parsed = JSON.parse(stored)
          setGuestCart(parsed)

          // Fetch variant details for guest cart items
          if (parsed.length > 0) {
            const variantIds = parsed.map((item: any) => item.variantId)
            const { data } = await supabase
              .from("product_variants")
              .select(`
                id,
                size,
                color,
                price,
                compare_at_price,
                stock,
                sku,
                products (
                  id,
                  name,
                  slug,
                  product_images (url, alt_text)
                )
              `)
              .in("id", variantIds)

            if (data) {
              const mergedItems = parsed.map((item: any) => {
                const variant = data.find((v: any) => v.id === item.variantId)
                return { ...item, product_variants: variant }
              })
              setItems(mergedItems)
            }
          }
        }
      }
    } catch (error) {
      console.error("Error fetching cart:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCart()

    const { data: { subscription } } = supabase
      .channel("cart_changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "cart_items" }, () => {
        fetchCart()
      })
      .subscribe()

    return () => subscription.unsubscribe()
  }, [])

  const updateQuantity = async (itemId: string, newQuantity: number) => {
    setUpdating(itemId)
    try {
      const { data: { user } } = await supabase.auth.getUser()

      if (user) {
        const { error } = await supabase
          .from("cart_items")
          .update({ quantity: newQuantity })
          .eq("id", itemId)

        if (error) throw error
      } else {
        // Update guest cart
        const updated = guestCart.map((item: any) =>
          item.id === itemId ? { ...item, quantity: newQuantity } : item
        )
        localStorage.setItem("guest_cart", JSON.stringify(updated))
        setGuestCart(updated)
      }
    } catch (error) {
      console.error("Error updating quantity:", error)
      toast({ title: "Error", description: "Failed to update quantity", variant: "destructive" })
    } finally {
      setUpdating(null)
      fetchCart()
    }
  }

  const removeItem = async (itemId: string) => {
    setUpdating(itemId)
    try {
      const { data: { user } } = await supabase.auth.getUser()

      if (user) {
        const { error } = await supabase
          .from("cart_items")
          .delete()
          .eq("id", itemId)

        if (error) throw error
      } else {
        const updated = guestCart.filter((item: any) => item.id !== itemId)
        localStorage.setItem("guest_cart", JSON.stringify(updated))
        setGuestCart(updated)
      }
      toast({ title: "Removed", description: "Item removed from cart" })
    } catch (error) {
      console.error("Error removing item:", error)
      toast({ title: "Error", description: "Failed to remove item", variant: "destructive" })
    } finally {
      setUpdating(null)
      fetchCart()
    }
  }

  const applyCoupon = async () => {
    if (!couponCode.trim()) return

    setCouponLoading(true)
    try {
      const { data, error } = await supabase
        .from("coupons")
        .select("*")
        .eq("code", couponCode.toUpperCase())
        .eq("is_active", true)
        .single()

      if (error || !data) {
        toast({ title: "Invalid coupon", description: "This coupon code is not valid", variant: "destructive" })
        return
      }

      const coupon = data as Coupon
      const subtotal = items.reduce((sum, item) => sum + item.product_variants.price * item.quantity, 0)

      if (subtotal < coupon.min_order_amount) {
        toast({ title: "Minimum not met", description: `Minimum order of ${formatPrice(coupon.min_order_amount)} required`, variant: "destructive" })
        return
      }

      setAppliedCoupon(coupon)
      setCouponCode("")
      toast({ title: "Coupon applied", description: `${coupon.name} has been applied` })
    } catch (error) {
      toast({ title: "Error", description: "Failed to apply coupon", variant: "destructive" })
    } finally {
      setCouponLoading(false)
    }
  }

  const removeCoupon = () => {
    setAppliedCoupon(null)
    toast({ title: "Coupon removed" })
  }

  const subtotal = items.reduce((sum, item) => sum + item.product_variants.price * item.quantity, 0)
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)

  let discount = 0
  if (appliedCoupon) {
    if (appliedCoupon.type === "percentage") {
      discount = subtotal * (appliedCoupon.value / 100)
      if (appliedCoupon.max_discount_amount) {
        discount = Math.min(discount, appliedCoupon.max_discount_amount)
      }
    } else if (appliedCoupon.type === "fixed_amount") {
      discount = Math.min(appliedCoupon.value, subtotal)
    }
  }

  const shipping = subtotal >= 100 ? 0 : 9.99
  const total = subtotal - discount + shipping

  if (loading) {
    return (
      <div className="px-4 py-8">
        <div className="mx-auto max-w-7xl">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-muted rounded w-1/4" />
            <div className="grid gap-6 md:grid-cols-3">
              <div className="md:col-span-2 space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex gap-4 h-32 bg-muted rounded" />
                ))}
              </div>
              <div className="space-y-4">
                <div className="h-64 bg-muted rounded" />
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 py-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-display font-bold tracking-tight">Shopping Cart</h1>
          <p className="text-muted-foreground mt-1">{itemCount} {itemCount === 1 ? "item" : "items"} in your cart</p>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <svg className="h-16 w-16 text-muted-foreground/50 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a2 2 0 00-2-2H5a2 2 0 00-2 2v7a2 2 0 002 2h2m4 0h10a2 2 0 002-2v-7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2h7" />
            </svg>
            <h2 className="text-2xl font-bold mb-2">Your cart is empty</h2>
            <p className="text-muted-foreground mb-6 max-w-sm">Looks like you haven't added any items yet.</p>
            <Link href="/shop">
              <Button size="lg">Continue Shopping</Button>
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-3">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {items.map((item) => {
                const variant = item.product_variants
                const product = variant.products
                const image = product.product_images[0]
                const hasSale = variant.compare_at_price && variant.price < variant.compare_at_price

                return (
                  <Card key={item.id} className={cn("flex", updating === item.id && "opacity-50")}>
                    <CardContent className="flex p-4 gap-4">
                      <Link href={`/shop/${product.slug}`} className="relative h-24 w-24 flex-shrink-0 rounded-lg overflow-hidden bg-muted">
                        {image ? (
                          <Image src={image.url} alt={image.alt_text || product.name} fill className="object-cover" sizes="96px" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-muted-foreground">No image</div>
                        )}
                      </Link>

                      <div className="flex-1 min-w-0">
                        <Link href={`/shop/${product.slug}`} className="font-medium line-clamp-1 block">
                          {product.name}
                        </Link>
                        <p className="text-sm text-muted-foreground mt-1">
                          {variant.color} / {variant.size}
                        </p>
                        {variant.sku && <p className="text-xs text-muted-foreground mt-1">SKU: {variant.sku}</p>}

                        <div className="flex items-center gap-4 mt-3">
                          <div className="flex items-center border rounded-lg">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              disabled={item.quantity <= 1 || updating === item.id}
                              className="p-2 hover:bg-muted disabled:opacity-50"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="h-4 w-4" />
                            </button>
                            <span className="w-10 text-center border-x">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              disabled={item.quantity >= variant.stock || updating === item.id}
                              className="p-2 hover:bg-muted disabled:opacity-50"
                              aria-label="Increase quantity"
                            >
                              <Plus className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="flex items-baseline gap-2 ml-auto">
                            {hasSale ? (
                              <>
                                <span className="text-lg font-semibold text-primary">
                                  {formatPrice(variant.price)}
                                </span>
                                <span className="text-sm text-muted-foreground line-through">
                                  {formatPrice(variant.compare_at_price!)}
                                </span>
                              </>
                            ) : (
                              <span className="text-lg font-semibold">
                                {formatPrice(variant.price)}
                              </span>
                            )}
                            <span className="text-sm text-muted-foreground">
                              x {item.quantity}
                            </span>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => removeItem(item.id)}
                        disabled={updating === item.id}
                        className="p-2 text-muted-foreground hover:text-destructive transition-colors self-start"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </CardContent>
                  </Card>
                )
              })}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <Card className="sticky top-24">
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span>Subtotal ({itemCount} items)</span>
                      <span>{formatPrice(subtotal)}</span>
                    </div>

                    {appliedCoupon && discount > 0 && (
                      <div className="flex justify-between text-sm text-green-600">
                        <span>Discount ({appliedCoupon.code})</span>
                        <span>-{formatPrice(discount)}</span>
                      </div>
                    )}

                    <div className="flex justify-between text-sm">
                      <span>Shipping</span>
                      <span>{shipping === 0 ? "Free" : formatPrice(shipping)}</span>
                    </div>

                    {subtotal < 100 && (
                      <p className="text-xs text-muted-foreground">
                        Add {formatPrice(100 - subtotal)} more for free shipping!
                      </p>
                    )}

                    <Separator />

                    <div className="flex justify-between text-lg font-semibold">
                      <span>Total</span>
                      <span>{formatPrice(total)}</span>
                    </div>
                  </div>

                  {/* Coupon Input */}
                  <div className="space-y-3 pt-4 border-t">
                    {appliedCoupon ? (
                      <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
                        <div className="flex items-center gap-2">
                          <Gift className="h-4 w-4 text-green-600" />
                          <div>
                            <p className="text-sm font-medium text-green-800">{appliedCoupon.name}</p>
                            <p className="text-xs text-green-700">Applied successfully</p>
                          </div>
                        </div>
                        <button onClick={removeCoupon} className="text-sm text-green-600 hover:underline">
                          Remove
                        </button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <Input
                          placeholder="Coupon code"
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value)}
                          className="flex-1"
                        />
                        <Button onClick={applyCoupon} disabled={couponLoading} size="sm">
                          {couponLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Apply"}
                        </Button>
                      </div>
                    )}
                  </div>

                  <Button className="w-full" size="lg" asChild>
                    <Link href="/checkout">Proceed to Checkout</Link>
                  </Button>

                  <p className="text-xs text-center text-muted-foreground">
                    Secure checkout powered by Stripe
                  </p>

                  <Link href="/shop" className="block text-center text-sm text-primary hover:underline mt-4">
                    <ArrowLeft className="h-4 w-4 inline mr-1" />
                    Continue Shopping
                  </Link>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}