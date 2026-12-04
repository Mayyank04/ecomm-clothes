"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Loader2, Package, Heart, MapPin, User, Settings, LogOut, Bell, CreditCard, Calendar, CheckCircle, Truck, AlertCircle, XCircle } from "lucide-react"
import { formatDate, formatPrice, cn } from "@/lib/utils"
import { toast } from "@/components/ui/use-toast"

interface Order {
  id: string
  order_number: string
  status: string
  payment_status: string
  total: number
  created_at: string
  shipped_at: string | null
  delivered_at: string | null
  tracking_number: string | null
  order_items: {
    quantity: number
    product_name: string
    variant_size: string
    variant_color: string
    unit_price: number
    total_price: number
    products: { slug: string; product_images: { url: string }[] }
  }[]
}

interface WishlistItem {
  id: string
  created_at: string
  products: {
    id: string
    name: string
    slug: string
    base_price: number
    compare_at_price: number | null
    is_on_sale: boolean
    sale_percentage: number
    product_images: { url: string; alt_text: string }[]
    product_variants: { price: number; stock: number }[]
  }
}

interface Address {
  id: string
  type: string
  first_name: string
  last_name: string
  company: string | null
  address_line1: string
  address_line2: string | null
  city: string
  state: string
  postal_code: string
  country: string
  phone: string
  is_default: boolean
}

interface Profile {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  phone: string | null
  date_of_birth: string | null
  gender: string | null
  marketing_opt_in: boolean
}

