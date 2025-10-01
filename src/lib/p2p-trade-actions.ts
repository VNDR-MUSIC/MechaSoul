
'use server';

import '@/ai/firebase-admin'; // Ensure Firebase Admin is initialized
import { adminDb } from '@/ai/firebase-admin';
import type { P2PTrade, Mecha, Pilot, UserProfileData, P2PAsset } from './types';
import { FieldValue } from 'firebase-admin/firestore';
import { logRevenueEvent } from './revenue-actions';
import { createNotification } from './notification-actions';
import { toDate } from './utils';

const P2P_TRADES_COLLECTION = 'mechasoulv1p_db_p2p_trades';
const MECHA_COLLECTION = 'mechasoulv1p_db_mechas';
const USER_PROFILES_COLLECTION = 'mechasoulv1p_db_user_profiles';
const PLATFORM_FEE_PERCENTAGE = 0.07; // 7%

export async function createP2PTradeOffer(
  initiatorId: string,
  receiverId: string,
  offeredVsd: number,
  offeredMechaIds: string[] = [],
  requestedVsd: number = 0,
  requestedMechaIds: string[] = [],
  note?: string
): Promise<{ success: boolean; error?: string }> {
  if (!adminDb) throw new Error('Firestore admin not initialized.');

  try {
    if (initiatorId === receiverId) {
      return { success: false, error: 'You cannot trade with yourself.' };
    }
    if (offeredVsd < 0 || requestedVsd < 0) {
      return { success: false, error: 'VSD amounts cannot be negative.' };
    }
    if (offeredVsd === 0 && requestedVsd === 0 && offeredMechaIds.length === 0 && requestedMechaIds.length === 0) {
        return { success: false, error: 'Cannot create an empty trade offer.' };
    }

    const initiatorProfileRef = adminDb.collection(USER_PROFILES_COLLECTION).doc(initiatorId);
    const receiverProfileRef = adminDb.collection(USER_PROFILES_COLLECTION).doc(receiverId);

    const [initiatorDoc, receiverDoc] = await Promise.all([
        initiatorProfileRef.get(),
        receiverProfileRef.get()
    ]);
    
    if (!initiatorDoc.exists) return { success: false, error: 'Your user profile could not be found.' };
    if (!receiverDoc.exists) return { success: false, error: 'The other player\'s profile could not be found.' };
    
    const initiatorData = initiatorDoc.data() as UserProfileData;
    if ((initiatorData.vsdLiteBalance || 0) < offeredVsd) {
        return { success: false, error: 'You do not have enough VSD Lite to make this offer.' };
    }

    const fetchMechaDetails = async (mechaIds: string[], expectedOwnerId: string): Promise<P2PAsset[]> => {
        if (mechaIds.length === 0) return [];
        const mechaRefs = mechaIds.map(id => adminDb.collection(MECHA_COLLECTION).doc(id));
        const mechaDocs = await adminDb.getAll(...mechaRefs);
        return mechaDocs.map(doc => {
            if (!doc.exists) throw new Error(`Mecha with ID ${doc.id} not found.`);
            const mecha = doc.data() as Mecha;
            if (mecha.userId !== expectedOwnerId) throw new Error(`Mecha ${mecha.name} is not owned by the correct player.`);
            if (mecha.isListed) throw new Error(`Mecha ${mecha.name} is listed on the marketplace and cannot be traded directly.`);
            return { id: doc.id, name: mecha.name, imageUrl: mecha.imageUrl, rarity: mecha.rarity, coreClass: mecha.coreClass, marketValue: mecha.marketValue };
        });
    };

    const offeredMechas = await fetchMechaDetails(offeredMechaIds, initiatorId);
    const requestedMechas = await fetchMechaDetails(requestedMechaIds, receiverId);

    const newTrade: Omit<P2PTrade, 'id' | 'createdAt'> = {
      initiatorId,
      receiverId,
      offeredVsd,
      offeredMechas,
      requestedVsd,
      requestedMechas,
      status: 'pending',
      note: note || undefined,
    };

    await adminDb.collection(P2P_TRADES_COLLECTION).add({
        ...newTrade,
        createdAt: FieldValue.serverTimestamp(),
    });

    // Send notification to the receiver
    await createNotification({
        userId: receiverId,
        title: "New Trade Offer!",
        message: `You have received a new trade offer from ${initiatorData.displayName}.`,
        link: '/trades?tab=incoming'
    });

    return { success: true };

  } catch (error) {
    console.error("Error creating P2P Trade Offer:", error);
    return { success: false, error: (error as Error).message };
  }
}

