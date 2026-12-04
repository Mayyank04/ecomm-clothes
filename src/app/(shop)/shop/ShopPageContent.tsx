"use client"

import { useState, useEffect, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"
import { ProductCard } from "@/components/product/ProductCard"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Slider } from "@/components/ui/slider"
import { ChevronLeft, ChevronRight, Filter, X, Loader2 } from "lucide-react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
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
  product_images: { url: string; alt_text: string; is_primary: boolean; sort_order: number }[]
}

interface Category {
  id: string
  name: string
  slug: string
}

interface ColorOption {
  color: string
  color_hex: string | null
  count: number
}

interface SizeOption {
  size: string
  count: number
}

interface ShopParams {
  category?: string
  size?: string
  color?: string
  minPrice?: string
  maxPrice?: string
  sort?: string
  page?: string
  sale?: string
}

const sortOptions = [
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "name_asc", label: "Name: A to Z" },
  { value: "name_desc", label: "Name: Z to A" },
  { value: "best_selling", label: "Best Selling" },
]

const sizeOrder = ["XS", "S", "M", "L", "XL", "XXL", "One Size", "4-5Y", "6-7Y", "8-9Y", "10-11Y", "24", "25", "26", "27", "28", "29", "30", "31", "32", "33", "34", "35", "36", "38", "40"]

