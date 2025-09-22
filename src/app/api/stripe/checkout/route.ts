
import { NextResponse } from 'next/server';
import Stripe from 'stripe';

// Ensure the Stripe secret key is set in your environment variables
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20',
});

// Define the valid price IDs from your environment
const allowedPriceIds = new Set([
  process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_100,
  process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_550,
  process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_1200,
]);

export async function POST(request: Request) {
  if (request.method !== 'POST') {
    return NextResponse.json({ error: 'Method Not Allowed' }, { status: 405 });
  }

  try {
    const { priceId, userId, userEmail } = await request.json();

    // Basic validation
    if (!priceId || !userId || !userEmail) {
      return NextResponse.json({ error: 'Missing required parameters: priceId, userId, and userEmail are required.' }, { status: 400 });
    }

    if (!allowedPriceIds.has(priceId)) {
        return NextResponse.json({ error: 'Invalid price ID selected.' }, { status: 400 });
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:9002';

    // Create a Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${appUrl}/my-mechas?session_id={CHECKOUT_SESSION_ID}`, // Redirect back to a relevant page
      cancel_url: `${appUrl}/`, // Redirect back to the home page if they cancel
      customer_email: userEmail,
      // Pass the user ID to the session so we know who to credit on webhook success
      client_reference_id: userId,
      // Pass the priceId in metadata to verify the product in the webhook
      metadata: {
        priceId: priceId,
      }
    });

    if (session.url) {
        return NextResponse.json({ url: session.url }, { status: 200 });
    } else {
        return NextResponse.json({ error: 'Could not create Stripe checkout session.' }, { status: 500 });
    }

  } catch (err: any) {
    console.error('Error creating Stripe checkout session:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
