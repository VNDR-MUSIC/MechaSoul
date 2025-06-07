
"use client";

import { useState } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { Toaster } from "@/components/ui/toaster";
import { BackgroundVideoContext } from '@/contexts/BackgroundVideoContext'; // Import the context

const videoSources = [
  "https://indiemedia.llc/MechaSoul/bg1.mp4",
  "https://indiemedia.llc/MechaSoul/bg2.mp4",
  "https://indiemedia.llc/MechaSoul/bg3.mp4", // Added the new video
];

export default function AppClientLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [currentVideoUrl, setCurrentVideoUrl] = useState(videoSources[0]);
  const [overrideVideoUrl, setOverrideVideoUrl] = useState<string | null>(null);

  const handleVideoEnded = () => {
    if (overrideVideoUrl) {
      // If an override video is playing, and it ends,
      // we could choose to loop it or clear the override.
      // For now, let's assume override videos don't loop via this handler.
      // If they need to loop, the <video> tag should have the loop attribute.
      return;
    }
    const currentIndex = videoSources.indexOf(currentVideoUrl);
    const nextIndex = (currentIndex + 1) % videoSources.length;
    setCurrentVideoUrl(videoSources[nextIndex]);
  };

  const effectiveVideoUrl = overrideVideoUrl || currentVideoUrl;

  return (
    <BackgroundVideoContext.Provider value={{ setOverrideVideoUrl }}>
      <video
        id="background-video"
        key={effectiveVideoUrl} // Crucial: Forces React to re-render the video element on src change
        autoPlay
        muted
        playsInline // Important for mobile, especially iOS
        className="fixed top-0 left-0 w-full h-full object-cover -z-20"
        src={effectiveVideoUrl}
        onEnded={handleVideoEnded}
        // Add loop attribute if overridden videos should loop independently
        // loop={!!overrideVideoUrl} 
      >
        Your browser does not support the video tag.
      </video>
      <div className="fixed inset-0 bg-black/80 -z-10" /> {/* Video Overlay */}
      <MainLayout className="relative z-0"> {/* Ensure MainLayout is above overlay */}
        {children}
      </MainLayout>
      <Toaster />
    </BackgroundVideoContext.Provider>
  );
}
