
'use server';

import '@/ai/firebase-admin'; // Ensure Firebase Admin is initialized
import { adminDb } from '@/ai/firebase-admin';
import type { Mecha, Pilot } from './types';
import { FieldValue } from 'firebase-admin/firestore';

const MECHA_COLLECTION = 'mechasoulv1p_db_mechas';
const PILOT_COLLECTION = 'mechasoulv1p_db_pilots';

export async function toggleFavoriteStatus(
    assetId: string,
    assetType: 'Mecha' | 'Pilot',
    userId: string
): Promise<{ success: boolean; newStatus: boolean; error?: string }> {
    if (!assetId || !assetType || !userId) {
        return { success: false, newStatus: false, error: 'Invalid input provided.' };
    }

    if (!adminDb) {
        throw new Error('Firestore admin is not initialized.');
    }
    
    const collectionName = assetType === 'Mecha' ? MECHA_COLLECTION : PILOT_COLLECTION;
    const assetRef = adminDb.collection(collectionName).doc(assetId);

    try {
        const doc = await assetRef.get();
        if (!doc.exists) {
            return { success: false, newStatus: false, error: `${assetType} not found.` };
        }

        const data = doc.data() as Mecha | Pilot;
        if (data.userId !== userId) {
            return { success: false, newStatus: false, error: 'You do not own this asset.' };
        }

        const currentStatus = data.isFavorite || false;
        const newStatus = !currentStatus;

        await assetRef.update({
            isFavorite: newStatus,
            updatedAt: FieldValue.serverTimestamp(),
        });
        
        return { success: true, newStatus: newStatus };

    } catch (error) {
        console.error(`Error toggling favorite status for ${assetType} ${assetId}:`, error);
        return { success: false, newStatus: false, error: (error as Error).message };
    }
}

    