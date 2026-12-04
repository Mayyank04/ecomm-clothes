import { Metadata } from "next"
import { CheckoutPageContent } from "./CheckoutPageContent"

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your purchase securely.",
}

export default function CheckoutPage() {
  return <CheckoutPageContent />
}