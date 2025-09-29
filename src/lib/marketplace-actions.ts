
'use server';

import '@/ai/firebase-admin'; // Ensure Firebase Admin is initialized
import { adminDb } from '@/ai/firebase-admin';
import type { MarketplaceListing, Mecha, UserProfileData } from './types';
import { logRevenueEvent } from './revenue-actions';
import { FieldValue } from 'firebase-admin/firestore';

const MECHA_COLLECTION = 'mechasoulv1p_db_mechas';
const USER_PROFILES_COLLECTION = 'mechasoulv1p_db_user_profiles';
const MARKETPLACE_COLLECTION = 'mechasoulv1p_db_marketplace_listings';

export async function listMechaForSale(
    mechaId: string, 
    sellerUid: string, 
    price: number
): Promise<{ success: boolean; error?: string }> {
  if (!mechaId || !sellerUid || !price || price <= 0) {
    return { success: false, error: 'Invalid input provided.' };
  }

  if (!adminDb) {
    throw new Error('Firestore admin is not initialized.');
  }

  const mechaRef = adminDb.collection(MECHA_COLLECTION).doc(mechaId);
  const listingRef = adminDb.collection(MARKETPLACE_COLLECTION).doc(mechaId);
  const sellerProfileRef = adminDb.collection(USER_PROFILES_COLLECTION).doc(sellerUid);
  
  try {
    const mechaDoc = await mechaRef.get();
    if (!mechaDoc.exists) {
      return { success: false, error: 'Mecha not found.' };
    }
    const mechaData = mechaDoc.data() as Mecha;

    if (mechaData.userId !== sellerUid) {
      return { success: false, error: 'You do not own this Mecha.' };
    }
     if (mechaData.isListed) {
      return { success: false, error: 'This Mecha is already listed for sale.' };
    }
    
    const sellerProfileDoc = await sellerProfileRef.get();
    if (!sellerProfileDoc.exists) {
        return { success: false, error: 'Seller profile not found.' };
    }
    const sellerProfileData = sellerProfileDoc.data() as UserProfileData;


    const listingData: MarketplaceListing = {
        listingId: listingRef.id,
        mechaId: mechaId,
        sellerUid: sellerUid,
        sellerWallet: sellerProfileData.walletAddress || 'N/A', // Get wallet from user profile
        price: price,
        listedAt: FieldValue.serverTimestamp(),
        status: 'active',
        mechaName: mechaData.name,
        mechaImageUrl: mechaData.imageUrl,
        mechaRarity: mechaData.rarity,
        mechaCoreClass: mechaData.coreClass,
        minted: mechaData.minted || false,
    };

    const batch = adminDb.batch();
    batch.set(listingRef, listingData);
    batch.update(mechaRef, { isListed: true });

    await batch.commit();

    return { success: true };

  } catch (error) {
    console.error("Error listing Mecha for sale:", error);
    return { success: false, error: (error as Error).message };
  }
}

export async function delistMecha(
    mechaId: string,
    sellerUid: string
): Promise<{ success: boolean; error?: string }> {
    if (!mechaId || !sellerUid) {
        return { success: false, error: 'Mecha ID and User ID are required.' };
    }

    if (!adminDb) {
        throw new Error('Firestore admin is not initialized.');
    }

    const mechaRef = adminDb.collection(MECHA_COLLECTION).doc(mechaId);
    const listingRef = adminDb.collection(MARKETPLACE_COLLECTION).doc(mechaId);

    try {
        const mechaDoc = await mechaRef.get();
        if (!mechaDoc.exists || mechaDoc.data()?.userId !== sellerUid) {
            return { success: false, error: 'Mecha not found or you are not the owner.' };
        }

        const batch = adminDb.batch();
        batch.delete(listingRef);
        batch.update(mechaRef, { isListed: false, updatedAt: FieldValue.serverTimestamp() });

        await batch.commit();

        return { success: true };
    } catch (error) {
        console.error("Error delisting Mecha:", error);
        return { success: false, error: (error as Error).message };
    }
}


