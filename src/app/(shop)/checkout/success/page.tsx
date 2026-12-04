import { Metadata } from "next"
import { SuccessPageContent } from "./SuccessPageContent"

export const metadata: Metadata = {
  title: "Order Confirmed",
  description: "Your order has been placed successfully.",
}

interface SuccessPageProps {
  searchParams: Promise<{ order?: string }>
}

export default async function SuccessPage({ searchParams }: SuccessPageProps) {
  const params = await searchParams
  return <SuccessPageContent orderNumber={params.order} />
}