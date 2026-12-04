import { Metadata } from "next"
import { SearchPageContent } from "./SearchPageContent"

export const metadata: Metadata = {
  title: "Search Results",
  description: "Search for products, categories, and more.",
}

interface SearchPageProps {
  searchParams: Promise<{ q?: string; category?: string }>
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams
  return <SearchPageContent query={params.q || ""} category={params.category} />
}