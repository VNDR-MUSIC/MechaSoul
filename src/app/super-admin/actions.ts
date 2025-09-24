

'use server';

import { adminDb, admin } from '@/ai/firebase-admin';
import type { Mecha, Pilot, UserProfileData, RevenueEvent, UserAccountStatus, MarketplaceListing, MarketplaceListingStatus } from '@/lib/types';
import type { DecodedIdToken } from 'firebase-admin/auth';
import type { Timestamp } from 'firebase-admin/firestore';

const SUPER_ADMINS = ['support@vndrmusic.com', 'prestoniphone@gmail.com']; 

const MECHA_COLLECTION_NAME = 'mechasoulv1p_db_mechas';
const PILOT_COLLECTION_NAME = 'mechasoulv1p_db_pilots';
const USER_PROFILES_COLLECTION = 'mechasoulv1p_db_user_profiles';
const REVENUE_EVENTS_COLLECTION = 'mechasoulv1p_db_revenue_events';
const MARKETPLACE_COLLECTION = 'mechasoulv1p_db_marketplace_listings';


// Helper to convert Firestore Timestamps to ISO strings for client component compatibility
const toDate = (ts: any): string | null => {
    if (!ts) return null;
    if (ts.toDate) return ts.toDate().toISOString(); // Firestore Timestamp
    if (ts._seconds) return new Date(ts._seconds * 1000).toISOString(); // Serialized Timestamp
    return ts; // Already a string
};


// Helper to verify if the caller is a Super Admin
async function verifySuperAdmin(idToken: string): Promise<DecodedIdToken> {
    if (!idToken) {
        throw new Error('Unauthorized: No authentication token provided.');
    }

    if (!admin.apps.length) {
        throw new Error('Firebase Admin SDK is not initialized on the server.');
    }
    
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    
    if (!decodedToken.email || !SUPER_ADMINS.includes(decodedToken.email)) {
        throw new Error('Forbidden: User is not a super admin.');
    }
    
    return decodedToken;
}

export interface RevenueStats {
    totalRevenue: number;
    revenueLast24h: number;
    revenueLast7d: number;
    revenueByType: { [key: string]: number };
}

