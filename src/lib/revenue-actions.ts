
'use server';

import { adminDb } from '@/ai/firebase-admin';
import type { RevenueEventType } from './types';
import { v4 as uuidv4 } from 'uuid';

const REVENUE_EVENTS_COLLECTION = 'mechasoulv1p_db_revenue_events';

interface LogRevenueEventData {
    userId: string;
    eventType: RevenueEventType;
    amount: number;
    details: string; // e.g., "Mecha: 'Nightwing'" or "Pilot: 'Seraph'"
}

export async function logRevenueEvent(data: LogRevenueEventData): Promise<{ success: boolean; error?: string }> {
  if (!adminDb) {
    console.error('logRevenueEvent: Firestore admin is not initialized.');
    return { success: false, error: 'Database not initialized.' };
  }

  if (!data.userId || !data.eventType || !data.amount || data.amount < 0) {
    return { success: false, error: 'Invalid revenue event data provided.' };
  }

  try {
    const eventId = `rev-${uuidv4()}`;
    const eventRef = adminDb.collection(REVENUE_EVENTS_COLLECTION).doc(eventId);
    
    await eventRef.set({
      ...data,
      id: eventId,
      createdAt: adminDb.FieldValue.serverTimestamp(),
    });

    console.log(`[REVENUE_LOG] Logged event: ${data.eventType} for ${data.amount} VSD by user ${data.userId}`);
    return { success: true };

  } catch (error) {
    console.error("Error logging revenue event:", error);
    return { success: false, error: (error as Error).message };
  }
}
