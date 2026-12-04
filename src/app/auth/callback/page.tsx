import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Authenticating...",
  robots: "noindex, nofollow",
}

export default async function AuthCallbackPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string; redirect?: string; next?: string }>
}) {
  const { code, redirect = "/account", next } = await searchParams

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error) {
      const finalRedirect = next || redirect
      return redirect(finalRedirect)
    }
  }

  // If there's an error or no code, redirect to login with error
  return redirect(`/login?error=auth_callback_failed&redirect=${redirect}`)
}