
'use server';

// NOTE: This file contains the consolidated server actions for the Super Admin dashboard.
// The previous /admin-dashboard route and its actions have been removed in favor of this centralized location.

import { adminDb, admin } from '@/ai/firebase-admin';
import type { Mecha, Pilot, UserProfileData, RevenueEvent, UserAccountStatus, MarketplaceListing, MarketplaceListingStatus, EconomyStats, BattleReplay } from '@/lib/types';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { toDate } from '@/lib/utils';
import { logRevenueEvent } from '@/lib/revenue-actions';
import { createNotification } from '@/lib/notification-actions';
import { v4 as uuidv4 } from 'uuid';


const SUPER_ADMINS = ['prestoniphone@gmail.com', 'support@vndrmusic.com', 'dev@mechasoul.io']; 

const MECHA_COLLECTION_NAME = 'mechasoulv1p_db_mechas';
const PILOT_COLLECTION_NAME = 'mechasoulv1p_db_pilots';
const USER_PROFILES_COLLECTION = 'mechasoulv1p_db_user_profiles';
const REVENUE_EVENTS_COLLECTION = 'mechasoulv1p_db_revenue_events';
const MARKETPLACE_COLLECTION = 'mechasoulv1p_db_marketplace_listings';
const ECONOMY_STATS_COLLECTION = 'mechasoulv1p_db_economy_stats';
const BATTLE_REPLAYS_COLLECTION_NAME = 'mechasoulv1p_db_battle_replays';

