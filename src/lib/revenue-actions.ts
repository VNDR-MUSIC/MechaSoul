
'use server';

import { adminDb } from '@/ai/firebase-admin';
import type { RevenueEvent, RevenueEventType } from './types';
import { v4 as uuidv4 } from 'uuid';
import type { Timestamp } from 'firebase-admin/firestore';

const REVENUE_EVENTS_COLLECTION = 'mechasoulv1p_db_revenue_events';

interface LogRevenueEventData {
    userId: string;
    eventType: RevenueEventType;
    amount: number;
    details: string; // e.g., "Mecha: 'Nightwing'" or "Pilot: 'Seraph'"
}

const toDate = (ts: any): string | null => {
    if (!ts) return null;
    if (ts.toDate) return ts.toDate().toISOString();
    if (ts._seconds) return new Date(ts._seconds * 1000).toISOString();
    return ts;
};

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

export async function getRevenueEventsForUser(userId: string): Promise<RevenueEvent[]> {
  if (!adminDb) {
    throw new Error('Firestore admin is not initialized.');
  }

  if (!userId) {
    throw new Error('User ID must be provided.');
  }

  try {
    const eventsQuery = adminDb.collection(REVENUE_EVENTS_COLLECTION)
      .where('userId', '==', userId)
      .orderBy('createdAt', 'desc')
      .limit(50);
    
    const snapshot = await eventsQuery.get();
    
    if (snapshot.empty) {
      return [];
    }

    const events = snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        ...data,
        id: doc.id,
        createdAt: toDate(data.createdAt),
      } as RevenueEvent;
    });

    return events;

  } catch (error) {
    console.error(`Error fetching revenue events for user ${userId}:`, error);
    // Return empty array on error to prevent crashing the client
    return [];
  }
}
