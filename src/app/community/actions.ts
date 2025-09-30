
'use server';

import { adminDb } from '@/ai/firebase-admin';
import type { UserProfileData, Mecha, LeaderboardEntry } from '@/lib/types';
import { toDate } from '@/lib/utils';
import { getLeaderboardData } from '../championship/actions';

const USER_PROFILES_COLLECTION = 'mechasoulv1p_db_user_profiles';
const MECHA_COLLECTION_NAME = 'mechasoulv1p_db_mechas';

export interface EnrichedUserProfile extends UserProfileData {
    mechaCount: number;
    totalMarketValue: number;
    rank?: number;
    tier?: LeaderboardEntry['tier'];
    topMecha: Mecha | null;
}

export async function getCommunityPageData(): Promise<{
    enrichedUsers: EnrichedUserProfile[];
    customMechas: Mecha[];
}> {
    if (!adminDb) {
        throw new Error('Firestore admin is not initialized.');
    }

    try {
        // Fetch all necessary data in parallel
        const [leaderboardData, mechasSnapshot, usersSnapshot] = await Promise.all([
            getLeaderboardData(),
            adminDb.collection(MECHA_COLLECTION_NAME).get(),
            adminDb.collection(USER_PROFILES_COLLECTION).get(),
        ]);

        const allMechas = mechasSnapshot.docs.map(doc => {
            const data = doc.data();
            return { 
                id: doc.id, 
                ...data,
                createdAt: toDate(data.createdAt),
                updatedAt: toDate(data.updatedAt)
            } as Mecha;
        });

        const allUsers = usersSnapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() } as UserProfileData));
        
        // Calculate hangar stats for each user (count and total value)
        const userHangarStats = new Map<string, { mechaCount: number; totalMarketValue: number; topMecha: Mecha | null }>();

        for (const mecha of allMechas) {
            if (mecha.userId) {
                const stats = userHangarStats.get(mecha.userId) || { mechaCount: 0, totalMarketValue: 0, topMecha: null };
                stats.mechaCount += 1;
                stats.totalMarketValue += mecha.marketValue || 0;
                
                // Determine the user's top mecha by value
                if (!stats.topMecha || (mecha.marketValue || 0) > (stats.topMecha.marketValue || 0)) {
                    stats.topMecha = mecha;
                }
                
                userHangarStats.set(mecha.userId, stats);
            }
        }

        // Enrich user data with leaderboard and hangar stats
        const enrichedUsers: EnrichedUserProfile[] = allUsers.map(user => {
            const leaderboardEntry = leaderboardData.find(e => e.playerId === user.uid);
            const hangarStats = userHangarStats.get(user.uid) || { mechaCount: 0, totalMarketValue: 0, topMecha: null };
            
            return {
                ...user,
                createdAt: toDate(user.createdAt),
                updatedAt: toDate(user.updatedAt),
                rank: leaderboardEntry?.rank,
                tier: leaderboardEntry?.tier,
                mechaCount: hangarStats.mechaCount,
                totalMarketValue: hangarStats.totalMarketValue,
                topMecha: hangarStats.topMecha,
            };
        });

        // Get custom mechas for the showcase
        const customMechas = allMechas
            .filter(mecha => mecha.forgeMethod === 'custom')
            .sort((a, b) => (new Date(b.createdAt as string).getTime() || 0) - (new Date(a.createdAt as string).getTime() || 0))
            .slice(0, 10);

        return {
            enrichedUsers,
            customMechas,
        };

    } catch (error) {
        console.error("Error fetching community page data:", error);
        // Throw a more generic error to the client
        throw new Error('Failed to load community data.');
    }
}
