
import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import MainLayout from '@/components/layout/MainLayout';

export const metadata: Metadata = {
  title: 'MechaSoul Forge',
  description: 'Build, Battle, Ascend. The next evolution of collectible battle games.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased min-h-screen flex flex-col">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="fixed top-0 left-0 w-full h-full object-cover -z-20"
          src="https://indiemedia.llc/MechaSoul/bg1.mp4"
          type="video/mp4"
        >
          Your browser does not support the video tag.
        </video>
        <div className="fixed inset-0 bg-black/80 -z-10" /> {/* Video Overlay */}
        <MainLayout className="relative z-0"> {/* Ensure MainLayout is above overlay */}
          {children}
        </MainLayout>
        <Toaster />
      </body>
    </html>
  );
}
