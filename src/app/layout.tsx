import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"
import { Toaster } from "@/components/ui/toaster"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: {
    default: "StyleHaven - Curated Fashion for Modern Wardrobe",
    template: "%s | StyleHaven",
  },
  description: "Discover curated fashion for the modern wardrobe. Quality clothing, accessories, and more. Free shipping on orders over $100.",
  keywords: ["fashion", "clothing", "ecommerce", "men's fashion", "women's fashion", "kids clothing", "accessories"],
  authors: [{ name: "StyleHaven" }],
  creator: "StyleHaven",
  publisher: "StyleHaven",
  robots: "index, follow",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://stylehaven.com",
    siteName: "StyleHaven",
    title: "StyleHaven - Curated Fashion for Modern Wardrobe",
    description: "Discover curated fashion for the modern wardrobe. Quality clothing, accessories, and more.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "StyleHaven - Curated Fashion",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "StyleHaven - Curated Fashion for Modern Wardrobe",
    description: "Discover curated fashion for the modern wardrobe. Quality clothing, accessories, and more.",
    images: ["/og-image.jpg"],
  },
  verification: {
    google: "google-site-verification-code",
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <Toaster />
      </body>
    </html>
  )
}