export async function getAdminDashboardData(idToken: string): Promise<{
  users: UserProfileData[];
  allMechas: Mecha[];
  recentPilots: Pilot[];
  admins: string[];
  revenueStats: RevenueStats;
  allRevenueEvents: RevenueEvent[]; // Changed from recentRevenueEvents
  marketplaceListings: MarketplaceListing[];
}> {
  await verifySuperAdmin(idToken);
  if (!adminDb) {
    throw new Error('Firestore admin is not initialized.');
  }

  // Fetch all users and create a map for easy lookup
  const usersSnapshot = await adminDb.collection(USER_PROFILES_COLLECTION).orderBy('createdAt', 'desc').get();
  const userMap = new Map<string, UserProfileData>();
  const users = usersSnapshot.docs.map(doc => {
      const data = doc.data() as UserProfileData;
      const profile = {
          ...data,
          createdAt: toDate(data.createdAt),
          updatedAt: toDate(data.updatedAt),
          revenueEvents: [] // Initialize empty events array
      } as UserProfileData;
      userMap.set(data.uid, profile);
      return profile;
  });

  // Fetch all revenue events
  const revenueEventsSnapshot = await adminDb.collection(REVENUE_EVENTS_COLLECTION).orderBy('createdAt', 'desc').get();
  const allRevenueEvents = revenueEventsSnapshot.docs.map(doc => {
      const data = doc.data();
      const userProfile = userMap.get(data.userId);
      return {
          ...data,
          id: doc.id,
          createdAt: toDate(data.createdAt),
          userDisplayName: userProfile?.displayName || 'Unknown User',
          userEmail: userProfile?.email || 'N/A'
      } as RevenueEvent;
  });

  // Populate user-specific revenue events
  allRevenueEvents.forEach(event => {
      const user = userMap.get(event.userId);
      if (user && user.revenueEvents) {
          user.revenueEvents.push(event);
      }
  });
  
  // Fetch all mechas
  const mechasSnapshot = await adminDb.collection(MECHA_COLLECTION_NAME).orderBy('createdAt', 'desc').get();
  const allMechas = mechasSnapshot.docs.map(doc => {
    const data = doc.data();
    return { 
        id: doc.id, 
        ...data,
        createdAt: toDate(data.createdAt),
        updatedAt: toDate(data.updatedAt)
    } as Mecha;
  });

  // Fetch recent pilots
  const pilotsSnapshot = await adminDb.collection(PILOT_COLLECTION_NAME).orderBy('createdAt', 'desc').limit(5).get();
  const recentPilots = pilotsSnapshot.docs.map(doc => {
      const data = doc.data();
      return { 
          id: doc.id, 
          ...data,
          createdAt: toDate(data.createdAt),
          updatedAt: toDate(data.updatedAt)
      } as Pilot;
  });

  // Fetch marketplace listings
  const listingsSnapshot = await adminDb.collection(MARKETPLACE_COLLECTION).orderBy('listedAt', 'desc').get();
  const marketplaceListings = listingsSnapshot.docs.map(doc => {
    const data = doc.data();
    return {
        ...data,
        listingId: doc.id,
        listedAt: toDate(data.listedAt),
    } as MarketplaceListing;
  });


  const now = new Date();
  const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const revenueStats: RevenueStats = {
    totalRevenue: 0,
    revenueLast24h: 0,
    revenueLast7d: 0,
    revenueByType: {},
  };

  for (const event of allRevenueEvents) {
    revenueStats.totalRevenue += event.amount;
    if (event.createdAt) {
        const eventDate = new Date(event.createdAt as string);
        if (eventDate > twentyFourHoursAgo) {
            revenueStats.revenueLast24h += event.amount;
        }
        if (eventDate > sevenDaysAgo) {
            revenueStats.revenueLast7d += event.amount;
        }
    }
    revenueStats.revenueByType[event.eventType] = (revenueStats.revenueByType[event.eventType] || 0) + event.amount;
  }

  return {
    users,
    allMechas,
    recentPilots,
    admins: SUPER_ADMINS,
    revenueStats,
    allRevenueEvents,
    marketplaceListings,
  };
}


export async function addVsdLiteToUser(idToken: string, userId: string, amount: number): Promise<{ success: boolean; newBalance?: number; message?: string }> {
  await verifySuperAdmin(idToken);
  if (!adminDb) {
    throw new Error('Firestore admin is not initialized.');
  }
  if (!userId || !amount || amount <= 0) {
    return { success: false, message: 'Invalid user ID or amount.' };
  }

  const userProfileRef = adminDb.collection(USER_PROFILES_COLLECTION).doc(userId);
  
  try {
    const docSnap = await userProfileRef.get();
    if (!docSnap.exists) {
      return { success: false, message: 'User profile not found.' };
    }

    await userProfileRef.update({
      vsdLiteBalance: adminDb.FieldValue.increment(amount)
    });
    
    // Fetch the document again to get the new balance
    const updatedDoc = await userProfileRef.get();
    const newBalance = updatedDoc.data()?.vsdLiteBalance;

    return { success: true, newBalance };
  } catch (error) {
    console.error("Error adding VSD Lite:", error);
    return { success: false, message: (error as Error).message };
  }
}