export async function purchaseMecha(
    listingId: string, // This is the Mecha ID
    buyerUid: string
): Promise<{ success: boolean; error?: string }> {
  if (!listingId || !buyerUid) {
    return { success: false, error: 'Invalid input for purchase.' };
  }
  if (!adminDb) {
    throw new Error('Firestore admin is not initialized.');
  }

  const listingRef = adminDb.collection(MARKETPLACE_COLLECTION).doc(listingId);
  const mechaRef = adminDb.collection(MECHA_COLLECTION).doc(listingId);
  const buyerProfileRef = adminDb.collection(USER_PROFILES_COLLECTION).doc(buyerUid);
  
  try {
    return await adminDb.runTransaction(async (transaction) => {
        const listingDoc = await transaction.get(listingRef);
        if (!listingDoc.exists || listingDoc.data()?.status !== 'active') {
            throw new Error('This listing is no longer available.');
        }
        const listingData = listingDoc.data() as MarketplaceListing;

        const buyerProfileDoc = await transaction.get(buyerProfileRef);
        if (!buyerProfileDoc.exists) {
            throw new Error('Buyer profile not found.');
        }
        const buyerData = buyerProfileDoc.data()!;
        
        if (listingData.sellerUid === buyerUid) {
            throw new Error("You cannot buy your own Mecha.");
        }

        if ((buyerData.vsdLiteBalance || 0) < listingData.price) {
            throw new Error('Insufficient VSD Lite balance.');
        }

        const sellerProfileRef = adminDb.collection(USER_PROFILES_COLLECTION).doc(listingData.sellerUid);
        
        // Update balances
        transaction.update(buyerProfileRef, { vsdLiteBalance: FieldValue.increment(-listingData.price) });
        transaction.update(sellerProfileRef, { vsdLiteBalance: FieldValue.increment(listingData.price) });

        // Update Mecha ownership
        transaction.update(mechaRef, { 
            userId: buyerUid, 
            ownerUid: buyerUid,
            walletAddress: buyerData.walletAddress || null,
            isListed: false
        });

        // Update listing status
        transaction.update(listingRef, { status: 'sold' });

        return { success: true };
    });
  } catch (error) {
    console.error("Error purchasing Mecha:", error);
    return { success: false, error: (error as Error).message };
  }
}

export async function scrapMecha(
    mechaId: string, 
    sellerUid: string
): Promise<{ success: boolean; error?: string; vsdGained?: number }> {
    if (!adminDb) throw new Error('Firestore admin not initialized');

    const mechaRef = adminDb.collection(MECHA_COLLECTION).doc(mechaId);
    const userProfileRef = adminDb.collection(USER_PROFILES_COLLECTION).doc(sellerUid);
    const listingRef = adminDb.collection(MARKETPLACE_COLLECTION).doc(mechaId);


    try {
        const vsdGained = await adminDb.runTransaction(async (transaction) => {
            const mechaDoc = await transaction.get(mechaRef);
            if (!mechaDoc.exists) throw new Error('Mecha not found.');
            
            const mechaData = mechaDoc.data() as Mecha;
            if (mechaData.userId !== sellerUid) throw new Error('User does not own this mecha.');
            if (mechaData.isListed) throw new Error('Cannot scrap a mecha that is listed for sale.');

            const calculatedVsdGained = Math.floor(mechaData.marketValue * 0.3);

            // Archive the Mecha instead of deleting it
            transaction.update(mechaRef, {
                userId: null, // Un-assign from the user
                status: 'archived',
                isListed: false, // Ensure it's not listed
                updatedAt: FieldValue.serverTimestamp()
            });

            // Also delete its marketplace listing, just in case one exists in an inconsistent state.
            transaction.delete(listingRef);
            
            // Credit the user
            transaction.update(userProfileRef, {
                vsdLiteBalance: FieldValue.increment(calculatedVsdGained)
            });
            
            return calculatedVsdGained;
        });

        // Log the revenue event *after* the transaction successfully commits.
        await logRevenueEvent({
            userId: sellerUid,
            eventType: 'scrap_mecha',
            // This is a "negative revenue" from the system's perspective, but we log the positive gain for the user.
            amount: vsdGained,
            details: `Scrapped Mecha ID: ${mechaId}`,
        });

        return { success: true, vsdGained };
    } catch (error) {
        console.error("Error scrapping mecha:", error);
        return { success: false, error: (error as Error).message };
    }
}
