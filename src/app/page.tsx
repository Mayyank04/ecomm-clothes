import Link from "next/link"
import Image from "next/image"
import { ArrowRight, Sparkles, Truck, Shield, RotateCcw, Star } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { createClient } from "@/lib/supabase/server"
import { formatPrice } from "@/lib/utils"

async function getFeaturedProducts() {
  const supabase = await createClient()

  const { data: products } = await supabase
    .from("products")
    .select(`
      id,
      name,
      slug,
      short_description,
      base_price,
      compare_at_price,
      is_on_sale,
      sale_percentage,
      product_images!inner(url, alt_text, is_primary, sort_order)
    `)
    .eq("is_active", true)
    .eq("is_featured", true)
    .order("created_at", { ascending: false })
    .limit(8)

  return products || []
}

async function getNewArrivals() {
  const supabase = await createClient()

  const { data: products } = await supabase
    .from("products")
    .select(`
      id,
      name,
      slug,
      short_description,
      base_price,
      compare_at_price,
      is_on_sale,
      sale_percentage,
      product_images!inner(url, alt_text, is_primary, sort_order)
    `)
    .eq("is_active", true)
    .eq("is_new_arrival", true)
    .order("created_at", { ascending: false })
    .limit(4)

  return products || []
}

function ProductCard({ product }: { product: any }) {
  const primaryImage = product.product_images?.find((img: any) => img.is_primary) || product.product_images?.[0]
  const hasSale = product.is_on_sale && product.sale_percentage > 0
  const displayPrice = hasSale && product.compare_at_price
    ? product.compare_at_price
    : product.base_price
  const salePrice = hasSale ? product.base_price : null

  return (
    <Link href={`/shop/${product.slug}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-muted">
        {primaryImage ? (
          <Image
            src={primaryImage.url}
            alt={primaryImage.alt_text || product.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted-foreground">
            No image
          </div>
        )}
        {hasSale && (
          <div className="absolute top-3 left-3">
            <span className="bg-destructive text-destructive-foreground text-xs font-medium px-2 py-1 rounded">
              -{product.sale_percentage}%
            </span>
          </div>
        )}
      </div>
      <div className="mt-3 space-y-1">
        <h3 className="font-medium text-sm line-clamp-1 group-hover:text-primary transition-colors">
          {product.name}
        </h3>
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
    </Link>
  )
}

export default async function HomePage() {
  const [featuredProducts, newArrivals] = await Promise.all([
    getFeaturedProducts(),
    getNewArrivals(),
  ])

  const categories = [
    { name: "Men", slug: "men", image: "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=800", description: "Modern menswear" },
    { name: "Women", slug: "women", image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800", description: "Contemporary womenswear" },
    { name: "Kids", slug: "kids", image: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=800", description: "Playful kidswear" },
    { name: "Accessories", slug: "accessories", image: "https://images.unsplash.com/photo-1584030373876-5f7c6c7b5b2e?w=800", description: "Finishing touches" },
  ]

  const features = [
    { icon: Truck, title: "Free Shipping", description: "On orders over $100" },
    { icon: RotateCcw, title: "Free Returns", description: "Within 30 days" },
    { icon: Shield, title: "Secure Payment", description: "100% secure checkout" },
    { icon: Star, title: "Quality Guaranteed", description: "Premium materials" },
  ]

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-gradient-to-br from-muted/50 via-background to-muted/50">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1920')] bg-cover bg-center opacity-5" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-background/40 to-transparent" />

        <div className="relative mx-auto max-w-7xl px-4 py-20 text-center">
          <div className="max-w-3xl mx-auto">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Sparkles className="h-4 w-4" />
              New Season Collection Now Available
            </span>
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-display font-bold tracking-tight text-foreground mb-6 leading-tight">
              Curated Fashion for the{" "}
              <span className="text-primary">Modern Wardrobe</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
              Discover timeless pieces crafted with care. Quality materials, sustainable practices,
              and designs that last beyond seasons.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button size="xl" asChild className="w-full sm:w-auto">
                <Link href="/shop?category=new">
                  Shop New Arrivals
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button size="xl" variant="outline" asChild className="w-full sm:w-auto">
                <Link href="/shop?sale=true">View Sale</Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce">
          <svg className="h-6 w-6 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </div>
      </section>

      {/* Features Bar */}
      <section className="py-16 px-4 border-y">
        <div className="mx-auto max-w-7xl grid gap-8 md:grid-cols-4">
          {features.map((feature) => (
            <div key={feature.title} className="flex flex-col items-center text-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                <feature.icon className="h-7 w-7" aria-hidden="true" />
              </div>
              <div>
                <p className="font-semibold text-lg">{feature.title}</p>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="py-20 px-4">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-display font-bold tracking-tight mb-4">
              Shop by Category
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Explore our curated collections for every style and occasion.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {categories.map((category) => (
              <Link
                key={category.slug}
                href={`/shop?category=${category.slug}`}
                className="relative aspect-[4/5] overflow-hidden rounded-xl group"
              >
                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                  sizes="(max-width: 768px) 50vw, 25vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 text-center">
                  <h3 className="text-2xl font-display font-bold tracking-tight mb-1">
                    {category.name}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">{category.description}</p>
                  <span className="inline-flex items-center gap-1 text-sm font-medium text-primary group-hover:gap-2 transition-all">
                    Shop Now
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="py-20 px-4 bg-muted/30">
          <div className="mx-auto max-w-7xl">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h2 className="text-3xl md:text-4xl font-display font-bold tracking-tight">
                  New Arrivals
                </h2>
                <p className="text-muted-foreground mt-1">Fresh styles just landed</p>
              </div>
              <Link
                href="/shop?category=new"
                className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              >
                View All
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {newArrivals.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <section className="py-20 px-4">
          <div className="mx-auto max-w-7xl">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h2 className="text-3xl md:text-4xl font-display font-bold tracking-tight">
                  Featured Favorites
                </h2>
                <p className="text-muted-foreground mt-1">Customer loved, editor approved</p>
              </div>
              <Link
                href="/shop"
                className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              >
                View All Products
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Newsletter */}
      <section className="py-20 px-4 bg-primary text-primary-foreground">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl md:text-4xl font-display font-bold tracking-tight mb-4">
            Join the StyleHaven Community
          </h2>
          <p className="text-primary-foreground/80 mb-8 text-lg">
            Get exclusive access to new arrivals, sales, and style inspiration.
            Plus 10% off your first order.
          </p>
          <form action="/api/newsletter" method="POST" className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              required
              className="flex-1 h-12 rounded-md bg-primary-foreground/10 border border-primary-foreground/20 px-4 py-2 text-primary-foreground placeholder-primary-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary-foreground/50"
            />
            <Button type="submit" className="h-12 px-6 bg-primary-foreground text-primary hover:bg-primary-foreground/90 w-full sm:w-auto">
              Subscribe
            </Button>
          </form>
          <p className="text-xs text-primary-foreground/50 mt-4">
            By subscribing, you agree to our <a href="/privacy" className="underline hover:text-primary-foreground">Privacy Policy</a>.
          </p>
        </div>
      </section>

      {/* Trust Badges - Already in features bar, but can add a simpler version here if needed */}
    </div>
  )
}