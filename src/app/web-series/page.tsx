
"use client";

import { PageTitle } from '@/components/game/PageTitle';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Theater, Sparkles, Tv, ExternalLink } from 'lucide-react';
import Image from 'next/image';

const videoUrl = "https://adilo.bigcommand.com/fc15064d-6ca6-428c-bbf0-053a4cf2e70a.mp4"; // Using the main theme video for a cinematic feel

export default function WebSeriesPage() {

  return (
    <div className="relative min-h-[calc(100vh-15rem)] flex items-center justify-center text-center overflow-hidden p-4">
      {/* Background Video */}
      <video
        key={videoUrl} 
        autoPlay
        muted
        loop
        playsInline 
        className="absolute top-0 left-0 w-full h-full object-cover -z-20 animate-fadeIn"
        src={videoUrl}
      >
        Your browser does not support the video tag.
      </video>
      <div className="absolute inset-0 bg-black/85 -z-10" />

      {/* Content */}
      <div className="space-y-8 animate-slideUp animation-delay-450 z-10">
        <div className="relative inline-block">
            <h1 className="font-headline text-5xl md:text-7xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary via-accent to-primary text-glow-white-extreme">
                MECHA SOUL FORGE
            </h1>
             <p className="font-headline text-2xl md:text-3xl font-semibold mt-2 text-primary animate-pulse">
                THE ANIMATED SERIES
            </p>
            <Sparkles className="absolute -top-4 -right-8 h-8 w-8 text-accent/80 animate-pulse animation-delay-1000" />
        </div>

        <p className="mt-6 text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto font-semibold">
          Witness the legends of the HyperForge Tournament come to life.
        </p>

        <div className="p-4 md:p-6 rounded-xl bg-black/50 backdrop-blur-sm border border-primary/30 max-w-2xl mx-auto shadow-2xl shadow-primary/40">
            <h2 className="text-3xl font-bold text-foreground mb-3 animate-pulse">COMING SOON</h2>
            <p className="text-lg text-muted-foreground mb-4">Exclusively on the</p>
            <div className="flex justify-center items-center gap-4 mb-6">
                <Tv className="h-10 w-10 text-accent" />
                <h3 className="text-4xl font-headline text-glow-white-extreme">Indie Artist Network</h3>
            </div>
            <Button asChild size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground shadow-lg transform hover:scale-105 transition-transform duration-200">
                <a href="https://www.indievideos.tv" target="_blank" rel="noopener noreferrer">
                    Visit the Network <ExternalLink className="ml-2 h-5 w-5" />
                </a>
            </Button>
        </div>
        
        <p className="text-sm text-muted-foreground max-w-lg mx-auto pt-4">
            From the creators at <a href="https://img.gg" target="_blank" rel="noopener noreferrer" className="font-semibold underline hover:text-primary">IMG (Independent Media Group)</a>, experience the epic saga of ambition, betrayal, and the bond between pilot and machine.
        </p>
      </div>
    </div>
  );
}
