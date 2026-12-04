"use client"

import Image from "next/image"
import Link from "next/link"
import { Heart, ShoppingBag } from "lucide-react"
import { formatPrice } from "@/lib/utils"
import { cn } from "@/lib/utils"

interface Product {
  id: string
  name: string
  slug: string
  short_description: string | null
  base_price: number
  compare_at_price: number | null
  is_on_sale: boolean
  sale_percentage: number
  product_images: {
    url: string
    alt_text: string
    is_primary: boolean
    sort_order: number
  }[]
}

export function ProductCard({ product }: { product: Product }) {
  const primaryImage = product.product_images?.find((img) => img.is_primary) || product.product_images?.[0]
  const hasSale = product.is_on_sale && product.sale_percentage > 0
  const displayPrice = hasSale && product.compare_at_price
    ? product.compare_at_price
    : product.base_price
  const salePrice = hasSale ? product.base_price : null

  return (
    <article className="group relative flex flex-col">
      <Link href={`/shop/${product.slug}`} className="relative block" aria-label={product.name}>
        <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-muted">
          {primaryImage ? (
            <Image
              src={primaryImage.url}
              alt={primaryImage.alt_text || product.name}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted-foreground">
              No image
            </div>
          )}

          {hasSale && (
            <div className="absolute top-3 left-3 z-10">
              <span className="bg-destructive text-destructive-foreground text-xs font-medium px-2 py-1 rounded">
                -{product.sale_percentage}%
              </span>
            </div>
          )}

          {/* Quick actions */}
          <div className="absolute bottom-3 left-3 right-3 flex gap-2 opacity-0 translate-y-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0">
            <button
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-background text-foreground hover:bg-muted rounded-lg text-sm font-medium transition-colors shadow-sm"
              aria-label="Quick view"
            >
              Quick View
            </button>
            <button
              className="p-2 bg-background text-foreground hover:bg-muted rounded-lg transition-colors shadow-sm"
              aria-label="Add to wishlist"
            >
              <Heart className="h-5 w-5" />
            </button>
          </div>
        </div>
      </Link>

      <div className="mt-3 space-y-1 flex-1">
        <Link href={`/shop/${product.slug}`} className="block">
          <h3 className="font-medium text-sm line-clamp-1 group-hover:text-primary transition-colors">
            {product.name}
          </h3>
        </Link>
        <div className="flex items-center gap-2">
          {salePrice ? (
            <>
              <span className="text-sm font-semibold text-primary">
                {formatPrice(salePrice)}
              </span>
              <span className="text-sm text-muted-foreground line-through">
                {formatPrice(displayPrice)}
              </span>
            </>
          ) : (
            <span className="text-sm font-semibold">
              {formatPrice(displayPrice)}
            </span>
          )}
        </div>
      </div>
    </article>
  )
}