
import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { headers } from 'next/headers';
import { handleStripeCheckoutCompleted } from '@/lib/stripe-actions';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20',
});

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

export async function POST(request: Request) {
  const body = await request.text();
  const signature = headers().get('stripe-signature') as string;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err: any) {
    console.error(`Webhook signature verification failed: ${err.message}`);
    return new Response(`Webhook Error: ${err.message}`, { status: 400 });
  }

  // Handle the specific event type
  switch (event.type) {
    case 'checkout.session.completed':
      const session = event.data.object as Stripe.Checkout.Session;
      console.log(`[WEBHOOK] Received checkout.session.completed for session: ${session.id}`);
      try {
        // Fulfill the purchase by calling our server action
        await handleStripeCheckoutCompleted(session);
      } catch (error) {
        console.error('[WEBHOOK] Error handling checkout session:', error);
        // We return a 500 so Stripe knows to retry the webhook
        return NextResponse.json({ error: 'Webhook handler failed.' }, { status: 500 });
      }
      break;
    
    // You can add other event types to handle here
    // case 'checkout.session.async_payment_failed':
    //   const failedSession = event.data.object as Stripe.Checkout.Session;
    //   // Handle failed payment...
    //   break;

    default:
      console.log(`[WEBHOOK] Unhandled event type ${event.type}`);
  }

  // Return a 200 response to acknowledge receipt of the event
  return NextResponse.json({ received: true });
}
