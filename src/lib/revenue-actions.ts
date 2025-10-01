
'use server';

import { adminDb } from '@/ai/firebase-admin';
import type { RevenueEvent, RevenueEventType, EconomyStats } from './types';
import { v4 as uuidv4 } from 'uuid';
import { FieldValue, type Timestamp } from 'firebase-admin/firestore';
import { toDate } from './utils';
import { createNotification } from './notification-actions';

const REVENUE_EVENTS_COLLECTION = 'mechasoulv1p_db_revenue_events';
const ECONOMY_STATS_COLLECTION = 'mechasoulv1p_db_economy_stats';
const ECONOMY_STATS_DOC_ID = 'main';


interface LogRevenueEventData {
    userId: string;
    eventType: RevenueEventType;
    amount: number;
    details: string; 
}

async function updateEconomyStats(eventType: RevenueEventType, amount: number) {
    if (!adminDb) {
        console.error("updateEconomyStats: Firestore admin not initialized.");
        return;
    }

    const economyStatsRef = adminDb.collection(ECONOMY_STATS_COLLECTION).doc(ECONOMY_STATS_DOC_ID);

    try {
        await adminDb.runTransaction(async (transaction) => {
            const economyDoc = await transaction.get(economyStatsRef);
            
            let currentStats: EconomyStats = {
                totalVsdInCirculation: 0,
                totalVsdCreated: 0,
                totalVsdBurned: 0,
            };

            if (economyDoc.exists) {
                currentStats = economyDoc.data() as EconomyStats;
            }

            const updates: { [key: string]: any } = {};
            const increment = FieldValue.increment;

            switch (eventType) {
                // Events that CREATE VSD Lite
                case 'vsd_purchase':
                case 'daily_bounty_won_vsd':
                case 'war_games_reward':
                case 'scrap_mecha': // Scrapping moves value from an asset back to liquid VSD, increasing circulation.
                    updates.totalVsdInCirculation = increment(amount);
                    if (eventType === 'vsd_purchase') {
                        updates.totalVsdCreated = increment(amount);
                    }
                    break;
                
                // Events that BURN VSD Lite (remove from circulation)
                case 'custom_forge':
                case 'random_forge':
                case 'custom_pilot':
                case 'random_pilot':
                case 'nft_mint':
                case 'pick_a_fight':
                case 'battle_animation':
                case 'daily_bounty_cost':
                case 'trade_fee':
                case 'vsd_download':
                case 'battle_loss_deduction':
                case 'narrative_generation':
                case 'war_games_fee':
                    updates.totalVsdBurned = increment(amount);
                    updates.totalVsdInCirculation = increment(-amount);
                    break;
                
                // Events that TRANSFER VSD Lite (no change in circulation)
                case 'p2p_trade_purchase':
                case 'p2p_trade_sale':
                    // No change to total circulation, created, or burned
                    break;
                
                // Events that don't involve VSD Lite
                case 'daily_bounty_won_mecha':
                    break;
            }
            
            if (Object.keys(updates).length > 0) {
                 if (economyDoc.exists) {
                    transaction.update(economyStatsRef, updates);
                 } else {
                    // If doc doesn't exist, create it with the initial values from updates
                    const initialStats: EconomyStats = {
                        totalVsdInCirculation: 0,
                        totalVsdCreated: 0,
                        totalVsdBurned: 0,
                    };
                    if (updates.totalVsdInCirculation) initialStats.totalVsdInCirculation = amount;
                    if (updates.totalVsdCreated) initialStats.totalVsdCreated = amount;
                    if (updates.totalVsdBurned) initialStats.totalVsdBurned = amount;
                    
                    transaction.set(economyStatsRef, initialStats);
                 }
            }
        });
    } catch (error) {
        console.error(`[ECON_STATS_UPDATE] Failed to update economy stats for event ${eventType}:`, error);
        // We log the error but don't throw, as logging the revenue event itself is more critical.
    }
}


export async function logRevenueEvent(data: LogRevenueEventData): Promise<{ success: boolean; error?: string }> {
  if (!adminDb) {
    console.error('logRevenueEvent: Firestore admin is not initialized.');
    return { success: false, error: 'Database not initialized.' };
  }

  if (!data.userId || !data.eventType || data.amount < 0) {
    return { success: false, error: 'Invalid revenue event data provided. Amount cannot be negative.' };
  }

  try {
    const eventId = `rev-${uuidv4()}`;
    const eventRef = adminDb.collection(REVENUE_EVENTS_COLLECTION).doc(eventId);
    
    // Log the individual event
    await eventRef.set({
      ...data,
      id: eventId,
      createdAt: FieldValue.serverTimestamp(),
    });

    // Asynchronously update the aggregate economy stats
    updateEconomyStats(data.eventType, data.amount).catch(err => {
        console.error(`[REVENUE_LOG] Background economy stats update failed:`, err);
    });

    // Create notifications for specific events
    if (data.eventType === 'daily_bounty_won_vsd') {
        await createNotification({
            userId: data.userId,
            title: "Bounty Reward!",
            message: `You won ${data.amount} VSD Lite from your daily bounty hunt!`,
            link: '/profile'
        });
    } else if (data.eventType === 'battle_loss_deduction') {
        await createNotification({
            userId: data.userId,
            title: "Battle Penalty",
            message: `You lost ${data.amount} VSD Lite due to a battle defeat.`,
            link: '/battle'
        });
    }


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
