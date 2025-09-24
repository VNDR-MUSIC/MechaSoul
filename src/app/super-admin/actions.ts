

'use server';

import { adminDb, admin } from '@/ai/firebase-admin';
import type { Mecha, Pilot, UserProfileData, RevenueEvent, UserAccountStatus } from '@/lib/types';
import type { DecodedIdToken } from 'firebase-admin/auth';
import type { Timestamp } from 'firebase-admin/firestore';

const SUPER_ADMINS = ['support@vndrmusic.com', 'prestoniphone@gmail.com']; 

const MECHA_COLLECTION_NAME = 'mechasoulv1p_db_mechas';
const PILOT_COLLECTION_NAME = 'mechasoulv1p_db_pilots';
const USER_PROFILES_COLLECTION = 'mechasoulv1p_db_user_profiles';
const REVENUE_EVENTS_COLLECTION = 'mechasoulv1p_db_revenue_events';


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
  recentMechas: Mecha[];
  recentPilots: Pilot[];
  admins: string[];
  revenueStats: RevenueStats;
  recentRevenueEvents: RevenueEvent[];
}> {
  await verifySuperAdmin(idToken);
  if (!adminDb) {
    throw new Error('Firestore admin is not initialized.');
  }

  // Fetch all users
  const usersSnapshot = await adminDb.collection(USER_PROFILES_COLLECTION).orderBy('createdAt', 'desc').get();
  
  // Fetch all revenue events
  const revenueEventsSnapshot = await adminDb.collection(REVENUE_EVENTS_COLLECTION).orderBy('createdAt', 'desc').get();
  const allRevenueEvents = revenueEventsSnapshot.docs.map(doc => {
      const data = doc.data();
      return {
          ...data,
          createdAt: toDate(data.createdAt),
      } as RevenueEvent;
  });

  // Group revenue events by userId
  const revenueEventsByUser: { [key: string]: RevenueEvent[] } = {};
  for (const event of allRevenueEvents) {
    if (!revenueEventsByUser[event.userId]) {
      revenueEventsByUser[event.userId] = [];
    }
    revenueEventsByUser[event.userId].push(event);
  }

  // Map users and attach their events
  const users = usersSnapshot.docs.map(doc => {
      const data = doc.data() as UserProfileData;
      return {
          ...data,
          createdAt: toDate(data.createdAt),
          updatedAt: toDate(data.updatedAt),
          revenueEvents: revenueEventsByUser[data.uid] || [] // Attach user's events or empty array
      } as UserProfileData;
  });
  
  // Fetch recent mechas
  const mechasSnapshot = await adminDb.collection(MECHA_COLLECTION_NAME).orderBy('createdAt', 'desc').limit(5).get();
  const recentMechas = mechasSnapshot.docs.map(doc => {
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
    recentMechas,
    recentPilots,
    admins: SUPER_ADMINS,
    revenueStats,
    recentRevenueEvents: allRevenueEvents.slice(0, 10), // Return last 10 global events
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
