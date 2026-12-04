import { Metadata } from "next"
import { createClient } from "@/lib/supabase/server"
import { ShopPageContent } from "./ShopPageContent"

export const metadata: Metadata = {
  title: "Shop All",
  description: "Browse our complete collection of clothing and accessories for men, women, and kids.",
}

interface ShopPageProps {
  searchParams: Promise<{
    category?: string
    size?: string
    color?: string
    minPrice?: string
    maxPrice?: string
    sort?: string
    page?: string
    sale?: string
  }>
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const params = await searchParams
  return <ShopPageContent params={params} />
}