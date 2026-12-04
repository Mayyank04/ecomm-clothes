"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { Heart, Share2, Truck, RotateCcw, Shield, Star, Minus, Plus, Loader2, Check } from "lucide-react"
import { formatPrice, formatDate, cn } from "@/lib/utils"
import { AddToCartButton } from "@/components/product/AddToCartButton"
import { ProductReviews } from "@/components/product/ProductReviews"

interface Product {
  id: string
  name: string
  slug: string
  description: string | null
  short_description: string | null
  base_price: number
  compare_at_price: number | null
  is_on_sale: boolean
  sale_percentage: number
  category: { name: string; slug: string } | null
  product_images: {
    id: string
    url: string
    alt_text: string
    is_primary: boolean
    sort_order: number
  }[]
  product_variants: {
    id: string
    size: string
    color: string
    color_hex: string | null
    price: number
    compare_at_price: number | null
    stock: number
    sku: string
    is_active: boolean
  }[]
}

interface SelectedVariant {
  variant: typeof Product.prototype.product_variants[0] | null
  size: string
  color: string
}

export function ProductDetail({ product }: { product: Product }) {
  const [selectedImage, setSelectedImage] = useState(0)
  const [selectedVariant, setSelectedVariant] = useState<SelectedVariant>({
    variant: null,
    size: "",
    color: "",
  })
  const [quantity, setQuantity] = useState(1)
  const [isInWishlist, setIsInWishlist] = useState(false)
  const [reviews, setReviews] = useState<any[]>([])
  const [avgRating, setAvgRating] = useState(0)
  const [reviewCount, setReviewCount] = useState(0)
  const [loadingReviews, setLoadingReviews] = useState(true)

  const supabase = createClient()

  // Get unique colors and sizes
  const colors = [...new Map(product.product_variants.filter(v => v.is_active).map(v => [v.color, v.color_hex])).entries()]
  const sizes = [...new Set(product.product_variants.filter(v => v.is_active).map(v => v.size))].sort()

  // Find matching variant when size/color changes
  useEffect(() => {
    if (selectedVariant.size && selectedVariant.color) {
      const variant = product.product_variants.find(
        v => v.size === selectedVariant.size && v.color === selectedVariant.color && v.is_active
      )
      setSelectedVariant(prev => ({ ...prev, variant }))
      setQuantity(1)
    } else {
      setSelectedVariant(prev => ({ ...prev, variant: null }))
    }
  }, [selectedVariant.size, selectedVariant.color, product.product_variants])

  // Auto-select first available variant
  useEffect(() => {
    if (!selectedVariant.size && sizes.length > 0) {
      const firstSize = sizes[0]
      const firstColorVariant = product.product_variants.find(v => v.size === firstSize && v.is_active)
      if (firstColorVariant) {
        setSelectedVariant({
          size: firstSize,
          color: firstColorVariant.color,
          variant: firstColorVariant,
        })
      }
    }
  }, [])

  // Fetch reviews
  useEffect(() => {
    const fetchReviews = async () => {
      const { data } = await supabase
        .from("reviews")
        .select(`
          *,
          profiles(full_name, avatar_url)
        `)
        .eq("product_id", product.id)
        .eq("is_approved", true)
        .order("created_at", { ascending: false })
        .limit(10)

      if (data) {
        setReviews(data)
        const ratings = data.map(r => r.rating)
        setAvgRating(ratings.length > 0 ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0)
        setReviewCount(data.length)
      }
      setLoadingReviews(false)
    }
    fetchReviews()
  }, [product.id])

  // Check wishlist status
  useEffect(() => {
    const checkWishlist = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data } = await supabase
          .from("wishlist")
          .select("id")
          .eq("user_id", user.id)
          .eq("product_id", product.id)
          .single()
        setIsInWishlist(!!data)
      }
    }
    checkWishlist()
  }, [product.id])

  const handleAddToWishlist = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      // Redirect to login with redirect
      window.location.href = `/login?redirect=/shop/${product.slug}`
      return
    }

    if (isInWishlist) {
      await supabase.from("wishlist").delete().eq("user_id", user.id).eq("product_id", product.id)
      setIsInWishlist(false)
    } else {
      await supabase.from("wishlist").insert({ user_id: user.id, product_id: product.id })
      setIsInWishlist(true)
    }
  }

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({
        title: product.name,
        text: product.short_description || "",
        url: window.location.href,
      })
    } else {
      navigator.clipboard.writeText(window.location.href)
      // Could show toast here
    }
  }

  const hasSale = product.is_on_sale && product.sale_percentage > 0
  const displayPrice = selectedVariant.variant?.price ?? product.base_price
  const comparePrice = selectedVariant.variant?.compare_at_price ?? product.compare_at_price
  const inStock = selectedVariant.variant ? selectedVariant.variant.stock > 0 : true
  const lowStock = selectedVariant.variant && selectedVariant.variant.stock > 0 && selectedVariant.variant.stock <= 5

  const primaryImages = product.product_images.filter(img => img.is_primary).sort((a, b) => a.sort_order - b.sort_order)
  const otherImages = product.product_images.filter(img => !img.is_primary).sort((a, b) => a.sort_order - b.sort_order)
  const allImages = [...primaryImages, ...otherImages]

  return (
    <div className="flex flex-col">
      {/* Breadcrumb */}
      <nav className="border-b px-4 py-4" aria-label="Breadcrumb">
        <div className="mx-auto max-w-7xl flex items-center gap-2 text-sm">
          <a href="/" className="text-muted-foreground hover:text-foreground">Home</a>
          <span className="text-muted-foreground">/</span>
          <a href="/shop" className="text-muted-foreground hover:text-foreground">Shop</a>
          <span className="text-muted-foreground">/</span>
          {product.category && (
            <>
              <a href={`/shop?category=${product.category.slug}`} className="text-muted-foreground hover:text-foreground">
                {product.category.name}
              </a>
              <span className="text-muted-foreground">/</span>
            </>
          )}
          <span className="text-foreground font-medium truncate max-w-[200px]">{product.name}</span>
        </div>
      </nav>

      <div className="flex-1 px-4 py-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Product Gallery */}
            <div className="lg:col-span-7 space-y-4">
              {/* Main Image */}
              <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-muted">
                {allImages[selectedImage] ? (
                  <Image
                    src={allImages[selectedImage].url}
                    alt={allImages[selectedImage].alt_text || product.name}
                    fill
                    className="object-cover"
                    priority
                    sizes="(max-width: 1024px) 100vw, 58vw"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                    No image
                  </div>
                )}

                {hasSale && (
                  <div className="absolute top-4 left-4 z-10">
                    <span className="bg-destructive text-destructive-foreground text-sm font-medium px-3 py-1 rounded">
                      -{product.sale_percentage}% OFF
                    </span>
                  </div>
                )}

                {lowStock && (
                  <div className="absolute top-4 right-4 z-10">
                    <span className="bg-yellow-500 text-white text-sm font-medium px-3 py-1 rounded">
                      Only {selectedVariant.variant?.stock} left
                    </span>
                  </div>
                )}
              </div>

              {/* Thumbnails */}
              {allImages.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {allImages.map((image, index) => (
                    <button
                      key={image.id}
                      onClick={() => setSelectedImage(index)}
                      className={cn(
                        "relative h-20 w-20 flex-shrink-0 rounded-lg overflow-hidden border-2 transition-all",
                        index === selectedImage
                          ? "border-primary"
                          : "border-transparent hover:border-muted-foreground/50"
                      )}
                      aria-label={`View image ${index + 1}`}
                      aria-current={index === selectedImage ? "true" : "false"}
                    >
                      <Image
                        src={image.url}
                        alt={image.alt_text || `${product.name} - view ${index + 1}`}
                        fill
                        className="object-cover"
                        sizes="80px"
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* Trust badges */}
              <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Truck className="h-5 w-5" />
                  <span>Free shipping over $100</span>
                </div>
                <div className="flex items-center gap-2">
                  <RotateCcw className="h-5 w-5" />
                  <span>30-day free returns</span>
                </div>
                <div className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  <span>Secure checkout</span>
                </div>
              </div>
            </div>

            {/* Product Info */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                {product.category && (
                  <a
                    href={`/shop?category=${product.category.slug}`}
                    className="text-sm text-primary hover:underline mb-2 inline-block"
                  >
                    {product.category.name}
                  </a>
                )}
                <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight">
                  {product.name}
                </h1>
              </div>

              {/* Rating */}
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={cn(
                        "h-5 w-5",
                        star <= Math.round(avgRating)
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-muted-foreground"
                      )}
                    />
                  ))}
                </div>
                <span className="text-sm text-muted-foreground">
                  {avgRating.toFixed(1)} ({reviewCount} reviews)
                </span>
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-3">
                {hasSale && comparePrice && displayPrice < comparePrice ? (
                  <>
                    <span className="text-3xl font-bold text-primary">
                      {formatPrice(displayPrice)}
                    </span>
                    <span className="text-xl text-muted-foreground line-through">
                      {formatPrice(comparePrice)}
                    </span>
                    <span className="bg-destructive text-destructive-foreground text-sm font-medium px-2 py-1 rounded">
                      Save {product.sale_percentage}%
                    </span>
                  </>
                ) : (
                  <span className="text-3xl font-bold">
                    {formatPrice(displayPrice)}
                  </span>
                )}
              </div>

              {/* Short Description */}
              {product.short_description && (
                <p className="text-muted-foreground">{product.short_description}</p>
              )}

              {/* Variant Selection */}
              <div className="space-y-6 pt-4 border-t">
                {/* Color */}
                {colors.length > 0 && (
                  <div>
                    <Label className="block text-sm font-medium mb-3">Color</Label>
                    <div className="flex flex-wrap gap-2">
                      {colors.map(([color, hex]) => (
                        <button
                          key={color}
                          onClick={() => setSelectedVariant(prev => ({ ...prev, color }))}
                          className={cn(
                            "relative flex items-center justify-center px-4 py-2 rounded-lg border-2 transition-all min-w-[80px]",
                            selectedVariant.color === color
                              ? "border-primary bg-primary/5"
                              : "border-input hover:border-muted-foreground/50"
                          )}
                          aria-pressed={selectedVariant.color === color}
                        >
                          <span className="capitalize">{color}</span>
                          {selectedVariant.color === color && (
                            <Check className="absolute top-1 right-1 h-4 w-4 text-primary" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Size */}
                {sizes.length > 0 && (
                  <div>
                    <Label className="block text-sm font-medium mb-3">Size</Label>
                    <div className="flex flex-wrap gap-2">
                      {sizes.map((size) => {
                        const hasStock = product.product_variants.some(
                          v => v.size === size && v.color === selectedVariant.color && v.is_active && v.stock > 0
                        )
                        return (
                          <button
                            key={size}
                            onClick={() => hasStock && setSelectedVariant(prev => ({ ...prev, size }))}
                            disabled={!hasStock}
                            className={cn(
                              "relative flex items-center justify-center min-w-[48px] h-12 px-4 rounded-lg border-2 transition-all font-medium",
                              selectedVariant.size === size
                                ? "border-primary bg-primary/5 text-primary"
                                : "border-input hover:border-muted-foreground/50",
                              !hasStock && "opacity-40 line-through cursor-not-allowed"
                            )}
                            aria-pressed={selectedVariant.size === size}
                            aria-disabled={!hasStock}
                          >
                            {size}
                            {!hasStock && <span className="ml-1 text-xs text-destructive">(OOS)</span>}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Quantity */}
                <div>
                  <Label className="block text-sm font-medium mb-3">Quantity</Label>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center border rounded-lg">
                      <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="p-3 hover:bg-muted transition-colors"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-5 w-5" />
                      </button>
                      <Input
                        type="number"
                        value={quantity}
                        onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                        className="w-16 text-center border-none focus:ring-0 bg-transparent"
                        min={1}
                        max={selectedVariant.variant?.stock || 99}
                      />
                      <button
                        onClick={() => setQuantity(Math.min(selectedVariant.variant?.stock || 99, quantity + 1))}
                        className="p-3 hover:bg-muted transition-colors"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-5 w-5" />
                      </button>
                    </div>
                    {selectedVariant.variant && selectedVariant.variant.stock > 0 && selectedVariant.variant.stock <= 10 && (
                      <span className="text-sm text-yellow-600">Only {selectedVariant.variant.stock} in stock</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Add to Cart / Buy Now */}
              <div className="space-y-3 pt-4 border-t">
                <AddToCartButton
                  productId={product.id}
                  variantId={selectedVariant.variant?.id}
                  quantity={quantity}
                  disabled={!selectedVariant.variant || !inStock}
                />
                <Button
                  variant="outline"
                  className="w-full"
                  size="lg"
                  onClick={() => {
                    if (selectedVariant.variant && inStock) {
                      // Redirect to checkout with this item
                    }
                  }}
                  disabled={!selectedVariant.variant || !inStock}
                >
                  Buy Now
                </Button>
              </div>

              {/* Wishlist & Share */}
              <div className="flex items-center gap-4 pt-4 border-t">
                <button
                  onClick={handleAddToWishlist}
                  className={cn(
                    "flex items-center gap-2 p-3 rounded-lg border transition-colors",
                    isInWishlist
                      ? "bg-primary/5 border-primary text-primary"
                      : "hover:bg-muted"
                  )}
                  aria-label={isInWishlist ? "Remove from wishlist" : "Add to wishlist"}
                >
                  <Heart className={cn("h-5 w-5", isInWishlist && "fill-current")} />
                  <span className="text-sm font-medium">
                    {isInWishlist ? "Saved" : "Save"}
                  </span>
                </button>
                <button
                  onClick={handleShare}
                  className="flex items-center gap-2 p-3 rounded-lg border hover:bg-muted transition-colors"
                  aria-label="Share product"
                >
                  <Share2 className="h-5 w-5" />
                  <span className="text-sm font-medium">Share</span>
                </button>
              </div>

              {/* Product Details Tabs */}
              <Tabs defaultValue="description" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="description">Description</TabsTrigger>
                  <TabsTrigger value="details">Details</TabsTrigger>
                  <TabsTrigger value="reviews">Reviews ({reviewCount})</TabsTrigger>
                </TabsList>

                <TabsContent value="description" className="pt-4">
                  <div className="prose prose-muted max-w-none">
                    {product.description ? (
                      <p className="whitespace-pre-wrap">{product.description}</p>
                    ) : (
                      <p className="text-muted-foreground">No description available.</p>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="details" className="pt-4">
                  <dl className="space-y-4">
                    {selectedVariant.variant && (
                      <>
                        <div className="flex justify-between">
                          <dt className="text-muted-foreground">SKU</dt>
                          <dd className="font-medium">{selectedVariant.variant.sku}</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-muted-foreground">Color</dt>
                          <dd className="font-medium capitalize">{selectedVariant.color}</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-muted-foreground">Size</dt>
                          <dd className="font-medium">{selectedVariant.size}</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-muted-foreground">Stock</dt>
                          <dd className="font-medium">
                            {selectedVariant.variant.stock > 0 ? "In Stock" : "Out of Stock"}
                          </dd>
                        </div>
                      </>
                    )}
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Brand</dt>
                      <dd className="font-medium">StyleHaven</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Category</dt>
                      <dd className="font-medium">{product.category?.name || "N/A"}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Care Instructions</dt>
                      <dd className="font-medium">Machine wash cold, tumble dry low</dd>
                    </div>
                  </dl>
                </TabsContent>

                <TabsContent value="reviews" className="pt-4">
                  <ProductReviews
                    productId={product.id}
                    initialReviews={reviews}
                    avgRating={avgRating}
                    reviewCount={reviewCount}
                    loading={loadingReviews}
                  />
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}