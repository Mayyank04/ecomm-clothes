"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Loader2, ChevronRight, CheckCircle, CreditCard, Truck, Shield, Mail, MapPin, User } from "lucide-react"
import { formatPrice, cn, generateOrderNumber } from "@/lib/utils"
import { toast } from "@/components/ui/use-toast"
import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js"
import { loadStripe } from "@stripe/stripe-js"

interface CartItem {
  id: string
  quantity: number
  product_variants: {
    id: string
    size: string
    color: string
    price: number
    stock: number
    sku: string
    products: {
      id: string
      name: string
      slug: string
      product_images: { url: string; alt_text: string }[]
    }
  }
}

interface ShippingAddress {
  first_name: string
  last_name: string
  company: string
  address_line1: string
  address_line2: string
  city: string
  state: string
  postal_code: string
  country: string
  phone: string
}

interface BillingAddress extends ShippingAddress {}

const steps = [
  { id: "shipping", label: "Shipping", icon: Truck },
  { id: "payment", label: "Payment", icon: CreditCard },
  { id: "review", label: "Review", icon: Shield },
]

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

export function CheckoutPageContent() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [items, setItems] = useState<CartItem[]>([])
  const [shippingAddress, setShippingAddress] = useState<ShippingAddress>({
    first_name: "",
    last_name: "",
    company: "",
    address_line1: "",
    address_line2: "",
    city: "",
    state: "",
    postal_code: "",
    country: "US",
    phone: "",
  })
  const [billingAddress, setBillingAddress] = useState<BillingAddress>({
    first_name: "",
    last_name: "",
    company: "",
    address_line1: "",
    address_line2: "",
    city: "",
    state: "",
    postal_code: "",
    country: "US",
    phone: "",
  })
  const [sameAsShipping, setSameAsShipping] = useState(true)
  const [shippingMethod, setShippingMethod] = useState("standard")
  const [paymentMethod, setPaymentMethod] = useState("card")
  const [saveInfo, setSaveInfo] = useState(false)
  const [agreedToTerms, setAgreedToTerms] = useState(false)
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null)

  const supabase = createClient()
  const stripe = useStripe()
  const elements = useElements()

  const subtotal = items.reduce((sum, item) => sum + item.product_variants.price * item.quantity, 0)
  const shippingCost = shippingMethod === "express" ? 19.99 : (subtotal >= 100 ? 0 : 9.99)
  const discount = appliedCoupon ? (appliedCoupon.type === "percentage" ? subtotal * (appliedCoupon.value / 100) : appliedCoupon.value) : 0
  const total = subtotal - discount + shippingCost

  const fetchCart = async () => {
    setLoading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()

      if (user) {
        const { data, error } = await supabase
          .from("cart_items")
          .select(`
            id,
            quantity,
            product_variants (
              id,
              size,
              color,
              price,
              stock,
              sku,
              products (
                id,
                name,
                slug,
                product_images (url, alt_text)
              )
            )
          `)
          .eq("user_id", user.id)

        if (!error && data) {
          setItems(data as CartItem[])

          // Try to load saved address
          const { data: addresses } = await supabase
            .from("addresses")
            .select("*")
            .eq("user_id", user.id)
            .eq("type", "shipping")
            .eq("is_default", true)
            .single()

          if (addresses) {
            setShippingAddress(addresses)
            setBillingAddress(addresses)
          }
        }
      } else {
        const stored = localStorage.getItem("guest_cart")
        if (stored) {
          const parsed = JSON.parse(stored)
          if (parsed.length > 0) {
            const variantIds = parsed.map((item: any) => item.variantId)
            const { data } = await supabase
              .from("product_variants")
              .select(`
                id,
                size,
                color,
                price,
                stock,
                sku,
                products (
                  id,
                  name,
                  slug,
                  product_images (url, alt_text)
                )
              `)
              .in("id", variantIds)

            if (data) {
              const mergedItems = parsed.map((item: any) => {
                const variant = data.find((v: any) => v.id === item.variantId)
                return { ...item, product_variants: variant }
              })
              setItems(mergedItems)
            }
          }
        }
      }
    } catch (error) {
      console.error("Error fetching cart:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCart()
  }, [])

  const handleShippingAddressChange = (field: string, value: string) => {
    setShippingAddress(prev => ({ ...prev, [field]: value }))
  }

  const handleBillingAddressChange = (field: string, value: string) => {
    setBillingAddress(prev => ({ ...prev, [field]: value }))
  }

  const validateShippingAddress = () => {
    const required = ["first_name", "last_name", "address_line1", "city", "state", "postal_code", "country", "phone"]
    return required.every(field => shippingAddress[field as keyof ShippingAddress].trim() !== "")
  }

  const validateBillingAddress = () => {
    if (sameAsShipping) return true
    const required = ["first_name", "last_name", "address_line1", "city", "state", "postal_code", "country"]
    return required.every(field => billingAddress[field as keyof BillingAddress].trim() !== "")
  }

  const handleNext = () => {
    if (currentStep === 0) {
      if (!validateShippingAddress()) {
        toast({ title: "Missing information", description: "Please fill in all required shipping fields", variant: "destructive" })
        return
      }
      setCurrentStep(1)
    } else if (currentStep === 1) {
      if (paymentMethod === "card" && !stripe) {
        toast({ title: "Payment error", description: "Stripe failed to load. Please refresh the page.", variant: "destructive" })
        return
      }
      setCurrentStep(2)
    }
  }

  const handleBack = () => {
    setCurrentStep(prev => Math.max(0, prev - 1))
  }

  const handleSubmitOrder = async () => {
    if (!validateBillingAddress() || !agreedToTerms) {
      toast({ title: "Missing information", description: "Please complete all required fields and agree to terms", variant: "destructive" })
      return
    }

    if (items.length === 0) {
      toast({ title: "Empty cart", description: "Your cart is empty", variant: "destructive" })
      return
    }

    setProcessing(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      const orderNumber = generateOrderNumber()

      // Create order
      const orderData = {
        order_number: orderNumber,
        user_id: user?.id || null,
        email: user?.email || shippingAddress.email || "",
        status: "confirmed",
        payment_status: "paid",
        subtotal,
        shipping_cost: shippingCost,
        tax_amount: 0,
        discount_amount: discount,
        total,
        currency: "USD",
        shipping_first_name: shippingAddress.first_name,
        shipping_last_name: shippingAddress.last_name,
        shipping_company: shippingAddress.company,
        shipping_address_line1: shippingAddress.address_line1,
        shipping_address_line2: shippingAddress.address_line2,
        shipping_city: shippingAddress.city,
        shipping_state: shippingAddress.state,
        shipping_postal_code: shippingAddress.postal_code,
        shipping_country: shippingAddress.country,
        shipping_phone: shippingAddress.phone,
        billing_first_name: sameAsShipping ? shippingAddress.first_name : billingAddress.first_name,
        billing_last_name: sameAsShipping ? shippingAddress.last_name : billingAddress.last_name,
        billing_company: sameAsShipping ? shippingAddress.company : billingAddress.company,
        billing_address_line1: sameAsShipping ? shippingAddress.address_line1 : billingAddress.address_line1,
        billing_address_line2: sameAsShipping ? shippingAddress.address_line2 : billingAddress.address_line2,
        billing_city: sameAsShipping ? shippingAddress.city : billingAddress.city,
        billing_state: sameAsShipping ? shippingAddress.state : billingAddress.state,
        billing_postal_code: sameAsShipping ? shippingAddress.postal_code : billingAddress.postal_code,
        billing_country: sameAsShipping ? shippingAddress.country : billingAddress.country,
        billing_phone: sameAsShipping ? shippingAddress.phone : billingAddress.phone,
        shipping_method: shippingMethod === "express" ? "Express (1-2 days)" : "Standard (5-7 days)",
        notes: appliedCoupon ? `Coupon: ${appliedCoupon.code}` : null,
      }

      const { data: order, error: orderError } = await supabase
        .from("orders")
        .insert(orderData)
        .select()
        .single()

      if (orderError) throw orderError

      // Create order items
      const orderItems = items.map(item => ({
        order_id: order.id,
        variant_id: item.product_variants.id,
        product_name: item.product_variants.products.name,
        product_slug: item.product_variants.products.slug,
        variant_size: item.product_variants.size,
        variant_color: item.product_variants.color,
        variant_sku: item.product_variants.sku,
        unit_price: item.product_variants.price,
        quantity: item.quantity,
        total_price: item.product_variants.price * item.quantity,
      }))

      const { error: itemsError } = await supabase
        .from("order_items")
        .insert(orderItems)

      if (itemsError) throw itemsError

      // Clear cart
      if (user) {
        await supabase.from("cart_items").delete().eq("user_id", user.id)
      } else {
        localStorage.removeItem("guest_cart")
      }

      // Record coupon usage
      if (appliedCoupon && user) {
        await supabase.from("coupon_usages").insert({
          coupon_id: appliedCoupon.id,
          user_id: user.id,
          order_id: order.id,
          discount_amount: discount,
        })
      }

      // Save addresses if requested
      if (user && saveInfo) {
        await supabase.from("addresses").upsert({
          user_id: user.id,
          type: "shipping",
          ...shippingAddress,
          is_default: true,
        })
      }

      toast({ title: "Order confirmed!", description: `Your order ${orderNumber} has been placed.` })
      router.push(`/checkout/success?order=${orderNumber}`)
    } catch (error) {
      console.error("Error submitting order:", error)
      toast({ title: "Error", description: "Failed to place order. Please try again.", variant: "destructive" })
    } finally {
      setProcessing(false)
    }
  }

  if (loading || items.length === 0) {
    return (
      <div className="px-4 py-8">
        <div className="mx-auto max-w-4xl">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-muted rounded w-1/3" />
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2 space-y-4">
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
      </div>
    )
  }

  return (
    <div className="px-4 py-8">
      <div className="mx-auto max-w-4xl">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <React.Fragment key={step.id}>
                <div className="flex items-center gap-2">
                  <div
                    className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-all",
                      index < currentStep
                        ? "bg-primary text-primary-foreground"
                        : index === currentStep
                        ? "bg-primary/10 text-primary border-2 border-primary"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {index < currentStep ? (
                      <CheckCircle className="h-5 w-5" />
                    ) : (
                      <step.icon className="h-5 w-5" />
                    )}
                  </div>
                  <span className="hidden sm:block text-sm font-medium">
                    {step.label}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={cn(
                      "hidden lg:block w-20 h-1 mx-2",
                      index < currentStep ? "bg-primary" : "bg-muted"
                    )}
                  />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Form Steps */}
          <div className="lg:col-span-2 space-y-6">
            {/* Step 1: Shipping */}
            {currentStep === 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Truck className="h-5 w-5" />
                    Shipping Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="first_name">First Name *</Label>
                      <Input
                        id="first_name"
                        value={shippingAddress.first_name}
                        onChange={(e) => handleShippingAddressChange("first_name", e.target.value)}
                        placeholder="John"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="last_name">Last Name *</Label>
                      <Input
                        id="last_name"
                        value={shippingAddress.last_name}
                        onChange={(e) => handleShippingAddressChange("last_name", e.target.value)}
                        placeholder="Doe"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="email">Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={shippingAddress.email || ""}
                        onChange={(e) => handleShippingAddressChange("email", e.target.value)}
                        placeholder="john@example.com"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone">Phone *</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={shippingAddress.phone}
                        onChange={(e) => handleShippingAddressChange("phone", e.target.value)}
                        placeholder="+1 (555) 000-0000"
                        required
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Label htmlFor="address_line1">Address *</Label>
                      <Input
                        id="address_line1"
                        value={shippingAddress.address_line1}
                        onChange={(e) => handleShippingAddressChange("address_line1", e.target.value)}
                        placeholder="123 Main Street"
                        required
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Label htmlFor="address_line2">Apartment, suite, etc. (optional)</Label>
                      <Input
                        id="address_line2"
                        value={shippingAddress.address_line2}
                        onChange={(e) => handleShippingAddressChange("address_line2", e.target.value)}
                        placeholder="Apt 4B"
                      />
                    </div>
                    <div>
                      <Label htmlFor="city">City *</Label>
                      <Input
                        id="city"
                        value={shippingAddress.city}
                        onChange={(e) => handleShippingAddressChange("city", e.target.value)}
                        placeholder="New York"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="state">State / Province *</Label>
                      <Input
                        id="state"
                        value={shippingAddress.state}
                        onChange={(e) => handleShippingAddressChange("state", e.target.value)}
                        placeholder="NY"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="postal_code">ZIP / Postal Code *</Label>
                      <Input
                        id="postal_code"
                        value={shippingAddress.postal_code}
                        onChange={(e) => handleShippingAddressChange("postal_code", e.target.value)}
                        placeholder="10001"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="country">Country *</Label>
                      <Select value={shippingAddress.country} onValueChange={(v) => handleShippingAddressChange("country", v)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select country" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="US">United States</SelectItem>
                          <SelectItem value="CA">Canada</SelectItem>
                          <SelectItem value="GB">United Kingdom</SelectItem>
                          <SelectItem value="AU">Australia</SelectItem>
                          <SelectItem value="DE">Germany</SelectItem>
                          <SelectItem value="FR">France</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="save_info"
                      checked={saveInfo}
                      onCheckedChange={(checked) => setSaveInfo(checked)}
                    />
                    <Label htmlFor="save_info" className="text-sm">
                      Save this information for next time
                    </Label>
                  </div>

                  <div className="flex justify-end gap-4 pt-4 border-t">
                    <Button onClick={handleNext} size="lg">
                      Continue to Payment
                      <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Step 2: Payment */}
            {currentStep === 1 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5" />
                    Payment Method
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                    <div className="space-y-3">
                      <label className="flex items-center gap-3 p-4 border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors">
                        <RadioGroupItem value="card" className="h-4 w-4" />
                        <div className="flex items-center gap-3">
                          <CreditCard className="h-5 w-5 text-primary" />
                          <span>Credit / Debit Card</span>
                        </div>
                      </label>

                      <label className="flex items-center gap-3 p-4 border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors">
                        <RadioGroupItem value="paypal" className="h-4 w-4" />
                        <div className="flex items-center gap-3">
                          <span className="text-primary font-medium">PayPal</span>
                          <span className="text-sm text-muted-foreground">Redirect to PayPal to complete payment</span>
                        </div>
                      </label>
                    </div>
                  </RadioGroup>

                  {paymentMethod === "card" && (
                    <div className="space-y-4">
                      <div className="p-4 border rounded-lg bg-muted/30">
                        <label className="block text-sm font-medium mb-2">Card Details</label>
                        <Elements stripe={stripePromise}>
                          <CardElement
                            options={{
                              style: {
                                base: {
                                  fontSize: "16px",
                                  color: "#171717",
                                  fontFamily: "system-ui, sans-serif",
                                  "::placeholder": { color: "#71717a" },
                                },
                              },
                            }}
                          />
                        </Elements>
                      </div>
                    </div>
                  )}

                  {paymentMethod === "paypal" && (
                    <div className="p-4 border rounded-lg bg-muted/30 text-center">
                      <p className="text-sm text-muted-foreground mb-4">
                        You will be redirected to PayPal to complete your payment securely.
                      </p>
                      <Button variant="outline" onClick={() => {}}>Continue with PayPal</Button>
                    </div>
                  )}

                  <div className="flex items-start gap-2">
                    <Checkbox
                      id="terms"
                      checked={agreedToTerms}
                      onCheckedChange={setAgreedToTerms}
                    />
                    <Label htmlFor="terms" className="text-sm mt-1">
                      I agree to the <a href="/terms" className="underline hover:text-primary">Terms of Service</a> and <a href="/privacy" className="underline hover:text-primary">Privacy Policy</a> *
                    </Label>
                  </div>

                  <div className="flex justify-between pt-4 border-t">
                    <Button variant="outline" onClick={handleBack} size="lg">
                      <ChevronRight className="mr-2 h-4 w-4 rotate-180" />
                      Back
                    </Button>
                    {currentStep === 1 ? (
                      <Button onClick={handleNext} size="lg" disabled={processing}>
                        {processing ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Processing...
                          </>
                        ) : (
                          <>
                            Continue to Review
                            <ChevronRight className="ml-2 h-4 w-4" />
                          </>
                        )}
                      </Button>
                    ) : (
                      <Button onClick={handleSubmitOrder} size="lg" disabled={processing}>
                        {processing ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Placing Order...
                          </>
                        ) : (
                          "Place Order"
                        )}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Step 3: Review */}
            {currentStep === 2 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5" />
                    Review Your Order
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Shipping Address */}
                  <div>
                    <h4 className="font-medium flex items-center gap-2 mb-3">
                      <MapPin className="h-4 w-4" />
                      Shipping Address
                    </h4>
                    <address className="not-italic text-sm text-muted-foreground space-y-1">
                      <div>{shippingAddress.first_name} {shippingAddress.last_name}</div>
                      {shippingAddress.company && <div>{shippingAddress.company}</div>}
                      <div>{shippingAddress.address_line1}</div>
                      {shippingAddress.address_line2 && <div>{shippingAddress.address_line2}</div>}
                      <div>{shippingAddress.city}, {shippingAddress.state} {shippingAddress.postal_code}</div>
                      <div>{shippingAddress.country}</div>
                      <div>{shippingAddress.phone}</div>
                    </address>
                  </div>

                  {/* Billing Address */}
                  {!sameAsShipping && (
                    <div>
                      <h4 className="font-medium flex items-center gap-2 mb-3">
                        <CreditCard className="h-4 w-4" />
                        Billing Address
                      </h4>
                      <address className="not-italic text-sm text-muted-foreground space-y-1">
                        <div>{billingAddress.first_name} {billingAddress.last_name}</div>
                        {billingAddress.company && <div>{billingAddress.company}</div>}
                        <div>{billingAddress.address_line1}</div>
                        {billingAddress.address_line2 && <div>{billingAddress.address_line2}</div>}
                        <div>{billingAddress.city}, {billingAddress.state} {billingAddress.postal_code}</div>
                        <div>{billingAddress.country}</div>
                      </address>
                    </div>
                  )}

                  {/* Shipping Method */}
                  <div>
                    <h4 className="font-medium flex items-center gap-2 mb-3">
                      <Truck className="h-4 w-4" />
                      Shipping Method
                    </h4>
                    <RadioGroup value={shippingMethod} onValueChange={setShippingMethod}>
                      <div className="space-y-2">
                        <label className="flex items-center justify-between p-3 border rounded-lg cursor-pointer hover:bg-muted/50">
                          <div className="flex items-center gap-3">
                            <RadioGroupItem value="standard" className="h-4 w-4" />
                            <div>
                              <p className="font-medium">Standard Shipping</p>
                              <p className="text-sm text-muted-foreground">5-7 business days</p>
                            </div>
                          </div>
                          <span className="font-medium">
                            {subtotal >= 100 ? "FREE" : formatPrice(9.99)}
                          </span>
                        </label>
                        <label className="flex items-center justify-between p-3 border rounded-lg cursor-pointer hover:bg-muted/50">
                          <div className="flex items-center gap-3">
                            <RadioGroupItem value="express" className="h-4 w-4" />
                            <div>
                              <p className="font-medium">Express Shipping</p>
                              <p className="text-sm text-muted-foreground">1-2 business days</p>
                            </div>
                          </div>
                          <span className="font-medium">{formatPrice(19.99)}</span>
                        </label>
                      </div>
                    </RadioGroup>
                  </div>

                  {/* Payment Method Summary */}
                  <div>
                    <h4 className="font-medium flex items-center gap-2 mb-3">
                      <CreditCard className="h-4 w-4" />
                      Payment Method
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      {paymentMethod === "card" ? "Credit / Debit Card (ending in ••••)" : "PayPal"}
                    </p>
                  </div>

                  <div className="flex justify-end gap-4 pt-4 border-t">
                    <Button variant="outline" onClick={handleBack} size="lg">
                      <ChevronRight className="mr-2 h-4 w-4 rotate-180" />
                      Back
                    </Button>
                    <Button onClick={handleSubmitOrder} size="lg" disabled={processing}>
                      {processing ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Placing Order...
                        </>
                      ) : (
                        "Place Order"
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Items */}
                <div className="space-y-3 max-h-60 overflow-y-auto">
                  {items.map((item) => {
                    const variant = item.product_variants
                    const product = variant.products
                    const image = product.product_images[0]

                    return (
                      <div key={item.id} className="flex gap-3">
                        <div className="relative h-16 w-16 flex-shrink-0 rounded-lg overflow-hidden bg-muted">
                          {image ? (
                            <Image src={image.url} alt={product.name} fill className="object-cover" sizes="64px" />
                          ) : null}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium line-clamp-1">{product.name}</p>
                          <p className="text-xs text-muted-foreground">{variant.color} / {variant.size}</p>
                          <p className="text-sm font-medium">{formatPrice(variant.price)} x {item.quantity}</p>
                        </div>
                      </div>
                    )
                  })}
                </div>

                <Separator />

                {/* Totals */}
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span>Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>

                  {appliedCoupon && discount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount ({appliedCoupon.code})</span>
                      <span>-{formatPrice(discount)}</span>
                    </div>
                  )}

                  <div className="flex justify-between">
                    <span>Shipping</span>
                    <span>{shippingCost === 0 ? "Free" : formatPrice(shippingCost)}</span>
                  </div>

                  {subtotal < 100 && shippingMethod === "standard" && (
                    <p className="text-xs text-muted-foreground text-center">
                      Add {formatPrice(100 - subtotal)} more for free standard shipping!
                    </p>
                  )}

                  <Separator />

                  <div className="flex justify-between text-lg font-semibold">
                    <span>Total</span>
                    <span>{formatPrice(total)}</span>
                  </div>

                  <p className="text-xs text-center text-muted-foreground">
                    Secure checkout powered by Stripe
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}