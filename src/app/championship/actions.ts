

'use server';

import { adminDb } from '@/ai/firebase-admin';
import type { LeaderboardEntry, Mecha, UserProfileData } from '@/lib/types';
import { toDate } from '@/lib/utils';

const MECHA_COLLECTION_NAME = 'mechasoulv1p_db_mechas';
const USER_PROFILES_COLLECTION = 'mechasoulv1p_db_user_profiles';

export async function getLeaderboardData(): Promise<LeaderboardEntry[]> {
  if (!adminDb) {
    throw new Error('Firestore admin is not initialized.');
  }

  try {
    // 1. Fetch all Mechas
    const mechasSnapshot = await adminDb.collection(MECHA_COLLECTION_NAME).get();
    const mechas = mechasSnapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            createdAt: toDate(data.createdAt),
            updatedAt: toDate(data.updatedAt),
        } as Mecha;
    });

    if (mechas.length === 0) {
      return [];
    }

    // 2. Aggregate market value by user ID
    const userMarketValues: { [key: string]: { totalValue: number, mechaCount: number, topMecha: Mecha | null } } = {};
    for (const mecha of mechas) {
      if (mecha.userId) {
        if (!userMarketValues[mecha.userId]) {
          userMarketValues[mecha.userId] = { totalValue: 0, mechaCount: 0, topMecha: null };
        }
        userMarketValues[mecha.userId].totalValue += mecha.marketValue || 0;
        userMarketValues[mecha.userId].mechaCount += 1;
        // Determine the user's top mecha by value
        if (!userMarketValues[mecha.userId].topMecha || (mecha.marketValue || 0) > (userMarketValues[mecha.userId].topMecha!.marketValue || 0)) {
             userMarketValues[mecha.userId].topMecha = mecha;
        }
      }
    }

    const userIds = Object.keys(userMarketValues);
    if (userIds.length === 0) {
      return [];
    }
    
    // 3. Fetch user profiles for the user IDs found
    const profileRefs = userIds.map(id => adminDb.collection(USER_PROFILES_COLLECTION).doc(id));
    const profilesSnapshot = await adminDb.getAll(...profileRefs);

    const userProfiles: { [key: string]: UserProfileData } = {};
    profilesSnapshot.forEach(doc => {
      if (doc.exists) {
        const data = doc.data() as UserProfileData;
        // The document ID is the UID
        userProfiles[doc.id] = data;
      }
    });

    // 4. Create leaderboard entries
    const leaderboardEntries: Omit<LeaderboardEntry, 'rank' | 'tier'>[] = userIds.map(uid => {
      const userProfile = userProfiles[uid];
      const marketData = userMarketValues[uid];
      return {
        playerId: uid,
        playerName: userProfile?.displayName || `User ${uid.substring(0, 6)}`,
        mechaName: marketData.topMecha?.name || 'N/A', 
        topMecha: marketData.topMecha,
        points: marketData.totalValue,
        playerAvatar: userProfile?.photoURL || null,
      };
    });

    // 5. Sort by points (total market value)
    const sortedEntries = leaderboardEntries.sort((a, b) => b.points - a.points);
    
    // 6. Assign rank and tier
    return sortedEntries.map((entry, index) => {
        let tier: LeaderboardEntry['tier'] = 'Bronze';
        if (entry.points >= 1000) tier = 'Oni Class';
        else if (entry.points >= 500) tier = 'Platinum';
        else if (entry.points >= 250) tier = 'Gold';
        else if (entry.points >= 100) tier = 'Silver';
      
        return {
            ...entry,
            rank: index + 1,
            tier: tier,
        };
    });

  } catch (error) {
    console.error("Error fetching leaderboard data:", error);
    // In case of error, return an empty array to prevent crashing the page.
    return [];
  }
}
