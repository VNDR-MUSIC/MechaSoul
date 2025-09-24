
'use server';

import { adminDb } from '@/ai/firebase-admin';
import type { P2PTrade, Mecha, UserProfileData } from './types';
import { FieldValue } from 'firebase-admin/firestore';
import { logRevenueEvent } from './revenue-actions';

const P2P_TRADES_COLLECTION = 'mechasoulv1p_db_p2p_trades';
const MECHA_COLLECTION = 'mechasoulv1p_db_mechas';
const USER_PROFILES_COLLECTION = 'mechasoulv1p_db_user_profiles';
const PLATFORM_FEE_PERCENTAGE = 0.05; // 5%

export async function createP2PTradeOffer(
  initiatorId: string,
  mechaId: string,
  offerAmount: number
): Promise<{ success: boolean; error?: string }> {
  if (!adminDb) throw new Error('Firestore admin not initialized.');

  const mechaRef = adminDb.collection(MECHA_COLLECTION).doc(mechaId);
  const initiatorProfileRef = adminDb.collection(USER_PROFILES_COLLECTION).doc(initiatorId);

  try {
    const mechaDoc = await mechaRef.get();
    if (!mechaDoc.exists) {
      return { success: false, error: 'The Mecha you are trying to trade for does not exist.' };
    }
    const mechaData = mechaDoc.data() as Mecha;

    if (mechaData.userId === initiatorId) {
      return { success: false, error: 'You cannot make an offer on your own Mecha.' };
    }
    if (mechaData.isListed) {
        return { success: false, error: 'This Mecha is listed on the public marketplace and cannot be traded directly. Please use the marketplace to purchase it.' };
    }

    const initiatorDoc = await initiatorProfileRef.get();
    if (!initiatorDoc.exists || (initiatorDoc.data() as UserProfileData).vsdLiteBalance < offerAmount) {
      return { success: false, error: 'Insufficient VSD Lite balance to make this offer.' };
    }

    const newTrade: Omit<P2PTrade, 'id' | 'createdAt'> = {
      mechaId: mechaId,
      mechaName: mechaData.name,
      mechaImageUrl: mechaData.imageUrl,
      initiatorId: initiatorId,
      sellerId: mechaData.userId!,
      offerAmount: offerAmount,
      status: 'pending',
    };

    await adminDb.collection(P2P_TRADES_COLLECTION).add({
        ...newTrade,
        createdAt: FieldValue.serverTimestamp(),
    });

    return { success: true };

  } catch (error) {
    console.error("Error creating P2P Trade Offer:", error);
    return { success: false, error: (error as Error).message };
  }
}

export async function getTradesForUser(userId: string): Promise<P2PTrade[]> {
    if (!adminDb) throw new Error('Firestore admin not initialized.');

    const initiatedTradesQuery = adminDb.collection(P2P_TRADES_COLLECTION).where('initiatorId', '==', userId);
    const receivedTradesQuery = adminDb.collection(P2P_TRADES_COLLECTION).where('sellerId', '==', userId);
    
    const [initiatedSnapshot, receivedSnapshot] = await Promise.all([
        initiatedTradesQuery.get(),
        receivedTradesQuery.get()
    ]);
    
    const tradesMap = new Map<string, P2PTrade>();
    
    initiatedSnapshot.forEach(doc => {
        tradesMap.set(doc.id, { id: doc.id, ...doc.data() } as P2PTrade);
    });

    receivedSnapshot.forEach(doc => {
        tradesMap.set(doc.id, { id: doc.id, ...doc.data() } as P2PTrade);
    });
    
    const trades = Array.from(tradesMap.values());
    
    // Sort by creation date, newest first
    trades.sort((a, b) => {
        const dateA = (a.createdAt as unknown as FirebaseFirestore.Timestamp)?.toDate() || new Date(0);
        const dateB = (b.createdAt as unknown as FirebaseFirestore.Timestamp)?.toDate() || new Date(0);
        return dateB.getTime() - dateA.getTime();
    });

    return trades;
}


