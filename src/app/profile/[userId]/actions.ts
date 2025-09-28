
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
        const profileDoc = await profileDocRef.get();

        if (!profileDoc.exists) {
            return { profileData: null, mechasData: [], pilotsData: [] };
        }

        const profileData = {
            ...profileDoc.data(),
            createdAt: toDate(profileDoc.data()?.createdAt),
            updatedAt: toDate(profileDoc.data()?.updatedAt),
        } as UserProfileData;
        
        // Fetch public Mechas
        const mechasQuery = adminDb.collection(MECHA_COLLECTION_NAME)
            .where('userId', '==', userId)
            .where('isPublic', '==', true); 
            
        const mechasSnapshot = await mechasQuery.get();
        const mechasData = mechasSnapshot.docs.map(doc => {
             const data = doc.data();
             return { 
                id: doc.id,
                ...data,
                createdAt: toDate(data.createdAt),
                updatedAt: toDate(data.updatedAt)
            } as Mecha;
        });
        
        // Fetch Pilots
        const pilotsQuery = adminDb.collection(PILOT_COLLECTION_NAME).where('userId', '==', userId);
        const pilotsSnapshot = await pilotsQuery.get();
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


export async function updateMechaVisibility(
  mechaId: string, 
  userId: string, 
  isPublic: boolean
): Promise<{ success: boolean; error?: string }> {
  if (!adminDb) throw new Error('Firestore admin is not initialized.');
  if (!mechaId || !userId) return { success: false, error: 'Invalid input.' };

  const mechaRef = adminDb.collection(MECHA_COLLECTION_NAME).doc(mechaId);

  try {
    const mechaDoc = await mechaRef.get();
    if (!mechaDoc.exists || mechaDoc.data()?.userId !== userId) {
      return { success: false, error: 'Authorization failed. You do not own this Mecha.' };
    }

    await mechaRef.update({
      isPublic: isPublic,
      updatedAt: adminDb.FieldValue.serverTimestamp(),
    });

    return { success: true };

  } catch (error) {
    console.error("Error updating Mecha visibility:", error);
    return { success: false, error: (error as Error).message };
  }
}
