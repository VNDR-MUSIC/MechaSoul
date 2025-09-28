
'use server';

import { adminDb } from '@/ai/firebase-admin';
import type { Notification } from './types';

const NOTIFICATIONS_COLLECTION = 'mechasoulv1p_db_notifications';

interface CreateNotificationData {
    userId: string;
    title: string;
    message: string;
    link: string;
}

export async function createNotification(data: CreateNotificationData): Promise<{ success: boolean; error?: string }> {
    if (!adminDb) {
        return { success: false, error: 'Database not initialized.' };
    }
    if (!data.userId) {
        return { success: false, error: 'User ID is required to create a notification.' };
    }

    try {
        const notification: Omit<Notification, 'id'> = {
            ...data,
            isRead: false,
            createdAt: adminDb.FieldValue.serverTimestamp(),
        };
        await adminDb.collection(NOTIFICATIONS_COLLECTION).add(notification);
        return { success: true };
    } catch (error) {
        console.error("Error creating notification:", error);
        return { success: false, error: (error as Error).message };
    }
}


export async function markNotificationAsRead(notificationId: string, userId: string): Promise<{ success: boolean; error?: string }> {
     if (!adminDb) {
        return { success: false, error: 'Database not initialized.' };
    }
    const notificationRef = adminDb.collection(NOTIFICATIONS_COLLECTION).doc(notificationId);
    
    try {
        const doc = await notificationRef.get();
        if (!doc.exists || doc.data()?.userId !== userId) {
            return { success: false, error: "Notification not found or you do not have permission to modify it." };
        }
        await notificationRef.update({ isRead: true });
        return { success: true };
    } catch (error) {
        console.error("Error marking notification as read:", error);
        return { success: false, error: (error as Error).message };
    }
}