export async function sendVsd(
    senderId: string,
    receiverId: string,
    amount: number
): Promise<{ success: boolean; error?: string }> {
    if (!adminDb) throw new Error('Firestore admin not initialized.');
    if (amount <= 0) return { success: false, error: 'Amount must be positive.' };

    const senderRef = adminDb.collection(USER_PROFILES_COLLECTION).doc(senderId);
    const receiverRef = adminDb.collection(USER_PROFILES_COLLECTION).doc(receiverId);

    try {
        let senderDisplayName = 'A player';

        await adminDb.runTransaction(async (transaction) => {
            const [senderDoc, receiverDoc] = await Promise.all([
                transaction.get(senderRef),
                transaction.get(receiverRef)
            ]);

            if (!senderDoc.exists) throw new Error('Sender profile not found.');
            if (!receiverDoc.exists) throw new Error('Receiver profile not found.');

            const senderData = senderDoc.data() as UserProfileData;
            senderDisplayName = senderData.displayName || senderDisplayName;

            if ((senderData.vsdLiteBalance || 0) < amount) {
                throw new Error('Insufficient funds.');
            }

            // Perform the transfer
            transaction.update(senderRef, { vsdLiteBalance: FieldValue.increment(-amount) });
            transaction.update(receiverRef, { vsdLiteBalance: FieldValue.increment(amount) });

            // Create a completed trade record for history
            const tradeRecord: Omit<P2PTrade, 'id'> = {
                initiatorId: senderId,
                receiverId: receiverId,
                offeredVsd: amount,
                offeredMechas: [],
                requestedVsd: 0,
                requestedMechas: [],
                status: 'completed',
                note: `Direct VSD Transfer`,
                createdAt: FieldValue.serverTimestamp(),
            };
            transaction.set(adminDb.collection(P2P_TRADES_COLLECTION).doc(), tradeRecord);
        });

        // Create a notification for the receiver outside the transaction
        await createNotification({
            userId: receiverId,
            title: "VSD Received!",
            message: `You have received ${amount.toLocaleString()} VSD Lite from ${senderDisplayName}.`,
            link: '/trades?tab=history',
        });

        return { success: true };

    } catch (error) {
        console.error("Error sending VSD:", error);
        return { success: false, error: (error as Error).message };
    }
}


export async function getTradesForUser(userId: string): Promise<P2PTrade[]> {
    if (!adminDb) throw new Error('Firestore admin not initialized.');

    const initiatedTradesQuery = adminDb.collection(P2P_TRADES_COLLECTION).where('initiatorId', '==', userId);
    const receivedTradesQuery = adminDb.collection(P2P_TRADES_COLLECTION).where('receiverId', '==', userId);
    
    const [initiatedSnapshot, receivedSnapshot] = await Promise.all([
        initiatedTradesQuery.get(),
        receivedTradesQuery.get()
    ]);
    
    const tradesMap = new Map<string, P2PTrade>();
    
    const processSnapshot = (snapshot: FirebaseFirestore.QuerySnapshot) => {
        snapshot.forEach(doc => {
            const data = doc.data();
            tradesMap.set(doc.id, {
                 id: doc.id,
                 ...data,
                 createdAt: toDate(data.createdAt),
                 // Ensure nested arrays exist
                 offeredMechas: data.offeredMechas || [],
                 requestedMechas: data.requestedMechas || [],
            } as P2PTrade);
        });
    };

    processSnapshot(initiatedSnapshot);
    processSnapshot(receivedSnapshot);
    
    const trades = Array.from(tradesMap.values());
    
    trades.sort((a, b) => {
        const dateA = new Date(a.createdAt as string).getTime() || 0;
        const dateB = new Date(b.createdAt as string).getTime() || 0;
        return dateB - dateA;
    });

    return trades;
}


