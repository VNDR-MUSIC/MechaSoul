

"use client";

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import MainLayout from '@/components/layout/MainLayout';
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { Chatbot } from '@/components/game/Chatbot';
import { db } from '@/lib/firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import type { ThemeSettings } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { OnboardingModal } from '@/components/game/OnboardingModal';
import { WebSeriesTeaserModal } from '@/components/game/WebSeriesTeaserModal';

const defaultVideoUrl = "https://adilo.bigcommand.com/fc15064d-6ca6-428c-bbf0-053a4cf2e70a.mp4";

function AppContent({ children }: { children: React.ReactNode }) {
  const { user, loading, gameConfig } = useAuth();
  const [theme, setTheme] = useState<ThemeSettings | null>(null);
  const [isLoadingTheme, setIsLoadingTheme] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showWebSeriesTeaser, setShowWebSeriesTeaser] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    if (!db) {
      setTheme({ backgroundVideoUrl: defaultVideoUrl, chatbotVideoUrl: defaultVideoUrl, pageSpecificVideos: {} });
      setIsLoadingTheme(false);
      return;
    }
    const themeDocRef = doc(db, "mechasoulv1p_db_theme_settings", "global");
    const unsubscribe = onSnapshot(themeDocRef, (docSnap) => {
      if (docSnap.exists()) {
        setTheme(docSnap.data() as ThemeSettings);
      } else {
        setTheme({ backgroundVideoUrl: defaultVideoUrl, chatbotVideoUrl: defaultVideoUrl, pageSpecificVideos: {} });
      }
      setIsLoadingTheme(false);
    }, (error) => {
      console.error("Error fetching theme settings:", error);
      setTheme({ backgroundVideoUrl: defaultVideoUrl, chatbotVideoUrl: defaultVideoUrl, pageSpecificVideos: {} });
      setIsLoadingTheme(false);
    });

    return () => unsubscribe();
  }, []);
  
  useEffect(() => {
    if (!loading && user) {
        // We check for the profile's createdAt to infer if it's a "new" user.
        // This is more reliable than localStorage for first-time session logic.
        const joinDate = user.metadata.creationTime ? new Date(user.metadata.creationTime) : new Date();
        const now = new Date();
        // If account is less than 5 minutes old, show onboarding.
        if (now.getTime() - joinDate.getTime() < 5 * 60 * 1000) {
            const hasSeenOnboarding = localStorage.getItem('mechasoul_onboarding_seen');
            if (!hasSeenOnboarding) {
                setShowOnboarding(true);
            }
        }
    }
  }, [user, loading]);

  useEffect(() => {
    if (gameConfig?.isPromoActive) {
        const hasSeenTeaser = localStorage.getItem('mechasoul_webseries_teaser_seen');
        if (hasSeenTeaser !== 'true') {
            const timer = setTimeout(() => {
                setShowWebSeriesTeaser(true);
            }, 20000); // 20 seconds

            return () => clearTimeout(timer);
        }
    }
  }, [gameConfig]);


  const handleOnboardingComplete = (neverShowAgain: boolean) => {
      if (neverShowAgain) {
          localStorage.setItem('mechasoul_onboarding_seen', 'true');
      }
      setShowOnboarding(false);
  };
  
  const handleTeaserClose = (neverShowAgain: boolean) => {
      if (neverShowAgain) {
          localStorage.setItem('mechasoul_webseries_teaser_seen', 'true');
      }
      setShowWebSeriesTeaser(false);
  };

  const getEffectiveVideoUrl = () => {
    // Specifically set the video for the /battle page first to ensure it's prioritized.
    if (pathname === '/battle') {
        return "https://adilo.bigcommand.com/43383d9f-5ef1-4671-816a-6f1af666f0a4.m3u8";
    }
    
    if (!theme) return defaultVideoUrl;
    
    // Then, check for any other page-specific overrides from the theme settings.
    if (theme.pageSpecificVideos && theme.pageSpecificVideos[pathname]) {
      return theme.pageSpecificVideos[pathname];
    }
    
    // Finally, fall back to the global default background video.
    return theme.backgroundVideoUrl || defaultVideoUrl;
  };
  
  const effectiveVideoUrl = getEffectiveVideoUrl();

  return (
    <>
      {isLoadingTheme ? (
        <div className="flex flex-col items-center justify-center min-h-screen bg-background">
          <Loader2 className="h-16 w-16 animate-spin text-primary" />
          <p className="mt-4 text-muted-foreground">Loading Visual Core...</p>
        </div>
      ) : (
        <>
          <video
            id="background-video"
            key={effectiveVideoUrl} 
            autoPlay
            muted
            loop
            playsInline 
            className="fixed top-0 left-0 w-full h-full object-cover -z-20 transition-opacity duration-1000"
            src={effectiveVideoUrl}
          >
            Your browser does not support the video tag.
          </video>
          <div key={`${pathname}-overlay`} className="fixed inset-0 bg-page-transition-overlay -z-10 animate-color-pulse" />
          <MainLayout className="relative z-0">
             {/* Apply the page transition animation here using the pathname as a key */}
            <div key={pathname} className="animate-page-transition">
              {children}
            </div>
          </MainLayout>
          <Toaster />
          <Chatbot chatbotVideoUrl={theme?.chatbotVideoUrl} />
          {user && <OnboardingModal isOpen={showOnboarding} onOpenChange={setShowOnboarding} onComplete={handleOnboardingComplete} />}
          <WebSeriesTeaserModal isOpen={showWebSeriesTeaser} onOpenChange={setShowWebSeriesTeaser} onNeverShowAgain={handleTeaserClose} />
        </>
      )}
    </>
  );
}


export default function AppClientLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <AuthProvider>
        <AppContent>{children}</AppContent>
    </AuthProvider>
  );
}
