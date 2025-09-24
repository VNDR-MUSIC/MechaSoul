
'use server';

import { adminDb } from '@/ai/firebase-admin';
import type { LeaderboardEntry, Mecha, UserProfileData } from '@/lib/types';

const MECHA_COLLECTION_NAME = 'mechasoulv1p_db_mechas';
const USER_PROFILES_COLLECTION = 'mechasoulv1p_db_user_profiles';

export async function getLeaderboardData(): Promise<LeaderboardEntry[]> {
  if (!adminDb) {
    throw new Error('Firestore admin is not initialized.');
  }

  try {
    // 1. Fetch all Mechas
    const mechasSnapshot = await adminDb.collection(MECHA_COLLECTION_NAME).get();
    const mechas = mechasSnapshot.docs.map(doc => doc.data() as Mecha);

    if (mechas.length === 0) {
      return [];
    }

    // 2. Aggregate market value by user ID
    const userMarketValues: { [key: string]: { totalValue: number, mechaCount: number, topMechaName: string, topMechaValue: number } } = {};
    for (const mecha of mechas) {
      if (mecha.userId) {
        if (!userMarketValues[mecha.userId]) {
          userMarketValues[mecha.userId] = { totalValue: 0, mechaCount: 0, topMechaName: mecha.name, topMechaValue: mecha.marketValue || 0 };
        }
        userMarketValues[mecha.userId].totalValue += mecha.marketValue || 0;
        userMarketValues[mecha.userId].mechaCount += 1;
        // Determine the user's top mecha by value
        if ((mecha.marketValue || 0) > userMarketValues[mecha.userId].topMechaValue) {
             userMarketValues[mecha.userId].topMechaName = mecha.name;
             userMarketValues[mecha.userId].topMechaValue = mecha.marketValue || 0;
        }
      }
    }

    const userIds = Object.keys(userMarketValues);
    if (userIds.length === 0) {
      return [];
    }
    
    // 3. Fetch user profiles for the user IDs found
    const profilesSnapshot = await adminDb.collection(USER_PROFILES_COLLECTION).where('uid', 'in', userIds).get();
    const userProfiles: { [key: string]: UserProfileData } = {};
    profilesSnapshot.forEach(doc => {
      const data = doc.data() as UserProfileData;
      // Use the 'uid' field from the document data as the key
      userProfiles[data.uid] = data; 
    });

    // 4. Create leaderboard entries
    const leaderboardEntries: Omit<LeaderboardEntry, 'rank' | 'tier'>[] = userIds.map(uid => {
      const userProfile = userProfiles[uid];
      const marketData = userMarketValues[uid];
      return {
        playerName: userProfile?.displayName || `User ${uid.substring(0, 6)}`,
        mechaName: marketData.topMechaName, // Show the name of their most valuable Mecha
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
