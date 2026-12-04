"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { CheckCircle, Package, Truck, Mail, Loader2, ArrowLeft } from "lucide-react"
import { formatDate, formatPrice } from "@/lib/utils"

interface Order {
  id: string
  order_number: string
  status: string
  payment_status: string
  total: number
  created_at: string
  shipping_method: string | null
  tracking_number: string | null
  shipping_first_name: string
  shipping_last_name: string
  shipping_address_line1: string
  shipping_address_line2: string | null
  shipping_city: string
  shipping_state: string
  shipping_postal_code: string
  shipping_country: string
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

export function SuccessPageContent({ orderNumber }: { orderNumber?: string }) {
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)

  const supabase = createClient()

  useEffect(() => {
    if (!orderNumber) {
      setLoading(false)
      return
    }

    const fetchOrder = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser()

        let query = supabase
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
          .eq("order_number", orderNumber)
          .single()

        if (user) {
          query = query.eq("user_id", user.id)
        }

        const { data, error } = await query

        if (!error && data) {
          setOrder(data as Order)
        }
      } catch (error) {
        console.error("Error fetching order:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchOrder()
  }, [orderNumber])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-12">
        <div className="animate-pulse space-y-4 max-w-md mx-auto">
          <div className="h-8 bg-muted rounded w-1/2" />
          <div className="h-32 bg-muted rounded" />
          <div className="h-8 bg-muted rounded w-3/4" />
        </div>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-12">
        <Card className="max-w-md mx-auto">
          <CardContent className="py-12 text-center">
            <CheckCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <h2 className="text-xl font-bold mb-2">Order Not Found</h2>
            <p className="text-muted-foreground mb-6">
              We couldn't find an order with that number. Please check your email for the confirmation.
            </p>
            <Link href="/account">
              <Button>Go to Account</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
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

  return (
    <div className="px-4 py-12">
      <div className="mx-auto max-w-3xl">
        {/* Success Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 mb-6">
            <CheckCircle className="h-10 w-10 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold mb-2">Order Confirmed!</h1>
          <p className="text-muted-foreground text-lg">
            Thank you for your order, {order.shipping_first_name}!
          </p>
          <p className="text-muted-foreground mt-2">
            Your order number is <strong>{order.order_number}</strong>
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            A confirmation email has been sent to your email address.
          </p>
        </div>

        {/* Order Details */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Order Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Order Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Order Number</span>
                <span className="font-medium">{order.order_number}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Order Date</span>
                <span>{formatDate(order.created_at)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Payment Status</span>
                <span className="font-medium capitalize">{order.payment_status}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Order Status</span>
                <span className={getStatusBadge(order.status)}>{order.status.charAt(0).toUpperCase() + order.status.slice(1)}</span>
              </div>
              {order.shipping_method && (
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Shipping Method</span>
                  <span className="font-medium">{order.shipping_method}</span>
                </div>
              )}
              {order.tracking_number && (
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Tracking Number</span>
                  <span className="font-medium font-mono text-sm">{order.tracking_number}</span>
                </div>
              )}

              <div className="border-t pt-4 space-y-3">
                <div className="flex justify-between text-sm">
                  <span>Subtotal</span>
                  <span>{formatPrice(order.subtotal)}</span>
                </div>
                {order.discount_amount > 0 && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Discount</span>
                    <span>-{formatPrice(order.discount_amount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span>Shipping</span>
                  <span>{order.shipping_cost === 0 ? "Free" : formatPrice(order.shipping_cost)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Tax</span>
                  <span>{formatPrice(order.tax_amount)}</span>
                </div>
                <div className="border-t pt-2"></div>
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span>{formatPrice(order.total)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Shipping Address */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck className="h-5 w-5" />
                Shipping Address
              </CardTitle>
            </CardHeader>
            <CardContent>
              <address className="not-italic space-y-1">
                <p className="font-medium">{order.shipping_first_name} {order.shipping_last_name}</p>
                <p>{order.shipping_address_line1}</p>
                {order.shipping_address_line2 && <p>{order.shipping_address_line2}</p>}
                <p>{order.shipping_city}, {order.shipping_state} {order.shipping_postal_code}</p>
                <p>{order.shipping_country}</p>
              </address>
            </CardContent>
          </Card>

          {/* Order Items */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Order Items</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {order.order_items.map((item, index) => (
                  <div key={index} className="flex gap-4 p-4 border rounded-lg">
                    {item.products.product_images?.[0] && (
                      <img
                        src={item.products.product_images[0].url}
                        alt={item.product_name}
                        className="h-16 w-16 rounded object-cover"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <Link href={`/shop/${item.products.slug}`} className="font-medium line-clamp-1 block hover:text-primary">
                        {item.product_name}
                      </Link>
                      <p className="text-sm text-muted-foreground">
                        {item.variant_color} / {item.variant_size} • Qty: {item.quantity}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{formatPrice(item.total_price)}</p>
                      <p className="text-sm text-muted-foreground">{formatPrice(item.unit_price)} each</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Next Steps */}
          <Card className="lg:col-span-2 border-primary">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-primary">
                <Mail className="h-5 w-5" />
                What Happens Next?
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-primary font-bold text-sm">1</span>
                  </div>
                  <div>
                    <p className="font-medium">Order Confirmation</p>
                    <p className="text-sm text-muted-foreground">You'll receive an email confirmation with your order details.</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-primary font-bold text-sm">2</span>
                  </div>
                  <div>
                    <p className="font-medium">Order Processing</p>
                    <p className="text-sm text-muted-foreground">We'll prepare your items for shipment within 1-2 business days.</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-primary font-bold text-sm">3</span>
                  </div>
                  <div>
                    <p className="font-medium">Shipment & Tracking</p>
                    <p className="text-sm text-muted-foreground">You'll receive a shipping confirmation with tracking information.</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-primary font-bold text-sm">4</span>
                  </div>
                  <div>
                    <p className="font-medium">Delivery</p>
                    <p className="text-sm text-muted-foreground">Your order will arrive based on the shipping method selected.</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="lg:col-span-2 flex flex-wrap gap-4 justify-center">
            <Button variant="outline" asChild className="w-full sm:w-auto">
              <Link href="/account/orders">
                <ArrowLeft className="mr-2 h-4 w-4" />
                View Order History
              </Link>
            </Button>
            <Button asChild className="w-full sm:w-auto">
              <Link href="/shop">
                Continue Shopping
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}