const WAR_GAMES_VSD_REWARD = 20;
const WAR_GAMES_VSD_PENALTY = 5;
const WAR_GAMES_PLATFORM_FEE = 0.07; // 7% of the total exchange (reward + penalty)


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
  allPilots: Pilot[];
  admins: string[];
  revenueStats: RevenueStats;
  allRevenueEvents: RevenueEvent[];
  marketplaceListings: MarketplaceListing[];
  economyStats: EconomyStats | null;
  videoGenerations: BattleReplay[];
}> {
  await verifySuperAdmin(idToken);
  if (!adminDb) {
    throw new Error('Firestore admin is not initialized.');
  }

  // Fetch all users first
  const usersSnapshot = await adminDb.collection(USER_PROFILES_COLLECTION).orderBy('createdAt', 'desc').get();
  const users: UserProfileData[] = usersSnapshot.docs.map(doc => {
      const data = doc.data() as UserProfileData;
      return {
          ...data,
          createdAt: toDate(data.createdAt),
          updatedAt: toDate(data.updatedAt),
      } as UserProfileData;
  });

  // Create a map for quick lookup
  const userMap = new Map<string, UserProfileData>(users.map(u => [u.uid, u]));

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

  // Attach events to each user
  const usersWithEvents = users.map(user => {
      return {
          ...user,
          revenueEvents: allRevenueEvents.filter(event => event.userId === user.uid)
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

  // Fetch all pilots
  const pilotsSnapshot = await adminDb.collection(PILOT_COLLECTION_NAME).orderBy('createdAt', 'desc').get();
  const allPilots = pilotsSnapshot.docs.map(doc => {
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
  
  // Fetch Economy Stats and perform live calculation for circulation
  const economyStatsDoc = await adminDb.collection(ECONOMY_STATS_COLLECTION).doc('main').get();
  let economyStats = economyStatsDoc.exists ? economyStatsDoc.data() as EconomyStats : { totalVsdCreated: 0, totalVsdBurned: 0, totalVsdInCirculation: 0 };

  // Live calculation of VSD in circulation
  const totalVsdInCirculation = users.reduce((acc, user) => acc + (user.vsdLiteBalance || 0), 0);
  economyStats = { ...economyStats, totalVsdInCirculation };

  // Fetch Video Generations
  const videoGenerationsSnapshot = await adminDb.collection(BATTLE_REPLAYS_COLLECTION_NAME).orderBy('battleTimestamp', 'desc').get();
  const videoGenerations = videoGenerationsSnapshot.docs.map(doc => {
    const data = doc.data();
    const userProfile = userMap.get(data.userId);
    return {
      ...data,
      replayId: doc.id,
      battleTimestamp: toDate(data.battleTimestamp),
      userDisplayName: userProfile?.displayName, // Add user display name for context
    } as BattleReplay & { userDisplayName?: string };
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
    if (event.eventType !== 'scrap_mecha' && event.eventType !== 'p2p_trade_sale') { // Exclude transfers/refunds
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
    }
    revenueStats.revenueByType[event.eventType] = (revenueStats.revenueByType[event.eventType] || 0) + event.amount;
  }

  return {
    users: usersWithEvents,
    allMechas,
    allPilots,
    admins: SUPER_ADMINS,
    revenueStats,
    allRevenueEvents,
    marketplaceListings,
    economyStats,
    videoGenerations,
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
      vsdLiteBalance: FieldValue.increment(amount)
    });

    // Log this as a revenue event
    const adminUser = await verifySuperAdmin(idToken);
    await logRevenueEvent({
        userId: userId,
        eventType: 'vsd_purchase', // We can categorize admin grants as a type of "purchase" for economic tracking
        amount: amount,
        details: `Admin Grant by ${adminUser.email}.`,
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
            updatedAt: FieldValue.serverTimestamp()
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


export async function getRandomMechaForBattle(currentUserId: string): Promise<Mecha | null> {
  if (!adminDb) throw new Error('Firestore admin not initialized.');

  try {
    // This is not performant for large datasets. A real implementation
    // would need a more scalable approach (e.g., counters, random document IDs).
    const mechasSnapshot = await adminDb.collection(MECHA_COLLECTION_NAME).get();
    
    const allOtherMechas = mechasSnapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() } as Mecha))
      .filter(mecha => mecha.userId && mecha.userId !== currentUserId);

    if (allOtherMechas.length === 0) {
      return null;
    }

    const randomIndex = Math.floor(Math.random() * allOtherMechas.length);
    return allOtherMechas[randomIndex];

  } catch (error) {
    console.error('Error fetching random mecha:', error);
    throw new Error('Could not fetch a random opponent.');
  }
}

export async function forceFailVideoGeneration(idToken: string, replayId: string): Promise<{ success: boolean; message?: string }> {
    await verifySuperAdmin(idToken);
    if (!adminDb) throw new Error('Server not initialized.');
    if (!replayId) return { success: false, message: 'Invalid Replay ID.' };

    const replayRef = adminDb.collection(BATTLE_REPLAYS_COLLECTION_NAME).doc(replayId);

    try {
        await replayRef.update({ videoGenerationStatus: 'failed' });
        return { success: true };
    } catch (error) {
        console.error(`Error forcing fail for replay ${replayId}:`, error);
        return { success: false, message: (error as Error).message };
    }
}

export async function forceFailAllLingeringVideos(idToken: string): Promise<{ success: boolean; count: number; message?: string }> {
    await verifySuperAdmin(idToken);
    if (!adminDb) throw new Error('Server not initialized.');

    try {
        const processingQuery = adminDb.collection(BATTLE_REPLAYS_COLLECTION_NAME).where('videoGenerationStatus', '==', 'processing');
        const snapshot = await processingQuery.get();
        
        if (snapshot.empty) {
            return { success: true, count: 0, message: "No processing jobs found to fail." };
        }

        const batch = adminDb.batch();
        snapshot.docs.forEach(doc => {
            batch.update(doc.ref, { videoGenerationStatus: 'failed' });
        });
        
        await batch.commit();

        return { success: true, count: snapshot.size };
    } catch (error) {
        console.error('Error force-failing all lingering videos:', error);
        return { success: false, count: 0, message: (error as Error).message };
    }
}

export async function initiateWarGames(idToken: string, battleCount: number): Promise<{ success: boolean; battlesFought: number; error?: string }> {
    await verifySuperAdmin(idToken);
    if (!adminDb) throw new Error('Server not initialized.');
    if (battleCount <= 0) return { success: false, battlesFought: 0, error: 'Battle count must be positive.' };

    console.log(`[WAR GAMES] Initiating ${battleCount} automated battles...`);

    try {
        const mechasSnapshot = await adminDb.collection(MECHA_COLLECTION_NAME).where('status', '==', 'active').get();
        let allMechas = mechasSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Mecha));

        if (allMechas.length < 2) {
            return { success: false, battlesFought: 0, error: 'Not enough active mechas to conduct battles.' };
        }

        let battlesFought = 0;
        const batch = adminDb.batch();

        for (let i = 0; i < battleCount; i++) {
            // Shuffle and pick two different mechas from different users
            allMechas = allMechas.sort(() => Math.random() - 0.5);
            const mecha1 = allMechas[0];
            const mecha2 = allMechas.find(m => m.userId !== mecha1.userId);

            if (!mecha1 || !mecha2 || !mecha1.userId || !mecha2.userId) {
                console.log(`[WAR GAMES] Could not find a suitable match for battle ${i + 1}.`);
                continue;
            }
            
            const battleId = `wg-${uuidv4()}`;

            // Simple battle logic
            const winner = Math.random() > 0.5 ? mecha1 : mecha2;
            const loser = winner.id === mecha1.id ? mecha2 : mecha1;
            
            const fee = (WAR_GAMES_VSD_REWARD + WAR_GAMES_VSD_PENALTY) * WAR_GAMES_PLATFORM_FEE;

            // Update winner's balance and mecha market value
            const winnerRef = adminDb.collection(USER_PROFILES_COLLECTION).doc(winner.userId!);
            batch.update(winnerRef, { vsdLiteBalance: FieldValue.increment(WAR_GAMES_VSD_REWARD) });
            const winnerMechaRef = adminDb.collection(MECHA_COLLECTION_NAME).doc(winner.id);
            batch.update(winnerMechaRef, { marketValue: FieldValue.increment(10) });

            // Update loser's balance and mecha market value
            const loserRef = adminDb.collection(USER_PROFILES_COLLECTION).doc(loser.userId!);
            batch.update(loserRef, { vsdLiteBalance: FieldValue.increment(-WAR_GAMES_VSD_PENALTY) });
            const loserMechaRef = adminDb.collection(MECHA_COLLECTION_NAME).doc(loser.id);
            batch.update(loserMechaRef, { marketValue: FieldValue.increment(-5) });

            // Log events (cannot do inside batch, will do after)

            // Create notifications (cannot do inside batch, will do after)
            
            battlesFought++;
        }
        
        await batch.commit();

        // Perform logging and notifications after the main transaction
        for (let i = 0; i < battlesFought; i++) {
             const mecha1 = allMechas[i*2]; // Simplified pairing for logging
             const mecha2 = allMechas[i*2+1];
             if(!mecha1 || !mecha2 || !mecha1.userId || !mecha2.userId) continue;

             const winner = Math.random() > 0.5 ? mecha1 : mecha2; // Re-determine for logging
             const loser = winner.id === mecha1.id ? mecha2 : mecha1;
             const fee = (WAR_GAMES_VSD_REWARD + WAR_GAMES_VSD_PENALTY) * WAR_GAMES_PLATFORM_FEE;

             // Log platform fee
             await logRevenueEvent({ userId: 'platform', eventType: 'war_games_fee', amount: fee, details: `Fee from battle between ${winner.name} and ${loser.name}` });
             // Log winner reward
             await logRevenueEvent({ userId: winner.userId, eventType: 'war_games_reward', amount: WAR_GAMES_VSD_REWARD, details: `Victory against ${loser.name}` });
             // Log loser penalty
             await logRevenueEvent({ userId: loser.userId, eventType: 'battle_loss_deduction', amount: WAR_GAMES_VSD_PENALTY, details: `Defeat by ${winner.name}` });

             // Send notifications
             await createNotification({ userId: winner.userId, title: "War Games Victory!", message: `Your Mecha, ${winner.name}, was victorious against ${loser.name} and earned ${WAR_GAMES_VSD_REWARD} VSD Lite!`, link: `/mechas/${winner.id}` });
             await createNotification({ userId: loser.userId, title: "War Games Defeat", message: `Your Mecha, ${loser.name}, was defeated by ${winner.name}. You lost ${WAR_GAMES_VSD_PENALTY} VSD Lite.`, link: `/mechas/${loser.id}` });
        }


        console.log(`[WAR GAMES] Completed ${battlesFought} battles.`);
        return { success: true, battlesFought };

    } catch (error) {
        console.error("Error initiating War Games:", error);
        return { success: false, battlesFought: 0, error: (error as Error).message };
    }
}
