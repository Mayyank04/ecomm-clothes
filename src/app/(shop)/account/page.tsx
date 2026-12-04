import { Metadata } from "next"
import { AccountPageContent } from "./AccountPageContent"

export const metadata: Metadata = {
  title: "My Account",
  description: "Manage your account, orders, and preferences.",
}

export default function AccountPage() {
  return <AccountPageContent />
}