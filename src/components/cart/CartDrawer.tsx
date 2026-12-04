"use client"

import { useEffect, useState } from "react"
import { X, Plus, Minus, Trash2, CheckCircle, Loader2 } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { cn, formatPrice } from "@/lib/utils"
import Link from "next/link"
import Image from "next/image"

interface CartItem {
  id: string
  quantity: number
  product_variants: {
    id: string
    size: string
    color: string
    price: number
    stock: number
    products: {
      id: string
      name: string
      slug: string
      product_images: { url: string; alt_text: string }[]
    }
  }
}

export function CartDrawer({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState<string | null>(null)

  const supabase = createClient()

  const fetchCart = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setItems([])
      setLoading(false)
      return
    }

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
          stock,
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
    setLoading(false)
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
    const { error } = await supabase
      .from("cart_items")
      .update({ quantity: newQuantity })
      .eq("id", itemId)

    if (error) {
      fetchCart()
    }
    setUpdating(null)
  }

  const removeItem = async (itemId: string) => {
    setUpdating(itemId)
    const { error } = await supabase
      .from("cart_items")
      .delete()
      .eq("id", itemId)

    if (error) {
      fetchCart()
    }
    setUpdating(null)
  }

  const subtotal = items.reduce(
    (sum, item) => sum + item.product_variants.price * item.quantity,
    0
  )

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)

  if (!isOpen) return null

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/50 md:hidden"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={cn(
          "fixed right-0 top-0 z-50 h-full w-full max-w-sm bg-background shadow-xl flex flex-col transition-transform duration-300 ease-in-out md:relative md:max-w-md",
          isOpen ? "translate-x-0" : "translate-x-full"
        )}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
      >
        {/* Header */}
        <div className="flex h-16 items-center justify-between border-b px-4">
          <h2 className="font-semibold">Shopping Cart ({itemCount})</h2>
          <button
            onClick={onClose}
            className="p-2 text-muted-foreground hover:text-foreground"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex gap-4 animate-pulse">
                <div className="h-20 w-20 rounded-md bg-muted" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-3/4 bg-muted rounded" />
                  <div className="h-3 w-1/2 bg-muted rounded" />
                  <div className="h-3 w-1/3 bg-muted rounded" />
                </div>
              </div>
            ))
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center">
              <svg className="h-16 w-16 text-muted-foreground/50 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a2 2 0 00-2-2H5a2 2 0 00-2 2v7a2 2 0 002 2h2m4 0h10a2 2 0 002-2v-7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2h7" />
              </svg>
              <p className="text-muted-foreground">Your cart is empty</p>
              <Link href="/shop" className="mt-4 text-primary hover:underline">
                Continue shopping
              </Link>
            </div>
          ) : (
            items.map((item) => {
              const variant = item.product_variants
              const product = variant.products
              const image = product.product_images[0]

              return (
                <div
                  key={item.id}
                  className="flex gap-4 relative"
                  style={{ opacity: updating === item.id ? 0.5 : 1 }}
                >
                  <Link href={`/shop/${product.slug}`} className="relative h-20 w-20 flex-shrink-0 rounded-md overflow-hidden bg-muted">
                    {image ? (
                      <Image
                        src={image.url}
                        alt={image.alt_text || product.name}
                        fill
                        className="object-cover"
                        sizes="80px"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-muted-foreground">No image</div>
                    )}
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link href={`/shop/${product.slug}`} className="font-medium truncate block">
                      {product.name}
                    </Link>
                    <p className="text-sm text-muted-foreground">
                      {variant.color} / {variant.size}
                    </p>
                    <p className="font-medium">{formatPrice(variant.price)}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1 || updating === item.id}
                        className="p-1 rounded border hover:bg-muted disabled:opacity-50"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-8 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        disabled={item.quantity >= variant.stock || updating === item.id}
                        className="p-1 rounded border hover:bg-muted disabled:opacity-50"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <button
                    onClick={() => removeItem(item.id)}
                    disabled={updating === item.id}
                    className="p-2 text-muted-foreground hover:text-destructive"
                    aria-label="Remove item"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              )
            })
          )}
        </div>

        {/* Summary */}
        {items.length > 0 && (
          <div className="border-t p-4 space-y-4">
            <div className="flex justify-between text-sm">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Shipping</span>
              <span>{subtotal >= 100 ? "Free" : "Calculated at checkout"}</span>
            </div>
            <div className="flex justify-between font-semibold">
              <span>Total</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="space-y-2">
              <Button className="w-full" size="lg" asChild>
                <Link href="/checkout">Proceed to Checkout</Link>
              </Button>
              <Button variant="outline" className="w-full" asChild>
                <Link href="/cart">View Cart</Link>
              </Button>
            </div>
            <p className="text-xs text-center text-muted-foreground">
              Secure checkout powered by Stripe
            </p>
          </div>
        )}
      </div>
    </>
  )
}