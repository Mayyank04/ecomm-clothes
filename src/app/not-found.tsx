"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Home, Search, RotateCcw } from "lucide-react"

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-muted/30">
      <div className="text-center max-w-md">
        <div className="mb-8">
          <span className="text-9xl font-bold text-muted-foreground/20">404</span>
        </div>
        <h1 className="text-3xl font-bold mb-4">Page Not Found</h1>
        <p className="text-muted-foreground mb-8 max-w-sm mx-auto">
          Sorry, we couldn't find the page you're looking for. It might have been moved or doesn't exist.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button asChild>
            <Link href="/">
              <Home className="mr-2 h-4 w-4" />
              Go Home
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/shop">
              <Search className="mr-2 h-4 w-4" />
              Browse Shop
            </Link>
          </Button>
        </div>
        <div className="mt-8 flex items-center justify-center gap-4 text-sm text-muted-foreground">
          <span>Or try:</span>
          <Button variant="ghost" size="sm" onClick={() => window.history.back()}>
            <RotateCcw className="mr-2 h-4 w-4" />
            Go Back
          </Button>
        </div>
      </div>
    </div>
  )
}