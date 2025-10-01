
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
import Confetti from 'react-confetti';
import { useWindowSize } from 'react-use';


const defaultVideoUrl = "https://adilo.bigcommand.com/fc15064d-6ca6-428c-bbf0-053a4cf2e70a.mp4";

// This component now correctly fetches theme settings from Firestore again.
function AppContent({ children }: { children: React.ReactNode }) {
  const { user, loading, gameConfig, showConfetti, setShowConfetti } = useAuth();
  const [theme, setTheme] = useState<ThemeSettings | null>(null);
  const [isLoadingTheme, setIsLoadingTheme] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showWebSeriesTeaser, setShowWebSeriesTeaser] = useState(false);
  const pathname = usePathname();
  const { width, height } = useWindowSize();

  useEffect(() => {
    if (db) {
        const themeDocRef = doc(db, "mechasoulv1p_db_theme_settings", "global");
        const unsubscribe = onSnapshot(themeDocRef, (docSnap) => {
            if (docSnap.exists()) {
                setTheme(docSnap.data() as ThemeSettings);
            } else {
                // Set a default theme if the document doesn't exist to avoid a blank screen
                setTheme({
                    backgroundVideoUrl: defaultVideoUrl,
                    chatbotVideoUrl: "https://adilo.bigcommand.com/a72bb922-ffa8-44d9-9d44-6ca122d078fc.mp4",
                    menuVideoUrl: defaultVideoUrl, // Add default for menu
                    pageSpecificVideos: {}
                });
            }
            setIsLoadingTheme(false);
        }, (error) => {
            console.error("Error fetching theme settings: ", error);
            // Fallback to default on error
            setTheme({ backgroundVideoUrl: defaultVideoUrl, chatbotVideoUrl: "https://adilo.bigcommand.com/a72bb922-ffa8-44d9-9d44-6ca122d078fc.mp4", menuVideoUrl: defaultVideoUrl, pageSpecificVideos: {} });
            setIsLoadingTheme(false);
        });
        return () => unsubscribe();
    } else {
        // Fallback if db is not available
        setIsLoadingTheme(false);
    }
  }, []);
  
  useEffect(() => {
    if (!loading && user) {
        const joinDate = user.metadata.creationTime ? new Date(user.metadata.creationTime) : new Date();
        const now = new Date();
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
    // Check for a specific video for the current page first
    if (theme?.pageSpecificVideos?.[pathname]) {
      return theme.pageSpecificVideos[pathname];
    }
    // Fall back to the global background video from the theme
    return theme?.backgroundVideoUrl || defaultVideoUrl;
  };
  
  const effectiveVideoUrl = getEffectiveVideoUrl();

  useEffect(() => {
    if (showConfetti > 0) {
      const timer = setTimeout(() => setShowConfetti(0), 8000); // Confetti lasts 8 seconds
      return () => clearTimeout(timer);
    }
  }, [showConfetti, setShowConfetti]);


  return (
    <>
      <audio id="ui-audio-player" />
      {showConfetti > 0 && <Confetti width={width} height={height} numberOfPieces={showConfetti} recycle={false} style={{ zIndex: 9999 }} />}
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
          <MainLayout className="relative z-0" menuVideoUrl={theme?.menuVideoUrl}>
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