export async function acceptP2PTrade(tradeId: string, sellerId: string): Promise<{ success: boolean, error?: string }> {
    if (!adminDb) throw new Error("Firestore not initialized");

    const tradeRef = adminDb.collection(P2P_TRADES_COLLECTION).doc(tradeId);

    try {
        await adminDb.runTransaction(async (transaction) => {
            const tradeDoc = await transaction.get(tradeRef);
            if (!tradeDoc.exists) throw new Error("Trade offer no longer exists.");

            const tradeData = tradeDoc.data() as P2PTrade;
            if (tradeData.sellerId !== sellerId) throw new Error("You are not authorized to accept this trade.");
            if (tradeData.status !== 'pending') throw new Error(`This trade is already ${tradeData.status}.`);

            const mechaRef = adminDb.collection(MECHA_COLLECTION).doc(tradeData.mechaId);
            const initiatorProfileRef = adminDb.collection(USER_PROFILES_COLLECTION).doc(tradeData.initiatorId);
            const sellerProfileRef = adminDb.collection(USER_PROFILES_COLLECTION).doc(tradeData.sellerId);

            const [mechaDoc, initiatorDoc, sellerDoc] = await Promise.all([
                transaction.get(mechaRef),
                transaction.get(initiatorProfileRef),
                transaction.get(sellerProfileRef)
            ]);

            if (!mechaDoc.exists || mechaDoc.data()?.userId !== sellerId) throw new Error("Mecha is no longer available or ownership has changed.");
            if (!initiatorDoc.exists || (initiatorDoc.data()?.vsdLiteBalance || 0) < tradeData.offerAmount) throw new Error("Buyer has insufficient funds.");
            if (!sellerDoc.exists) throw new Error("Seller profile not found.");
            
            // Calculate fees and net amounts
            const platformFee = Math.floor(tradeData.offerAmount * PLATFORM_FEE_PERCENTAGE);
            const sellerProceeds = tradeData.offerAmount - platformFee;

            // Perform the exchange
            transaction.update(initiatorProfileRef, { vsdLiteBalance: FieldValue.increment(-tradeData.offerAmount) });
            transaction.update(sellerProfileRef, { vsdLiteBalance: FieldValue.increment(sellerProceeds) });
            transaction.update(mechaRef, { userId: tradeData.initiatorId, isListed: false });
            transaction.update(tradeRef, { status: 'completed' });
        });

        // Log revenue events AFTER the transaction succeeds
        const tradeData = (await tradeRef.get()).data() as P2PTrade;
        const platformFee = Math.floor(tradeData.offerAmount * PLATFORM_FEE_PERCENTAGE);
        const sellerProceeds = tradeData.offerAmount - platformFee;

        // Log platform fee (as a positive value for tracking)
        await logRevenueEvent({
            userId: 'platform', // Or a dedicated platform UID
            eventType: 'trade_fee',
            amount: platformFee,
            details: `5% fee from P2P trade of Mecha '${tradeData.mechaName}' (ID: ${tradeData.mechaId})`,
        });

        // Log buyer's expense
        await logRevenueEvent({
            userId: tradeData.initiatorId,
            eventType: 'p2p_trade_purchase',
            amount: tradeData.offerAmount,
            details: `Purchased Mecha '${tradeData.mechaName}' from seller ${tradeData.sellerId.substring(0,6)}`,
        });

        // Log seller's income
        await logRevenueEvent({
            userId: tradeData.sellerId,
            eventType: 'p2p_trade_sale',
            amount: sellerProceeds,
            details: `Sold Mecha '${tradeData.mechaName}' to buyer ${tradeData.initiatorId.substring(0,6)}`,
        });

        return { success: true };
    } catch (error) {
        console.error("Error accepting P2P trade:", error);
        return { success: false, error: (error as Error).message };
    }
}

export async function rejectP2PTrade(tradeId: string, sellerId: string): Promise<{ success: boolean, error?: string }> {
    if (!adminDb) throw new Error("Firestore not initialized");

    const tradeRef = adminDb.collection(P2P_TRADES_COLLECTION).doc(tradeId);
    
    try {
        const tradeDoc = await tradeRef.get();
        if (!tradeDoc.exists) throw new Error("Trade offer no longer exists.");
        const tradeData = tradeDoc.data() as P2PTrade;

        if (tradeData.sellerId !== sellerId) throw new Error("You are not authorized to reject this trade.");
        if (tradeData.status !== 'pending') throw new Error(`This trade is already ${tradeData.status}.`);
        
        await tradeRef.update({ status: 'rejected' });
        
        return { success: true };
    } catch(error) {
        return { success: false, error: (error as Error).message };
    }
}

export async function cancelP2PTrade(tradeId: string, initiatorId: string): Promise<{ success: boolean, error?: string }> {
    if (!adminDb) throw new Error("Firestore not initialized");

    const tradeRef = adminDb.collection(P2P_TRADES_COLLECTION).doc(tradeId);
    
    try {
        const tradeDoc = await tradeRef.get();
        if (!tradeDoc.exists) throw new Error("Trade offer no longer exists.");
        const tradeData = tradeDoc.data() as P2PTrade;

        if (tradeData.initiatorId !== initiatorId) throw new Error("You are not authorized to cancel this trade offer.");
        if (tradeData.status !== 'pending') throw new Error(`This trade is already ${tradeData.status}.`);

        await tradeRef.update({ status: 'cancelled' });

        return { success: true };
    } catch(error) {
        return { success: false, error: (error as Error).message };
    }
}
