import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { supabase } from '@/lib/supabase'
import { headers } from 'next/headers'
import Stripe from 'stripe'

export const config = {
  api: {
    bodyParser: false,
  },
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const sig = (await headers()).get('stripe-signature')

    if (!sig) {
      return NextResponse.json({ error: 'No signature' }, { status: 400 })
    }

    let event: Stripe.Event

    try {
      event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
    } catch (err: any) {
      console.error('Webhook signature verification failed:', err.message)
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
    }

    // Handle the event
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session)
        break
      case 'invoice.payment_succeeded':
        await handleInvoicePaymentSucceeded(event.data.object as Stripe.Invoice)
        break
      case 'invoice.payment_failed':
        await handleInvoicePaymentFailed(event.data.object as Stripe.Invoice)
        break
      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object as Stripe.Subscription)
        break
      default:
        console.log(`Unhandled event type ${event.type}`)
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 })
  }
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  const userId = session.metadata?.userId
  const subscriptionId = session.subscription as string

  if (!userId || !subscriptionId) return

  const subscription = await stripe.subscriptions.retrieve(subscriptionId) as Stripe.Subscription

  await supabase.from('subscriptions').insert({
    user_id: userId,
    stripe_subscription_id: subscriptionId,
    plan: subscription.items.data[0].price.id === process.env.STRIPE_YEARLY_PRICE_ID ? 'yearly' : 'monthly',
    status: subscription.status === 'active' ? 'active' : subscription.status,
    start_date: new Date((subscription as any).current_period_start * 1000).toISOString(),
    end_date: (subscription as any).current_period_end ? new Date((subscription as any).current_period_end * 1000).toISOString() : null,
  })

  // Update profile subscription status
  await supabase.from('profiles').update({ subscription_status: 'active' }).eq('id', userId)
}

async function handleInvoicePaymentSucceeded(invoice: Stripe.Invoice) {
  // Handle successful payment
  const subscriptionId = (invoice as any).subscription as string
  await supabase.from('subscriptions').update({ status: 'active' }).eq('stripe_subscription_id', subscriptionId)
}

async function handleInvoicePaymentFailed(invoice: Stripe.Invoice) {
  // Handle failed payment
  const subscriptionId = (invoice as any).subscription as string
  await supabase.from('subscriptions').update({ status: 'past_due' }).eq('stripe_subscription_id', subscriptionId)
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  await supabase.from('subscriptions').update({ status: 'canceled' }).eq('stripe_subscription_id', subscription.id)
  // Update profile
  const { data } = await supabase.from('subscriptions').select('user_id').eq('stripe_subscription_id', subscription.id).single()
  if (data) {
    await supabase.from('profiles').update({ subscription_status: 'inactive' }).eq('id', data.user_id)
  }
}