"use client"

import Link from "next/link"
import { useState } from "react"
import { Menu, X, ShoppingBag, Heart, User, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CartDrawer } from "@/components/cart/CartDrawer"
import { cn } from "@/lib/utils"

const navigation = [
  { name: "New Arrivals", href: "/shop?category=new" },
  { name: "Men", href: "/shop?category=men" },
  { name: "Women", href: "/shop?category=women" },
  { name: "Kids", href: "/shop?category=kids" },
  { name: "Accessories", href: "/shop?category=accessories" },
  { name: "Sale", href: "/shop?sale=true" },
]

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      {/* Top Bar */}
      <div className="hidden md:flex h-10 items-center justify-center bg-muted/50 px-4 text-xs text-muted-foreground">
        Free shipping on orders over $100 • Free 30-day returns
      </div>

      {/* Main Header */}
      <div className="flex h-16 items-center gap-4 px-4">
        {/* Mobile Menu Button */}
        <button
          className="md:hidden p-2"
          onClick={() => setIsMenuOpen(true)}
          aria-label="Open menu"
        >
          <Menu className="h-6 w-6" />
        </button>

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-display font-bold text-xl tracking-tight" aria-label="Go to homepage">
          <span className="text-primary">STYLE</span>
          <span className="text-foreground">HAVEN</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex flex-1 items-center justify-center gap-6" aria-label="Main navigation">
          {navigation.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.name}
            </Link>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Search */}
          <button
            className="relative p-2 text-muted-foreground hover:text-foreground md:hidden"
            onClick={() => setIsSearchOpen(true)}
            aria-label="Search"
          >
            <Search className="h-5 w-5" />
          </button>

          {/* Wishlist */}
          <Link
            href="/account/wishlist"
            className="relative p-2 text-muted-foreground hover:text-foreground"
            aria-label="Wishlist"
          >
            <Heart className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-primary-foreground text-[10px]">
              3
            </span>
          </Link>

          {/* Cart */}
          <button
            className="relative p-2 text-muted-foreground hover:text-foreground"
            onClick={() => setIsCartOpen(true)}
            aria-label="Shopping cart"
          >
            <ShoppingBag className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-primary-foreground text-[10px]">
              2
            </span>
          </button>

          {/* Account */}
          <Link
            href="/account"
            className="p-2 text-muted-foreground hover:text-foreground md:hidden"
            aria-label="Account"
          >
            <User className="h-5 w-5" />
          </Link>
        </div>
      </div>

      {/* Mobile Search */}
      {isSearchOpen && (
        <div className="md:hidden border-t px-4 py-4">
          <form className="relative" role="search">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              placeholder="Search products..."
              className="w-full h-10 rounded-md border border-input bg-background pl-10 pr-4 py-2 text-sm"
              autoFocus
            />
          </form>
        </div>
      )}

      {/* Mobile Menu Drawer */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-black/50" onClick={() => setIsMenuOpen(false)} />
          <div className="fixed right-0 top-0 h-full w-full max-w-sm bg-background shadow-xl">
            <div className="flex h-16 items-center justify-between border-b px-4">
              <span className="font-semibold">Menu</span>
              <button
                onClick={() => setIsMenuOpen(false)}
                className="p-2 text-muted-foreground hover:text-foreground"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="p-4 space-y-2" aria-label="Mobile navigation">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="block py-3 text-base font-medium text-foreground"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ))}
              <hr className="my-4" />
              <Link
                href="/account"
                className="block py-3 text-base font-medium text-foreground flex items-center gap-3"
                onClick={() => setIsMenuOpen(false)}
              >
                <User className="h-5 w-5" />
                My Account
              </Link>
              <Link
                href="/account/wishlist"
                className="block py-3 text-base font-medium text-foreground flex items-center gap-3"
                onClick={() => setIsMenuOpen(false)}
              >
                <Heart className="h-5 w-5" />
                Wishlist
              </Link>
            </nav>
          </div>
        </div>
      )}

      {/* Cart Drawer */}
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </header>
  )
}