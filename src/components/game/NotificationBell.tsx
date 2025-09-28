
"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { db } from '@/lib/firebase';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import type { Notification } from '@/lib/types';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Bell, Swords, Trophy, ShieldHalf, X } from 'lucide-react';
import { formatDistanceToNowStrict } from 'date-fns';
import { markNotificationAsRead } from '@/lib/notification-actions';
import { useRouter } from 'next/navigation';
import { ScrollArea } from '../ui/scroll-area';
import { cn } from '@/lib/utils';

const NOTIFICATIONS_COLLECTION = 'mechasoulv1p_db_notifications';

export function NotificationBell() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const router = useRouter();

  useEffect(() => {
    if (!user || !db) {
        setNotifications([]);
        setUnreadCount(0);
        return;
    };

    const q = query(
      collection(db, NOTIFICATIONS_COLLECTION),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedNotifications: Notification[] = [];
      let count = 0;
      snapshot.forEach(doc => {
        const data = doc.data();
        const notification: Notification = {
          id: doc.id,
          ...data,
          createdAt: (data.createdAt as any)?.toDate() || new Date()
        } as Notification;
        
        fetchedNotifications.push(notification);
        if (!notification.isRead) {
          count++;
        }
      });
      setNotifications(fetchedNotifications);
      setUnreadCount(count);
    });

    return () => unsubscribe();
  }, [user]);

  const handleNotificationClick = async (notification: Notification) => {
    if (!notification.isRead) {
      await markNotificationAsRead(notification.id, user!.uid);
    }
    router.push(notification.link);
  };
  
  const getIconForTitle = (title: string) => {
    if (title.toLowerCase().includes('victory')) return <Trophy className="h-5 w-5 text-yellow-400" />;
    if (title.toLowerCase().includes('defeat')) return <ShieldHalf className="h-5 w-5 text-red-400" />;
    return <Swords className="h-5 w-5 text-primary" />;
  };

  if (!user) return null;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button 
            variant="ghost" 
            size="icon" 
            className={cn(
                "relative text-foreground hover:bg-primary/10 transition-all duration-300 ease-in-out",
                unreadCount > 0 ? "w-16 h-16" : "w-10 h-10"
            )}
        >
          <Swords className={cn(
              "transition-all duration-300",
              unreadCount > 0 ? "h-12 w-12 text-primary animate-text-glow" : "h-6 w-6"
          )} />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
              <span className="relative inline-flex rounded-full h-4 w-4 bg-primary text-xs items-center justify-center text-primary-foreground">{unreadCount}</span>
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0">
        <div className="p-4 border-b">
          <h4 className="font-medium leading-none">Notifications</h4>
          <p className="text-sm text-muted-foreground">Your recent battle results.</p>
        </div>
        <ScrollArea className="h-96">
            <div className="p-2">
            {notifications.length === 0 ? (
                <p className="text-center text-sm text-muted-foreground py-4">No notifications yet.</p>
            ) : (
                notifications.map(notif => (
                    <div 
                        key={notif.id} 
                        className={`p-2 rounded-md cursor-pointer hover:bg-muted/50 ${notif.isRead ? 'opacity-70' : 'font-semibold'}`}
                        onClick={() => handleNotificationClick(notif)}
                    >
                        <div className="flex items-start gap-3">
                           <div className="mt-1">{getIconForTitle(notif.title)}</div>
                            <div>
                                <p className={`text-sm ${notif.isRead ? 'text-muted-foreground' : 'text-foreground'}`}>{notif.message}</p>
                                <p className="text-xs text-muted-foreground">{formatDistanceToNowStrict(new Date(notif.createdAt as any), { addSuffix: true })}</p>
                            </div>
                        </div>
                    </div>
                ))
            )}
            </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