export function ShopPageContent({ params: initialParams }: { params: ShopParams }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [colors, setColors] = useState<ColorOption[]>([])
  const [sizes, setSizes] = useState<SizeOption[]>([])
  const [loading, setLoading] = useState(true)
  const [totalCount, setTotalCount] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [priceRange, setPriceRange] = useState([0, 500])
  const [showFilters, setShowFilters] = useState(false)

  const supabase = createClient()

  const buildQueryString = useCallback((params: ShopParams) => {
    const searchParams = new URLSearchParams()
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        searchParams.set(key, value)
      }
    })
    return searchParams.toString()
  }, [])

  const fetchData = async (params: ShopParams = {}) => {
    setLoading(true)
    try {
      // Build query for products
      let query = supabase
        .from("products")
        .select(
          `
          id,
          name,
          slug,
          short_description,
          base_price,
          compare_at_price,
          is_on_sale,
          sale_percentage,
          product_images!inner(url, alt_text, is_primary, sort_order)
        `,
          { count: "exact" }
        )
        .eq("is_active", true)

      // Apply filters
      if (params.category && params.category !== "all") {
        query = query.eq("category_id", params.category)
      }

      if (params.sale === "true") {
        query = query.eq("is_on_sale", true)
      }

      if (params.color) {
        // Filter by color through variants
        const { data: variantIds } = await supabase
          .from("product_variants")
          .select("product_id")
          .eq("color", params.color)
          .eq("is_active", true)

        if (variantIds && variantIds.length > 0) {
          query = query.in("id", variantIds.map((v) => v.product_id))
        } else {
          query = query.eq("id", "00000000-0000-0000-0000-000000000000") // No results
        }
      }

      if (params.size) {
        const { data: variantIds } = await supabase
          .from("product_variants")
          .select("product_id")
          .eq("size", params.size)
          .eq("is_active", true)

        if (variantIds && variantIds.length > 0) {
          query = query.in("id", variantIds.map((v) => v.product_id))
        } else {
          query = query.eq("id", "00000000-0000-0000-0000-000000000000")
        }
      }

      // Price range filter (using base_price)
      if (params.minPrice) {
        query = query.gte("base_price", parseFloat(params.minPrice))
      }
      if (params.maxPrice) {
        query = query.lte("base_price", parseFloat(params.maxPrice))
      }

      // Sorting
      const sort = params.sort || "newest"
      switch (sort) {
        case "price_asc":
          query = query.order("base_price", { ascending: true })
          break
        case "price_desc":
          query = query.order("base_price", { ascending: false })
          break
        case "name_asc":
          query = query.order("name", { ascending: true })
          break
        case "name_desc":
          query = query.order("name", { ascending: false })
          break
        case "best_selling":
          // Would need order count - fallback to newest
          query = query.order("created_at", { ascending: false })
          break
        default:
          query = query.order("created_at", { ascending: false })
      }

      // Pagination
      const page = parseInt(params.page || "1")
      const perPage = 20
      const from = (page - 1) * perPage
      const to = from + perPage - 1
      query = query.range(from, to)

      const { data, count, error } = await query

      if (error) throw error

      setProducts(data || [])
      setTotalCount(count || 0)
      setTotalPages(Math.ceil((count || 0) / perPage))
      setCurrentPage(page)
    } catch (error) {
      console.error("Error fetching products:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchCategories = async () => {
    const { data } = await supabase
      .from("categories")
      .select("id, name, slug")
      .eq("is_active", true)
      .is("parent_id", null)
      .order("sort_order")

    if (data) setCategories(data)
  }

  const fetchFilterOptions = async () => {
    // Fetch colors
    const { data: colorData } = await supabase
      .from("product_variants")
      .select("color, color_hex")
      .eq("is_active", true)

    if (colorData) {
      const colorMap = new Map<string, { hex: string | null; count: number }>()
      colorData.forEach((v) => {
        const key = v.color
        const existing = colorMap.get(key) || { hex: v.color_hex, count: 0 }
        existing.count++
        colorMap.set(key, existing)
      })
      setColors(
        Array.from(colorMap.entries())
          .map(([color, { hex, count }]) => ({ color, color_hex: hex, count }))
          .sort((a, b) => b.count - a.count)
      )
    }

    // Fetch sizes
    const { data: sizeData } = await supabase
      .from("product_variants")
      .select("size")
      .eq("is_active", true)

    if (sizeData) {
      const sizeMap = new Map<string, number>()
      sizeData.forEach((v) => {
        sizeMap.set(v.size, (sizeMap.get(v.size) || 0) + 1)
      })
      setSizes(
        Array.from(sizeMap.entries())
          .map(([size, count]) => ({ size, count }))
          .sort((a, b) => {
            const aIndex = sizeOrder.indexOf(a.size)
            const bIndex = sizeOrder.indexOf(b.size)
            if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex
            if (aIndex !== -1) return -1
            if (bIndex !== -1) return 1
            return a.size.localeCompare(b.size)
          })
      )
    }
  }

  useEffect(() => {
    fetchData(initialParams)
    fetchCategories()
    fetchFilterOptions()
  }, [])

  const handleFilterChange = (key: string, value: string | string[] | number[] | boolean) => {
    const newParams = { ...initialParams }
    if (value === "" || value === false || (Array.isArray(value) && value.length === 0)) {
      delete newParams[key]
    } else {
      newParams[key] = value as string
    }
    newParams.page = "1"
    router.push(`/shop?${buildQueryString(newParams)}`, { scroll: false })
  }

  const handlePriceChange = (value: number[]) => {
    setPriceRange(value)
    const newParams = { ...initialParams }
    if (value[0] > 0) newParams.minPrice = value[0].toString()
    else delete newParams.minPrice
    if (value[1] < 500) newParams.maxPrice = value[1].toString()
    else delete newParams.maxPrice
    newParams.page = "1"
    router.push(`/shop?${buildQueryString(newParams)}`, { scroll: false })
  }

  const handlePageChange = (page: number) => {
    const newParams = { ...initialParams, page: page.toString() }
    router.push(`/shop?${buildQueryString(newParams)}`, { scroll: false })
  }

  const clearAllFilters = () => {
    router.push("/shop", { scroll: false })
  }

  const hasActiveFilters = Object.keys(initialParams).some(
    (key) => key !== "page" && initialParams[key as keyof ShopParams]
  )

  return (
    <div className="flex flex-col min-h-screen">
      <div className="border-b bg-muted/30 px-4 py-4">
        <div className="mx-auto max-w-7xl">
          <h1 className="text-3xl font-display font-bold tracking-tight">
            {initialParams.category
              ? categories.find((c) => c.slug === initialParams.category)?.name ||
                "Shop"
              : initialParams.sale === "true"
              ? "Sale"
              : "All Products"}
          </h1>
          <p className="text-muted-foreground mt-1">
            {totalCount} {totalCount === 1 ? "product" : "products"} found
          </p>
        </div>
      </div>

      <div className="flex-1 px-4 py-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar Filters */}
            <aside
              className={cn(
                "lg:w-64 flex-shrink-0",
                showFilters ? "block" : "hidden lg:block"
              )}
            >
              <div className="sticky top-24 space-y-6">
                {/* Mobile filter toggle */}
                <button
                  className="lg:hidden flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium"
                  onClick={() => setShowFilters(false)}
                >
                  <Filter className="h-4 w-4" />
                  Filters ({Object.keys(initialParams).filter((k) => k !== "page").length})
                </button>

                {/* Categories */}
                <div>
                  <h3 className="font-semibold mb-3">Categories</h3>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <Checkbox
                        checked={!initialParams.category || initialParams.category === "all"}
                        onCheckedChange={(checked) =>
                          handleFilterChange("category", checked ? "all" : "")
                        }
                      />
                      <span className="text-sm">All Categories</span>
                    </label>
                    {categories.map((cat) => (
                      <label key={cat.id} className="flex items-center gap-2 cursor-pointer">
                        <Checkbox
                          checked={initialParams.category === cat.slug}
                          onCheckedChange={(checked) =>
                            handleFilterChange("category", checked ? cat.slug : "")
                          }
                        />
                        <span className="text-sm">{cat.name}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Colors */}
                {colors.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-3">Colors</h3>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {colors.map((color) => (
                        <label
                          key={color.color}
                          className="flex items-center gap-2 cursor-pointer"
                        >
                          <Checkbox
                            checked={initialParams.color === color.color}
                            onCheckedChange={(checked) =>
                              handleFilterChange("color", checked ? color.color : "")
                            }
                          />
                          <div className="flex items-center gap-2">
                            <div
                              className="h-4 w-4 rounded border"
                              style={{
                                backgroundColor:
                                  color.color_hex || color.color.toLowerCase(),
                              }}
                            />
                            <span className="text-sm capitalize">{color.color}</span>
                            <span className="text-xs text-muted-foreground">
                              ({color.count})
                            </span>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* Sizes */}
                {sizes.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-3">Sizes</h3>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {sizes.map((size) => (
                        <label
                          key={size.size}
                          className="flex items-center gap-2 cursor-pointer"
                        >
                          <Checkbox
                            checked={initialParams.size === size.size}
                            onCheckedChange={(checked) =>
                              handleFilterChange("size", checked ? size.size : "")
                            }
                          />
                          <span className="text-sm">{size.size}</span>
                          <span className="text-xs text-muted-foreground">
                            ({size.count})
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* Price Range */}
                <div>
                  <h3 className="font-semibold mb-3">Price Range</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span>${priceRange[0]}</span>
                      <span>${priceRange[1]}</span>
                    </div>
                    <Slider
                      value={priceRange}
                      onValueChange={handlePriceChange}
                      max={500}
                      step={10}
                      className="w-full"
                    />
                  </div>
                </div>

                {/* Sale Filter */}
                <div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <Checkbox
                      checked={initialParams.sale === "true"}
                      onCheckedChange={(checked) =>
                        handleFilterChange("sale", checked ? "true" : "")
                      }
                    />
                    <span className="text-sm">On Sale Only</span>
                  </label>
                </div>

                {hasActiveFilters && (
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={clearAllFilters}
                  >
                    <X className="h-4 w-4 mr-2" />
                    Clear All Filters
                  </Button>
                )}
              </div>
            </aside>

            {/* Products Grid */}
            <div className="flex-1">
              {/* Toolbar */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                <div className="lg:hidden">
                  <button
                    className="flex items-center gap-2 px-4 py-2 border rounded-lg text-sm font-medium"
                    onClick={() => setShowFilters(true)}
                  >
                    <Filter className="h-4 w-4" />
                    Filters
                    {hasActiveFilters && (
                      <span className="bg-primary text-primary-foreground text-xs px-1.5 py-0.5 rounded">
                        {Object.keys(initialParams).filter((k) => k !== "page").length}
                      </span>
                    )}
                  </button>
                </div>

                <div className="flex flex-1 sm:flex-none items-center gap-2">
                  <Label htmlFor="sort" className="text-sm font-medium">
                    Sort by:
                  </Label>
                  <Select
                    value={initialParams.sort || "newest"}
                    onValueChange={(value) => handleFilterChange("sort", value)}
                  >
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Newest" />
                    </SelectTrigger>
                    <SelectContent>
                      {sortOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="text-sm text-muted-foreground">
                  Showing {((currentPage - 1) * 20) + 1}–{Math.min(currentPage * 20, totalCount)} of {totalCount}
                </div>
              </div>

              {/* Products Grid */}
              {loading ? (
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
                      d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                    />
                  </svg>
                  <h3 className="text-xl font-semibold mb-2">No products found</h3>
                  <p className="text-muted-foreground mb-6 max-w-sm">
                    Try adjusting your filters or search terms to find what you're looking for.
                  </p>
                  <Button variant="outline" onClick={clearAllFilters}>
                    Clear All Filters
                  </Button>
                </div>
              ) : (
                <>
                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {products.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-center gap-2 mt-10">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                        aria-label="Previous page"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                      {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                        let pageNum: number
                        if (totalPages <= 5) {
                          pageNum = i + 1
                        } else if (currentPage <= 3) {
                          pageNum = i + 1
                        } else if (currentPage >= totalPages - 2) {
                          pageNum = totalPages - 4 + i
                        } else {
                          pageNum = currentPage - 2 + i
                        }
                        return (
                          <Button
                            key={pageNum}
                            variant={currentPage === pageNum ? "default" : "outline"}
                            size="icon"
                            onClick={() => handlePageChange(pageNum)}
                          >
                            {pageNum}
                          </Button>
                        )
                      })}
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        aria-label="Next page"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}