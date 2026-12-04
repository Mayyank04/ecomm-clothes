import { Metadata } from "next"
import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { ProductDetail } from "./ProductDetailContent"

interface ProductPageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params
  const supabase = await createClient()

  const { data: product } = await supabase
    .from("products")
    .select("name, short_description, meta_title, meta_description, product_images!inner(url)")
    .eq("slug", slug)
    .eq("is_active", true)
    .single()

  if (!product) {
    return { title: "Product Not Found" }
  }

  const primaryImage = product.product_images?.[0]?.url

  return {
    title: product.meta_title || product.name,
    description: product.meta_description || product.short_description || `Shop ${product.name} at StyleHaven`,
    openGraph: {
      title: product.meta_title || product.name,
      description: product.meta_description || product.short_description || `Shop ${product.name} at StyleHaven`,
      images: primaryImage ? [{ url: primaryImage }] : [],
      type: "product.retail",
    },
    twitter: {
      card: "summary_large_image",
      title: product.meta_title || product.name,
      description: product.meta_description || product.short_description || `Shop ${product.name} at StyleHaven`,
      images: primaryImage ? [primaryImage] : [],
    },
  }
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: product } = await supabase
    .from("products")
    .select(`
      *,
      category:categories(name, slug),
      product_images!inner(url, alt_text, is_primary, sort_order),
      product_variants!inner(
        id,
        size,
        color,
        color_hex,
        price,
        compare_at_price,
        stock,
        sku,
        is_active
      )
    `)
    .eq("slug", slug)
    .eq("is_active", true)
    .single()

  if (!product) {
    notFound()
  }

  return <ProductDetail product={product} />
}