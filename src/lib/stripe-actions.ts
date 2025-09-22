
'use server';

import { adminDb } from '@/ai/firebase-admin';
import { logRevenueEvent } from './revenue-actions';

const USER_PROFILES_COLLECTION = 'mechasoulv1p_db_user_profiles';

// This maps your Stripe Price IDs to the amount of VSD Lite they represent.
// You must create these products and prices in your Stripe Dashboard.
const VSD_LITE_PACKS: { [key: string]: number } = {
  // Example Price IDs (replace with your actual Stripe Price IDs)
  [process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_100 || 'price_sandbox_100_vsd']: 100,
  [process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_550 || 'price_sandbox_550_vsd']: 550,
  [process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_1200 || 'price_sandbox_1200_vsd']: 1200,
};

/**
 * Handles the 'checkout.session.completed' event from Stripe.
 * This function is designed to be called by your webhook handler.
 * It securely credits a user's account with VSD Lite after a successful purchase.
 *
 * @param session - The Stripe Checkout Session object from the webhook event.
 */
export async function handleStripeCheckoutCompleted(session: { client_reference_id: string | null, metadata: { [key: string]: string }, amount_total: number, currency: string, id: string }) {
  if (!adminDb) {
    throw new Error('Firestore admin is not initialized.');
  }

  const userId = session.client_reference_id;
  const priceId = session.metadata?.priceId;

  if (!userId) {
    console.error('[STRIPE_HANDLER] Error: Missing client_reference_id (userId) in checkout session.');
    throw new Error('User ID not found in session.');
  }

  if (!priceId || !VSD_LITE_PACKS[priceId]) {
    console.error(`[STRIPE_HANDLER] Error: Invalid or missing priceId ('${priceId}') in session metadata.`);
    throw new Error('Purchased item not found or invalid.');
  }

  const vsdAmount = VSD_LITE_PACKS[priceId];
  const userProfileRef = adminDb.collection(USER_PROFILES_COLLECTION).doc(userId);

  try {
    // Use a transaction to ensure atomicity
    await adminDb.runTransaction(async (transaction) => {
      const userDoc = await transaction.get(userProfileRef);
      if (!userDoc.exists) {
        throw new Error(`User profile not found for UID: ${userId}`);
      }

      transaction.update(userProfileRef, {
        vsdLiteBalance: adminDb.FieldValue.increment(vsdAmount),
        updatedAt: adminDb.FieldValue.serverTimestamp(),
      });
    });

    console.log(`[STRIPE_HANDLER] Successfully credited ${vsdAmount} VSD Lite to user ${userId}.`);

    // Log the revenue event for the admin dashboard
    await logRevenueEvent({
      userId: userId,
      eventType: 'vsd_purchase',
      amount: vsdAmount, // Log the VSD amount, not the real currency amount
      details: `Stripe Checkout Session: ${session.id}, Price ID: ${priceId}`,
    });

    return { success: true };

  } catch (error) {
    console.error(`[STRIPE_HANDLER] Failed to credit VSD Lite for user ${userId}. Error:`, error);
    // Optionally, you could send an alert here (e.g., to Slack or an error monitoring service)
    // so you can manually investigate and credit the user if something went wrong.
    throw error; // Re-throw to indicate failure to the webhook handler
  }
}
