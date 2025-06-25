
'use server';

import { adminDb } from '@/ai/firebase-admin';
import { auth } from '@/lib/firebase';
import { UserRecord } from 'firebase-admin/auth';
import type { Mecha, Pilot, UserProfileData } from '@/lib/types';
import { headers } from 'next/headers';
import { DecodedIdToken } from 'firebase-admin/auth';

const SUPER_ADMINS = ['support@vndrmusic.com']; 

const MECHA_COLLECTION_NAME = 'mechasoulv1p_db_mechas';
const PILOT_COLLECTION_NAME = 'mechasoulv1p_db_pilots';
const USER_PROFILES_COLLECTION = 'mechasoulv1p_db_user_profiles';

// Helper to verify if the caller is a Super Admin
async function verifySuperAdmin(): Promise<DecodedIdToken> {
    const authorization = headers().get('Authorization');
    if (!authorization?.startsWith('Bearer ')) {
        throw new Error('Unauthorized: No authentication token provided.');
    }
    const idToken = authorization.split('Bearer ')[1];
    
    const decodedToken = await auth.verifyIdToken(idToken);
    
    if (!decodedToken.email || !SUPER_ADMINS.includes(decodedToken.email)) {
        throw new Error('Forbidden: User is not a super admin.');
    }
    
    return decodedToken;
}


export async function getAdminDashboardData(): Promise<{
  users: UserProfileData[];
  recentMechas: Mecha[];
  recentPilots: Pilot[];
  admins: string[];
}> {
  await verifySuperAdmin();
  if (!adminDb) {
    throw new Error('Firestore admin is not initialized.');
  }

  // Fetch all users from Firestore profiles
  const usersSnapshot = await adminDb.collection(USER_PROFILES_COLLECTION).orderBy('createdAt', 'desc').get();
  const users = usersSnapshot.docs.map(doc => doc.data() as UserProfileData);
  
  // Fetch recent mechas
  const mechasSnapshot = await adminDb.collection(MECHA_COLLECTION_NAME).orderBy('createdAt', 'desc').limit(5).get();
  const recentMechas = mechasSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Mecha));

  // Fetch recent pilots
  const pilotsSnapshot = await adminDb.collection(PILOT_COLLECTION_NAME).orderBy('createdAt', 'desc').limit(5).get();
  const recentPilots = pilotsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Pilot));

  return {
    users,
    recentMechas,
    recentPilots,
    admins: SUPER_ADMINS,
  };
}


export async function addVsdLiteToUser(userId: string, amount: number): Promise<{ success: boolean; newBalance?: number; message?: string }> {
  await verifySuperAdmin();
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