export async function acceptP2PTrade(tradeId: string, acceptingUserId: string): Promise<{ success: boolean, error?: string }> {
    if (!adminDb) throw new Error("Firestore not initialized");

    const tradeRef = adminDb.collection(P2P_TRADES_COLLECTION).doc(tradeId);

    try {
        await adminDb.runTransaction(async (transaction) => {
            const tradeDoc = await transaction.get(tradeRef);
            if (!tradeDoc.exists) throw new Error("Trade offer no longer exists.");

            const tradeData = tradeDoc.data() as P2PTrade;
            if (tradeData.receiverId !== acceptingUserId) throw new Error("You are not authorized to accept this trade.");
            if (tradeData.status !== 'pending') throw new Error(`This trade is already ${tradeData.status}.`);

            const initiatorProfileRef = adminDb.collection(USER_PROFILES_COLLECTION).doc(tradeData.initiatorId);
            const receiverProfileRef = adminDb.collection(USER_PROFILES_COLLECTION).doc(tradeData.receiverId);

            const [initiatorDoc, receiverDoc] = await Promise.all([
                transaction.get(initiatorProfileRef),
                transaction.get(receiverProfileRef)
            ]);

            const initiatorData = initiatorDoc.data() as UserProfileData;
            const receiverData = receiverDoc.data() as UserProfileData;

            if (!initiatorDoc.exists || !receiverDoc.exists) throw new Error("One or both user profiles could not be found.");
            
            // Verify balances
            if ((initiatorData.vsdLiteBalance || 0) < (tradeData.offeredVsd || 0)) throw new Error("Initiator has insufficient funds.");
            
            const offeredMechaValue = tradeData.offeredMechas.reduce((sum, m) => sum + m.marketValue, 0);
            const requestedMechaValue = tradeData.requestedMechas.reduce((sum, m) => sum + m.marketValue, 0);
            const totalTransactionValue = (tradeData.offeredVsd || 0) + (tradeData.requestedVsd || 0) + offeredMechaValue + requestedMechaValue;
            const platformFee = totalTransactionValue * PLATFORM_FEE_PERCENTAGE;

            if ((receiverData.vsdLiteBalance || 0) < (tradeData.requestedVsd || 0) + platformFee) {
                throw new Error(`You have insufficient funds to cover your offered VSD and the platform fee of ${platformFee.toFixed(2)} VSD.`);
            }
            
            // Verify Mecha ownership
            const verifyOwnership = async (mechaSummaries: P2PTrade['offeredMechas'], expectedOwnerId: string) => {
                for (const mecha of mechaSummaries) {
                    const mechaRef = adminDb.collection(MECHA_COLLECTION).doc(mecha.id);
                    const mechaDoc = await transaction.get(mechaRef);
                    if (!mechaDoc.exists || mechaDoc.data()?.userId !== expectedOwnerId) {
                        throw new Error(`Mecha '${mecha.name}' is no longer owned by the correct user.`);
                    }
                     if (mechaDoc.data()?.isListed) {
                        throw new Error(`Mecha '${mecha.name}' is listed on the marketplace and cannot be traded directly.`);
                    }
                }
            };
            await verifyOwnership(tradeData.offeredMechas, tradeData.initiatorId);
            await verifyOwnership(tradeData.requestedMechas, tradeData.receiverId);


            // --- Perform the exchange ---

            // VSD transfers
            transaction.update(initiatorProfileRef, { vsdLiteBalance: FieldValue.increment((tradeData.requestedVsd || 0) - (tradeData.offeredVsd || 0)) });
            transaction.update(receiverProfileRef, { vsdLiteBalance: FieldValue.increment((tradeData.offeredVsd || 0) - (tradeData.requestedVsd || 0) - platformFee) });

            // Mecha transfers
            for (const mecha of tradeData.offeredMechas) {
                transaction.update(adminDb.collection(MECHA_COLLECTION).doc(mecha.id), { userId: tradeData.receiverId });
            }
            for (const mecha of tradeData.requestedMechas) {
                transaction.update(adminDb.collection(MECHA_COLLECTION).doc(mecha.id), { userId: tradeData.initiatorId });
            }
            
            // Finalize trade
            transaction.update(tradeRef, { status: 'completed' });
            
            // Log revenue event inside the transaction
            if (platformFee > 0) {
                const revenueEventRef = adminDb.collection('mechasoulv1p_db_revenue_events').doc();
                transaction.set(revenueEventRef, {
                    userId: acceptingUserId, // Fee is paid by the acceptor
                    eventType: 'trade_fee',
                    amount: platformFee,
                    details: `7% fee from P2P trade ID: ${tradeId}`,
                    createdAt: FieldValue.serverTimestamp(),
                });
            }

            // Create notifications (will be sent after transaction succeeds)
            await createNotification({
                userId: tradeData.initiatorId,
                title: 'Trade Accepted!',
                message: `Your trade offer with ${receiverData.displayName} has been accepted.`,
                link: '/trades?tab=history'
            });

        });
        
        return { success: true };
    } catch (error) {
        console.error("Error accepting P2P trade:", error);
        return { success: false, error: (error as Error).message };
    }
}

export async function rejectP2PTrade(tradeId: string, rejectingUserId: string): Promise<{ success: boolean, error?: string }> {
    if (!adminDb) throw new Error("Firestore not initialized");

    const tradeRef = adminDb.collection(P2P_TRADES_COLLECTION).doc(tradeId);
    
    try {
        const tradeDoc = await tradeRef.get();
        if (!tradeDoc.exists) throw new Error("Trade offer no longer exists.");
        const tradeData = tradeDoc.data() as P2PTrade;

        if (tradeData.receiverId !== rejectingUserId) throw new Error("You are not authorized to reject this trade.");
        if (tradeData.status !== 'pending') throw new Error(`This trade is already ${tradeData.status}.`);
        
        await tradeRef.update({ status: 'rejected' });
        
        // Notify initiator
        const receiverDoc = await adminDb.collection(USER_PROFILES_COLLECTION).doc(rejectingUserId).get();
        await createNotification({
            userId: tradeData.initiatorId,
            title: 'Trade Rejected',
            message: `Your trade offer with ${receiverDoc.data()?.displayName} was rejected.`,
            link: '/trades?tab=history'
        });
        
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