export function AccountPageContent() {
  const [activeTab, setActiveTab] = useState("dashboard")
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [orders, setOrders] = useState<Order[]>([])
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([])
  const [addresses, setAddresses] = useState<Address[]>([])
  const [saving, setSaving] = useState(false)

  const supabase = createClient()
  const router = useRouter()

  const fetchData = async () => {
    setLoading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push("/login?redirect=/account")
        return
      }

      // Fetch profile
      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single()

      if (profileData) setProfile(profileData)

      // Fetch orders
      const { data: ordersData } = await supabase
        .from("orders")
        .select(`
          *,
          order_items (
            quantity,
            product_name,
            variant_size,
            variant_color,
            unit_price,
            total_price,
            products (slug, product_images (url))
          )
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })

      if (ordersData) setOrders(ordersData as Order[])

      // Fetch wishlist
      const { data: wishlistData } = await supabase
        .from("wishlist")
        .select(`
          *,
          products (
            id,
            name,
            slug,
            base_price,
            compare_at_price,
            is_on_sale,
            sale_percentage,
            product_images (url, alt_text),
            product_variants (price, stock)
          )
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })

      if (wishlistData) setWishlistItems(wishlistData as WishlistItem[])

      // Fetch addresses
      const { data: addressesData } = await supabase
        .from("addresses")
        .select("*")
        .eq("user_id", user.id)
        .order("is_default", { ascending: false })

      if (addressesData) setAddresses(addressesData as Address[])
    } catch (error) {
      console.error("Error fetching account data:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleUpdateProfile = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSaving(true)
    try {
      const formData = new FormData(e.currentTarget)
      const updates = {
        full_name: formData.get("full_name") as string,
        phone: formData.get("phone") as string,
      }

      const { error } = await supabase
        .from("profiles")
        .update(updates)
        .eq("id", profile?.id)

      if (error) throw error

      setProfile(prev => prev ? { ...prev, ...updates } : null)
      toast({ title: "Profile updated", description: "Your profile has been updated successfully." })
    } catch (error) {
      toast({ title: "Error", description: "Failed to update profile", variant: "destructive" })
    } finally {
      setSaving(false)
    }
  }

  const handleAddAddress = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSaving(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const formData = new FormData(e.currentTarget)
      const address = {
        user_id: user.id,
        type: formData.get("type") as string,
        first_name: formData.get("first_name") as string,
        last_name: formData.get("last_name") as string,
        company: formData.get("company") as string,
        address_line1: formData.get("address_line1") as string,
        address_line2: formData.get("address_line2") as string,
        city: formData.get("city") as string,
        state: formData.get("state") as string,
        postal_code: formData.get("postal_code") as string,
        country: formData.get("country") as string,
        phone: formData.get("phone") as string,
        is_default: formData.get("is_default") === "on",
      }

      const { data, error } = await supabase
        .from("addresses")
        .insert(address)
        .select()
        .single()

      if (error) throw error

      setAddresses(prev => [...prev, data as Address])
      toast({ title: "Address added", description: "Your new address has been saved." })
    } catch (error) {
      toast({ title: "Error", description: "Failed to add address", variant: "destructive" })
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteAddress = async (addressId: string) => {
    if (!confirm("Are you sure you want to delete this address?")) return

    try {
      const { error } = await supabase
        .from("addresses")
        .delete()
        .eq("id", addressId)

      if (error) throw error

      setAddresses(prev => prev.filter(a => a.id !== addressId))
      toast({ title: "Address deleted" })
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete address", variant: "destructive" })
    }
  }

  const handleRemoveFromWishlist = async (productId: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { error } = await supabase
        .from("wishlist")
        .delete()
        .eq("user_id", user.id)
        .eq("product_id", productId)

      if (error) throw error

      setWishlistItems(prev => prev.filter(item => item.products.id !== productId))
      toast({ title: "Removed from wishlist" })
    } catch (error) {
      toast({ title: "Error", description: "Failed to remove item", variant: "destructive" })
    }
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push("/")
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      pending: "bg-yellow-100 text-yellow-800",
      confirmed: "bg-blue-100 text-blue-800",
      processing: "bg-purple-100 text-purple-800",
      shipped: "bg-indigo-100 text-indigo-800",
      delivered: "bg-green-100 text-green-800",
      cancelled: "bg-red-100 text-red-800",
      refunded: "bg-gray-100 text-gray-800",
    }
    return variants[status] || "bg-muted text-muted-foreground"
  }

  if (loading) {
    return (
      <div className="px-4 py-8">
        <div className="mx-auto max-w-4xl animate-pulse space-y-6">
          <div className="h-8 bg-muted rounded w-1/3" />
          <div className="grid gap-6 md:grid-cols-3">
            <div className="md:col-span-2 space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-32 bg-muted rounded" />
              ))}
            </div>
            <div className="space-y-4">
              <div className="h-64 bg-muted rounded" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 py-8">
      <div className="mx-auto max-w-4xl">
        {/* Profile Header */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row md:items-center gap-6">
              <Avatar className="h-20 w-20">
                <AvatarImage src={profile?.avatar_url || ""} alt={profile?.full_name || "User"} />
                <AvatarFallback className="text-2xl font-bold">
                  {profile?.full_name?.[0] || profile?.email?.[0]?.toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 text-center md:text-left">
                <h1 className="text-2xl font-bold">{profile?.full_name || "Welcome"}</h1>
                <p className="text-muted-foreground">{profile?.email}</p>
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mt-4">
                  <Button variant="outline" size="sm" onClick={handleSignOut}>
                    <LogOut className="h-4 w-4 mr-2" />
                    Sign Out
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-6">
            <TabsTrigger value="dashboard">
              <User className="h-4 w-4 mr-2" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="orders">
              <Package className="h-4 w-4 mr-2" />
              Orders
            </TabsTrigger>
            <TabsTrigger value="wishlist">
              <Heart className="h-4 w-4 mr-2" />
              Wishlist
            </TabsTrigger>
            <TabsTrigger value="addresses">
              <MapPin className="h-4 w-4 mr-2" />
              Addresses
            </TabsTrigger>
          </TabsList>

          {/* Dashboard */}
          <TabsContent value="dashboard" className="space-y-6">
            <div className="grid gap-4 md:grid-cols-3">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-primary/10 rounded-lg">
                      <Package className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total Orders</p>
                      <p className="text-2xl font-bold">{orders.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-green/10 rounded-lg">
                      <CheckCircle className="h-6 w-6 text-green" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Delivered</p>
                      <p className="text-2xl font-bold">
                        {orders.filter(o => o.status === "delivered").length}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-blue/10 rounded-lg">
                      <Truck className="h-6 w-6 text-blue" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">In Transit</p>
                      <p className="text-2xl font-bold">
                        {orders.filter(o => ["confirmed", "processing", "shipped"].includes(o.status)).length}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Orders */}
            {orders.length > 0 && (
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Recent Orders</CardTitle>
                  <Button variant="ghost" size="sm" asChild>
                    <Link href="/account?tab=orders">View All</Link>
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {orders.slice(0, 3).map((order) => (
                      <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-4">
                          <div className="p-2 bg-muted rounded-lg">
                            <Package className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="font-medium">{order.order_number}</p>
                            <p className="text-sm text-muted-foreground">{formatDate(order.created_at)}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className={cn("px-3 py-1 rounded-full text-xs font-medium", getStatusBadge(order.status))}>
                            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                          </span>
                          <span className="font-semibold">{formatPrice(order.total)}</span>
                          <Button variant="ghost" size="sm" asChild>
                            <Link href={`/account/orders/${order.id}`}>View</Link>
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <Button variant="outline" className="h-auto p-4 flex flex-col items-start gap-2" asChild>
                  <Link href="/shop?category=new">
                    <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Package className="h-5 w-5 text-primary" />
                    </div>
                    <span className="font-medium">Shop New Arrivals</span>
                    <span className="text-sm text-muted-foreground">Browse latest collection</span>
                  </Link>
                </Button>
                <Button variant="outline" className="h-auto p-4 flex flex-col items-start gap-2" asChild>
                  <Link href="/account/wishlist">
                    <div className="w-10 h-10 bg-red/10 rounded-lg flex items-center justify-center">
                      <Heart className="h-5 w-5 text-red" />
                    </div>
                    <span className="font-medium">My Wishlist</span>
                    <span className="text-sm text-muted-foreground">{wishlistItems.length} saved items</span>
                  </Link>
                </Button>
                <Button variant="outline" className="h-auto p-4 flex flex-col items-start gap-2" asChild>
                  <Link href="/account/addresses">
                    <div className="w-10 h-10 bg-blue/10 rounded-lg flex items-center justify-center">
                      <MapPin className="h-5 w-5 text-blue" />
                    </div>
                    <span className="font-medium">Manage Addresses</span>
                    <span className="text-sm text-muted-foreground">{addresses.length} saved</span>
                  </Link>
                </Button>
                <Button variant="outline" className="h-auto p-4 flex flex-col items-start gap-2" asChild>
                  <Link href="/account?tab=settings">
                    <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center">
                      <Settings className="h-5 w-5" />
                    </div>
                    <span className="font-medium">Account Settings</span>
                    <span className="text-sm text-muted-foreground">Update preferences</span>
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Orders */}
          <TabsContent value="orders" className="space-y-4">
            {orders.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Package className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No orders yet</h3>
                  <p className="text-muted-foreground mb-6">When you place an order, it will appear here.</p>
                  <Button asChild>
                    <Link href="/shop">Start Shopping</Link>
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <Card key={order.id}>
                    <CardHeader className="flex flex-row items-center justify-between py-4">
                      <div className="flex items-center gap-4">
                        <span className={cn("px-3 py-1 rounded-full text-sm font-medium", getStatusBadge(order.status))}>
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </span>
                        <div>
                          <p className="font-medium">{order.order_number}</p>
                          <p className="text-sm text-muted-foreground">{formatDate(order.created_at)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="font-semibold">{formatPrice(order.total)}</span>
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/account/orders/${order.id}`}>View Details</Link>
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {order.order_items.slice(0, 3).map((item, index) => (
                          <div key={index} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                            {item.products.product_images?.[0] && (
                              <img
                                src={item.products.product_images[0].url}
                                alt={item.product_name}
                                className="h-12 w-12 rounded object-cover"
                              />
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="font-medium line-clamp-1">{item.product_name}</p>
                              <p className="text-sm text-muted-foreground">
                                {item.variant_color} / {item.variant_size} • Qty: {item.quantity}
                              </p>
                            </div>
                            <p className="font-medium">{formatPrice(item.total_price)}</p>
                          </div>
                        ))}
                        {order.order_items.length > 3 && (
                          <p className="text-sm text-muted-foreground text-center">
                            +{order.order_items.length - 3} more items
                          </p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Wishlist */}
          <TabsContent value="wishlist" className="space-y-4">
            {wishlistItems.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Heart className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Your wishlist is empty</h3>
                  <p className="text-muted-foreground mb-6">Save items you love for later.</p>
                  <Button asChild>
                    <Link href="/shop">Start Shopping</Link>
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {wishlistItems.map((item) => {
                  const product = item.products
                  const image = product.product_images?.[0]
                  const hasSale = product.is_on_sale && product.sale_percentage > 0
                  const displayPrice = hasSale && product.compare_at_price
                    ? product.compare_at_price
                    : product.base_price
                  const salePrice = hasSale ? product.base_price : null
                  const inStock = product.product_variants?.some((v: any) => v.stock > 0) ?? true

                  return (
                    <Card key={product.id} className="group relative flex flex-col">
                      <div className="absolute top-2 right-2">
                        <button
                          onClick={() => handleRemoveFromWishlist(product.id)}
                          className="p-2 bg-background/80 rounded-full hover:bg-destructive/10 hover:text-destructive transition-colors opacity-0 group-hover:opacity-100"
                          aria-label="Remove from wishlist"
                        >
                          <XCircle className="h-4 w-4" />
                        </button>
                      </div>
                      <Link href={`/shop/${product.slug}`} className="block">
                        <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-muted mb-3">
                          {image ? (
                            <img
                              src={image.url}
                              alt={image.alt_text || product.name}
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-muted-foreground">No image</div>
                          )}
                          {hasSale && (
                            <div className="absolute top-2 left-2">
                              <span className="bg-destructive text-destructive-foreground text-xs font-medium px-2 py-1 rounded">
                                -{product.sale_percentage}%
                              </span>
                            </div>
                          )}
                          {!inStock && (
                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                              <span className="bg-destructive text-destructive-foreground px-3 py-1 rounded text-sm font-medium">
                                Out of Stock
                              </span>
                            </div>
                          )}
                        </div>
                      </Link>
                      <div className="flex-1 flex flex-col">
                        <Link href={`/shop/${product.slug}`} className="block">
                          <h3 className="font-medium text-sm line-clamp-1 group-hover:text-primary transition-colors mb-1">
                            {product.name}
                          </h3>
                        </Link>
                        <div className="mt-auto flex items-center gap-2">
                          {salePrice ? (
                            <>
                              <span className="text-sm font-semibold text-primary">
                                {formatPrice(salePrice)}
                              </span>
                              <span className="text-sm text-muted-foreground line-through">
                                {formatPrice(displayPrice)}
                              </span>
                            </>
                          ) : (
                            <span className="text-sm font-semibold">
                              {formatPrice(displayPrice)}
                            </span>
                          )}
                        </div>
                        <Button className="w-full mt-3" size="sm" disabled={!inStock} asChild>
                          <Link href={`/shop/${product.slug}`}>
                            {inStock ? "Add to Cart" : "Out of Stock"}
                          </Link>
                        </Button>
                      </div>
                    </Card>
                  )
                })}
              </div>
            )}
          </TabsContent>

          {/* Addresses */}
          <TabsContent value="addresses" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Saved Addresses</h2>
              <Button onClick={() => setShowAddAddress(true)}>Add New Address</Button>
            </div>

            {addresses.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <MapPin className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No saved addresses</h3>
                  <p className="text-muted-foreground mb-6">Save addresses for faster checkout.</p>
                  <Button onClick={() => setShowAddAddress(true)}>Add Your First Address</Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {addresses.map((address) => (
                  <Card key={address.id}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-3">
                            <span className="font-medium">{address.first_name} {address.last_name}</span>
                            {address.is_default && (
                              <span className="px-2 py-0.5 bg-primary/10 text-primary text-xs rounded-full">
                                Default
                              </span>
                            )}
                          </div>
                          <address className="not-italic text-sm text-muted-foreground space-y-1">
                            {address.company && <p>{address.company}</p>}
                            <p>{address.address_line1}</p>
                            {address.address_line2 && <p>{address.address_line2}</p>}
                            <p>{address.city}, {address.state} {address.postal_code}</p>
                            <p>{address.country}</p>
                            <p>{address.phone}</p>
                          </address>
                        </div>
                        <div className="flex flex-col gap-2 ml-4">
                          <Button variant="outline" size="sm" onClick={() => {}}>Edit</Button>
                          <Button variant="ghost" size="sm" onClick={() => handleDeleteAddress(address.id)}>Delete</Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}