import { NextRequest, NextResponse } from "next/server"
import { headers } from "next/headers"
import Stripe from "stripe"
import { createClient } from "@/lib/supabase/server"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-12-18.acacia",
})

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const headersList = await headers()
    const signature = headersList.get("stripe-signature")!

    let event: Stripe.Event

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
    } catch (err: any) {
      console.error("Webhook signature verification failed:", err.message)
      return NextResponse.json({ error: "Webhook signature verification failed" }, { status: 400 })
    }

    const supabase = await createClient()

    switch (event.type) {
      case "payment_intent.succeeded": {
        const paymentIntent = event.data.object as Stripe.PaymentIntent
        const orderId = paymentIntent.metadata.order_id

        if (orderId) {
          await supabase
            .from("orders")
            .update({
              payment_status: "paid",
              status: "confirmed",
              payment_intent_id: paymentIntent.id,
            })
            .eq("id", orderId)
        }
        break
      }

      case "payment_intent.payment_failed": {
        const paymentIntent = event.data.object as Stripe.PaymentIntent
        const orderId = paymentIntent.metadata.order_id

        if (orderId) {
          await supabase
            .from("orders")
            .update({
              payment_status: "failed",
              status: "cancelled",
            })
            .eq("id", orderId)
        }
        break
      }

      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session
        const orderId = session.metadata?.order_id

        if (orderId && session.payment_status === "paid") {
          await supabase
            .from("orders")
            .update({
              payment_status: "paid",
              status: "confirmed",
              payment_intent_id: session.payment_intent as string,
            })
            .eq("id", orderId)
        }
        break
      }

      case "charge.refunded": {
        const charge = event.data.object as Stripe.Charge
        const paymentIntentId = charge.payment_intent as string

        const { data: order } = await supabase
          .from("orders")
          .select("id")
          .eq("payment_intent_id", paymentIntentId)
          .single()

        if (order) {
          await supabase
            .from("orders")
            .update({
              payment_status: "refunded",
              status: "refunded",
            })
            .eq("id", order.id)
        }
        break
      }

      default:
        console.log(`Unhandled event type: ${event.type}`)
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error("Webhook error:", error)
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 })
  }
}