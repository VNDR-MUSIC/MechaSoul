

'use server';

import { adminDb } from '@/ai/firebase-admin';
import type { UserProfileData, Mecha, Pilot } from '@/lib/types';
import { toDate } from '@/lib/utils';

const USER_PROFILES_COLLECTION = 'mechasoulv1p_db_user_profiles';
const MECHA_COLLECTION_NAME = 'mechasoulv1p_db_mechas';
const PILOT_COLLECTION_NAME = 'mechasoulv1p_db_pilots';

export async function getUserPublicProfile(userId: string): Promise<{ profileData: UserProfileData | null; mechasData: Mecha[], pilotsData: Pilot[] }> {
    if (!adminDb) {
        throw new Error('Firestore admin is not initialized.');
    }
    if (!userId) {
        throw new Error('User ID is required.');
    }

    try {
        const profileDocRef = adminDb.collection(USER_PROFILES_COLLECTION).doc(userId);
        
        // Fetch all data in parallel
        const [profileDoc, mechasSnapshot, pilotsSnapshot] = await Promise.all([
            profileDocRef.get(),
            adminDb.collection(MECHA_COLLECTION_NAME).where('userId', '==', userId).where('status', '!=', 'archived').get(),
            adminDb.collection(PILOT_COLLECTION_NAME).where('userId', '==', userId).get()
        ]);


        if (!profileDoc.exists) {
            return { profileData: null, mechasData: [], pilotsData: [] };
        }

        const profileData = {
            ...profileDoc.data(),
            createdAt: toDate(profileDoc.data()?.createdAt),
            updatedAt: toDate(profileDoc.data()?.updatedAt),
        } as UserProfileData;
        
        const mechasData = mechasSnapshot.docs.map(doc => {
             const data = doc.data();
             return { 
                id: doc.id,
                ...data,
                createdAt: toDate(data.createdAt),
                updatedAt: toDate(data.updatedAt)
            } as Mecha;
        });
        
        const pilotsData = pilotsSnapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                createdAt: toDate(data.createdAt),
                updatedAt: toDate(data.updatedAt)
            } as Pilot;
        });


        return { profileData, mechasData, pilotsData };

    } catch (error) {
        console.error("Error fetching user public profile:", error);
        throw new Error("Could not retrieve user profile data.");
    }
}
