import { Metadata } from "next"
import { CartPageContent } from "./CartPageContent"

export const metadata: Metadata = {
  title: "Shopping Cart",
  description: "Review your shopping cart and proceed to checkout.",
}

export default function CartPage() {
  return <CartPageContent />
}