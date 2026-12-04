"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { ProductCard } from "@/components/product/ProductCard"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, Loader2, Filter, X } from "lucide-react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { formatPrice, cn } from "@/lib/utils"

interface Product {
  id: string
  name: string
  slug: string
  short_description: string | null
  base_price: number
  compare_at_price: number | null
  is_on_sale: boolean
  sale_percentage: number
  product_images: { url: string; alt_text: string; is_primary: boolean; sort_order: number }[]
}

export function SearchPageContent({ query: initialQuery, category }: { query: string; category?: string }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [query, setQuery] = useState(initialQuery)
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(false)
  const [totalCount, setTotalCount] = useState(0)

  const supabase = createClient()

  const searchProducts = async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setProducts([])
      setTotalCount(0)
      return
    }

    setLoading(true)
    try {
      let queryBuilder = supabase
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
        `, { count: "exact" })
        .eq("is_active", true)
        .or(`name.ilike.%${searchQuery}%,short_description.ilike.%${searchQuery}%,description.ilike.%${searchQuery}%`)

      if (category) {
        queryBuilder = queryBuilder.eq("category_id", category)
      }

      const { data, count, error } = await queryBuilder
        .order("created_at", { ascending: false })
        .limit(20)

      if (error) throw error

      setProducts(data || [])
      setTotalCount(count || 0)
    } catch (error) {
      console.error("Search error:", error)
      setProducts([])
      setTotalCount(0)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    searchProducts(query)
  }, [query, category])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      const params = new URLSearchParams()
      params.set("q", query)
      if (category) params.set("category", category)
      router.push(`/search?${params.toString()}`)
    }
  }

  const handleQueryChange = (value: string) => {
    setQuery(value)
  }

  const clearSearch = () => {
    setQuery("")
    router.push("/search")
  }

  return (
    <div className="px-4 py-8">
      <div className="mx-auto max-w-7xl">
        {/* Search Header */}
        <div className="mb-8">
          <form onSubmit={handleSearch} className="relative max-w-2xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="search"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              placeholder="Search products, categories, brands..."
              className="pl-12 pr-10 h-12 text-lg"
              autoFocus
            />
            {query && (
              <button
                type="button"
                onClick={clearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label="Clear search"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </form>

          <div className="mt-4 flex items-center justify-between">
            <p className="text-muted-foreground">
              {query
                ? `${totalCount} result${totalCount !== 1 ? "s" : ""} for "${query}"`
                : "Start typing to search products"}
            </p>
            {query && (
              <Button variant="outline" size="sm" onClick={clearSearch}>
                <X className="mr-2 h-4 w-4" />
                Clear
              </Button>
            )}
          </div>
        </div>

        {/* Results */}
        {query ? (
          loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="animate-pulse space-y-3">
                  <div className="aspect-[3/4] bg-muted rounded-lg" />
                  <div className="h-4 bg-muted rounded w-3/4" />
                  <div className="h-4 bg-muted rounded w-1/2" />
                  <div className="h-3 bg-muted rounded w-1/4" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <svg
                className="h-16 w-16 text-muted-foreground/50 mb-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <h3 className="text-xl font-semibold mb-2">No results found</h3>
              <p className="text-muted-foreground mb-6 max-w-sm">
                We couldn't find any products matching "{query}". Try different keywords or browse our categories.
              </p>
              <Link href="/shop">
                <Button variant="outline">Browse All Products</Button>
              </Link>
            </div>
          ) : (
            <div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {totalCount > 20 && (
                <div className="text-center mt-10">
                  <p className="text-muted-foreground">
                    Showing 20 of {totalCount} results. Refine your search for more specific results.
                  </p>
                </div>
              )}
            </div>
          )}
        ) : (
          // Empty state - show popular searches or categories
          <div className="text-center py-12">
            <Search className="h-16 w-16 mx-auto text-muted-foreground/50 mb-6" />
            <h2 className="text-2xl font-bold mb-4">What are you looking for?</h2>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto">
              Search for products, brands, categories, or styles. Try "cotton t-shirt", "floral dress", or "leather bag".
            </p>

            <div className="flex flex-wrap justify-center gap-3 max-w-2xl mx-auto">
              {[
                "New Arrivals",
                "T-Shirts",
                "Dresses",
                "Jeans",
                "Jackets",
                "Accessories",
                "Sale Items",
                "Organic Cotton",
              ].map((term) => (
                <Button
                  key={term}
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setQuery(term)
                    router.push(`/search?q=${encodeURIComponent(term)}`)
                  }}
                >
                  {term}
                </Button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}