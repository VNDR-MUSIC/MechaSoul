
"use client";

import MainLayout from '@/components/layout/MainLayout';
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from '@/contexts/AuthContext'; // Import AuthProvider

const staticVideoUrl = "https://adilo.bigcommand.com/fc15064d-6ca6-428c-bbf0-053a4cf2e70a.mp4";

export default function AppClientLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  return (
    <AuthProvider> {/* Wrap with AuthProvider */}
        <video
          id="background-video"
          key={staticVideoUrl} 
          autoPlay
          muted
          loop // Add loop for the static video
          playsInline 
          className="fixed top-0 left-0 w-full h-full object-cover -z-20"
          src={staticVideoUrl}
        >
          Your browser does not support the video tag.
        </video>
        <div className="fixed inset-0 bg-black/80 -z-10" /> {/* Video Overlay */}
        <MainLayout className="relative z-0">
          {children}
        </MainLayout>
        <Toaster />
    </AuthProvider>
  );
}
