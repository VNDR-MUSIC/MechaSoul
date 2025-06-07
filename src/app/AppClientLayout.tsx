
"use client";

import { useState } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { Toaster } from "@/components/ui/toaster";

const videoSources = [
  "https://indiemedia.llc/MechaSoul/bg1.mp4",
  "https://indiemedia.llc/MechaSoul/bg2.mp4",
];

export default function AppClientLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [currentVideoUrl, setCurrentVideoUrl] = useState(videoSources[0]);

  const handleVideoEnded = () => {
    const currentIndex = videoSources.indexOf(currentVideoUrl);
    const nextIndex = (currentIndex + 1) % videoSources.length;
    setCurrentVideoUrl(videoSources[nextIndex]);
  };

  return (
    <>
      <video
        id="background-video"
        key={currentVideoUrl} // Crucial: Forces React to re-render the video element on src change
        autoPlay
        muted
        playsInline // Important for mobile, especially iOS
        className="fixed top-0 left-0 w-full h-full object-cover -z-20"
        src={currentVideoUrl}
        onEnded={handleVideoEnded}
      >
        Your browser does not support the video tag.
      </video>
      <div className="fixed inset-0 bg-black/80 -z-10" /> {/* Video Overlay */}
      <MainLayout className="relative z-0"> {/* Ensure MainLayout is above overlay */}
        {children}
      </MainLayout>
      <Toaster />
    </>
  );
}
