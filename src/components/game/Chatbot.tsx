
"use client";

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bot, X, Sparkles, Map, BookOpen, User, Gamepad2, CandlestickChart, Handshake, ShieldCheck, Trophy, Trash2, Coins, Gift, Wrench } from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import Link from 'next/link';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"


interface ChatbotProps {
  chatbotVideoUrl?: string | null;
}

const defaultChatbotVideoUrl = "https://adilo.bigcommand.com/a72bb922-ffa8-44d9-9d44-6ca122d078fc.mp4";

const guideTopics = [
    { title: "Navigating the App", href: "/mechalm#navigating-the-application", icon: <Map className="h-5 w-5" /> },
    { title: "The Forge & Hangar", href: "/mechalm#the-forge-hangar-creation-management", icon: <Sparkles className="h-5 w-5" /> },
    { title: "The Battle Hub", href: "/mechalm#the-battle-hub-proving-ground", icon: <Gamepad2 className="h-5 w-5" /> },
    { title: "Customization & Strategy", href: "/mechalm#the-art-of-the-hangar-customization-economic-strategy", icon: <Wrench className="h-5 w-5" /> },
    { title: "Marketplace & P2P Trading", href: "/mechalm#the-marketplace-p2p-trading", icon: <CandlestickChart className="h-5 w-5" /> },
    { title: "NFT Minting", href: "/mechalm#nft-minting-premium-status", icon: <ShieldCheck className="h-5 w-5" /> },
    { title: "Championship & Tiers", href: "/mechalm#the-championship-path-to-glory", icon: <Trophy className="h-5 w-5" /> },
    { title: "VSD & VSD Lite", href: "/mechalm#economy-vsd-vs-vsd-lite", icon: <Coins className="h-5 w-5" /> },
    { title: "Scrapping Assets", href: "/mechalm#scrapping-asset-liquidation", icon: <Trash2 className="h-5 w-5" /> },
    { title: "Daily Bounty", href: "/mechalm#daily-bounty-a-chance-for-glory", icon: <Gift className="h-5 w-5" /> },
];


export function Chatbot({ chatbotVideoUrl }: ChatbotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const chatVideoRef = useRef<HTMLVideoElement>(null);

  const effectiveVideoUrl = chatbotVideoUrl || defaultChatbotVideoUrl;

  const handleToggle = () => setIsOpen(prev => !prev);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        chatVideoRef.current?.play().catch(e => console.error("Chat background video failed to play:", e));
      }, 100);
    }
  }, [isOpen]);
  
  return (
    <TooltipProvider>
      <div className="fixed bottom-6 right-6 z-50">
        <Tooltip>
          <TooltipTrigger asChild>
            <button 
              onClick={handleToggle} 
              className="group relative w-20 h-20 rounded-2xl bg-primary hover:bg-primary/90 shadow-lg flex items-center justify-center overflow-hidden border-2 border-accent transition-transform duration-200 ease-out hover:scale-105"
              aria-label="Toggle Chatbot"
            >
              <video
                ref={videoRef}
                src={effectiveVideoUrl}
                key={effectiveVideoUrl}
                autoPlay
                loop
                muted
                playsInline
                className="absolute w-full h-full object-cover"
              />
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-primary transform rotate-45 group-hover:bg-primary/90 transition-colors duration-200" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="left">
            <p>Ask Symbi</p>
          </TooltipContent>
        </Tooltip>
      </div>

      <div
        className={cn(
          "fixed bottom-24 right-6 z-50 w-[calc(100vw-3rem)] max-w-md h-[70vh] max-h-[600px] bg-card/95 backdrop-blur-xl border border-border rounded-xl shadow-2xl flex flex-col transition-all duration-300 ease-in-out overflow-hidden",
          isOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10 pointer-events-none'
        )}
      >
        <video
            ref={chatVideoRef}
            src={effectiveVideoUrl}
            key={effectiveVideoUrl}
            autoPlay
            loop
            muted
            playsInline
            className="absolute top-0 left-0 w-full h-full object-cover -z-10 opacity-15"
        />

        <header className="flex items-center justify-between p-4 border-b bg-black/30">
          <div className="flex items-center gap-3">
             <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center border-2 border-primary/50">
                <Bot className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h3 className="font-headline text-lg text-primary">Symbi Guide</h3>
              <p className="text-xs text-muted-foreground -mt-1">HyperForge Game Manual</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={handleToggle}><X className="h-4 w-4" /></Button>
        </header>

        <ScrollArea className="flex-grow p-4">
          <div className="space-y-4">
                <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-4">
                    <Sparkles className="h-10 w-10 text-primary mb-3" />
                    <h4 className="font-semibold text-foreground mb-1">Welcome to the HyperForge!</h4>
                    <p className="text-sm mb-4">I'm Symbi, your guide. Select a topic below to jump directly to its section in the MechaPedia.</p>
                    <div className="w-full space-y-2">
                        {guideTopics.map((topic) => (
                           <Link key={topic.title} href={topic.href} passHref legacyBehavior>
                            <Button 
                                asChild
                                variant="outline"
                                className="w-full justify-start text-left h-auto py-3 bg-transparent border-border/30 hover:bg-primary/10 hover:border-primary/50"
                                onClick={() => setIsOpen(false)}
                            >
                                <a className="flex items-center w-full">
                                    <div className="text-primary mr-3">{topic.icon}</div>
                                    <span className="text-foreground">{topic.title}</span>
                                </a>
                            </Button>
                           </Link>
                        ))}
                    </div>
                </div>
          </div>
        </ScrollArea>
      </div>
    </TooltipProvider>
  );
}