export async function toggleUserAccountStatus(idToken: string, userId: string, newStatus: UserAccountStatus): Promise<{ success: boolean; message?: string }> {
    await verifySuperAdmin(idToken);
    if (!adminDb || !admin.apps.length) {
        throw new Error('Server not initialized.');
    }
    if (!userId || !newStatus) {
        return { success: false, message: 'Invalid user ID or status.' };
    }

    const userProfileRef = adminDb.collection(USER_PROFILES_COLLECTION).doc(userId);

    try {
        await userProfileRef.update({
            status: newStatus,
            updatedAt: adminDb.FieldValue.serverTimestamp()
        });

        if (newStatus === 'suspended') {
            await admin.auth().revokeRefreshTokens(userId);
        }

        return { success: true };
    } catch (error) {
        console.error(`Error updating user ${userId} status to ${newStatus}:`, error);
        return { success: false, message: (error as Error).message };
    }
}


export async function toggleMarketplaceListingStatus(
    idToken: string,
    listingId: string,
    currentStatus: MarketplaceListingStatus
): Promise<{ success: boolean; message?: string }> {
    await verifySuperAdmin(idToken);
    if (!adminDb) throw new Error('Server not initialized.');
    if (!listingId || !currentStatus) return { success: false, message: 'Invalid listing ID or status.' };

    const newStatus: MarketplaceListingStatus = currentStatus === 'active' ? 'suspended' : 'active';
    const listingRef = adminDb.collection(MARKETPLACE_COLLECTION).doc(listingId);

    try {
        await listingRef.update({ status: newStatus });
        return { success: true };
    } catch (error) {
        console.error(`Error toggling listing ${listingId} to ${newStatus}:`, error);
        return { success: false, message: (error as Error).message };
    }
}

export async function deleteMarketplaceListing(
    idToken: string,
    listingId: string, // This is also the mechaId
): Promise<{ success: boolean; message?: string }> {
    await verifySuperAdmin(idToken);
    if (!adminDb) throw new Error('Server not initialized.');
    if (!listingId) return { success: false, message: 'Invalid listing ID.' };

    const listingRef = adminDb.collection(MARKETPLACE_COLLECTION).doc(listingId);
    const mechaRef = adminDb.collection(MECHA_COLLECTION_NAME).doc(listingId);

    try {
        const batch = adminDb.batch();
        // Delete the listing from the marketplace
        batch.delete(listingRef);
        // Update the mecha to reflect it's no longer listed
        batch.update(mechaRef, { isListed: false });

        await batch.commit();
        return { success: true };
    } catch (error) {
        console.error(`Error deleting listing ${listingId}:`, error);
        return { success: false, message: (error as Error).message };
    }
}


export async function toggleMechaStatus(idToken: string, mechaId: string, currentStatus: Mecha['status']): Promise<{ success: boolean; message?: string }> {
    await verifySuperAdmin(idToken);
    if (!adminDb) throw new Error('Server not initialized.');
    if (!mechaId) return { success: false, message: 'Invalid Mecha ID.' };

    const newStatus = (currentStatus === 'active' || !currentStatus) ? 'suspended' : 'active';
    const mechaRef = adminDb.collection(MECHA_COLLECTION_NAME).doc(mechaId);

    try {
        await mechaRef.update({ status: newStatus });
        return { success: true };
    } catch (error) {
        console.error(`Error toggling Mecha ${mechaId} status to ${newStatus}:`, error);
        return { success: false, message: (error as Error).message };
    }
}

export async function deleteMecha(idToken: string, mechaId: string): Promise<{ success: boolean; message?: string }> {
    await verifySuperAdmin(idToken);
    if (!adminDb) throw new Error('Server not initialized.');
    if (!mechaId) return { success: false, message: 'Invalid Mecha ID.' };

    const mechaRef = adminDb.collection(MECHA_COLLECTION_NAME).doc(mechaId);
    const listingRef = adminDb.collection(MARKETPLACE_COLLECTION).doc(mechaId);

    try {
        const batch = adminDb.batch();
        batch.delete(mechaRef);
        // Also delete any existing marketplace listing for this mecha
        batch.delete(listingRef);

        await batch.commit();
        return { success: true };
    } catch (error) {
        console.error(`Error deleting Mecha ${mechaId}:`, error);
        return { success: false, message: (error as Error).message };
    }
}



