
"use client";

import { useState, useEffect } from 'react';
import type { Mecha } from '@/lib/types';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Wand2, ShieldCheck } from 'lucide-react'; // For Theme Studio and Admin link
import { logRevenueEvent } from '@/lib/revenue-actions';

const SUPER_ADMINS = ['prestoniphone@gmail.com', 'support@vndrmusic.com', 'dev@mechasoul.io']; 

export default function Footer() {
  const [mechaCount, setMechaCount] = useState<number>(0);
  const [isClient, setIsClient] = useState(false);
  const { user, addVsdLite } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    setIsClient(true); 
  }, []);

  useEffect(() => {
    if (isClient) { 
      const allMechaIds = new Set<string>();
      const storedLastForgedMechaRaw = localStorage.getItem('lastForgedMecha');
      const storedRecentlyForgedMechasRaw = localStorage.getItem('recentlyForgedMechas');

      if (storedLastForgedMechaRaw) {
        try {
          const forged = JSON.parse(storedLastForgedMechaRaw) as Mecha;
          allMechaIds.add(forged.id);
        } catch (e) {
          console.error("Error parsing lastForgedMecha from localStorage in Footer", e);
        }
      }
      if (storedRecentlyForgedMechasRaw) {
        try {
          const recentlyForged = JSON.parse(storedRecentlyForgedMechasRaw) as Mecha[];
          recentlyForged.forEach(m => allMechaIds.add(m.id));
        } catch (e) {
          console.error("Error parsing recentlyForgedMechas from localStorage in Footer", e);
        }
      }
      setMechaCount(allMechaIds.size);
    }
  }, [isClient]); 

  const handleCredClick = async () => {
    if (!user) {
        toast({
            variant: "destructive",
            title: "Sign In Required",
            description: "You must be signed in as an admin to receive VSD Lite.",
        });
        return;
    }
    const amountToAdd = user.email && SUPER_ADMINS.includes(user.email) ? 1400 : 100;
    await addVsdLite(amountToAdd, true); // Add silently
    
    // Log the creation event to the ledger
    await logRevenueEvent({
        userId: user.uid,
        eventType: 'vsd_purchase', // Categorize as a "purchase" for economic tracking
        amount: amountToAdd,
        details: `Admin credit grant from footer '.cred.' link by ${user.email}.`,
    });

    toast({
        title: "Creds Added",
        description: `You have been credited ${amountToAdd} VSD Lite.`,
    });
  };

  const isSuperAdmin = user?.email && SUPER_ADMINS.includes(user.email);

  return (
    <footer className="border-t border-border/40 py-6 md:py-8">
      <div className="container flex flex-col md:flex-row items-center justify-between gap-6 max-w-screen-2xl">
        <div className="text-center md:text-left order-2 md:order-1">
            <p className="text-sm leading-loose text-muted-foreground">
            Built by{' '}
            <a
                href="https://indiemedia.llc" 
                target="_blank"
                rel="noreferrer"
                className="font-medium underline underline-offset-4 hover:text-primary"
            >
                IMG | Independent Media Group
            </a>
            .
            </p>
            <p className="text-sm text-muted-foreground mt-1">
            © {new Date().getFullYear()} MechaSoul: HyperForge Protocol. All rights reserved.{' '}
             <Link href="/hidden-agenda" className="font-medium underline underline-offset-4 hover:text-primary">
                The Vision
             </Link>
             {' | '}
             <Link href="/roadmap" className="font-medium underline underline-offset-4 hover:text-primary">
                Roadmap
             </Link>
             {' | '}
             <Link href="/safety" className="font-medium underline underline-offset-4 hover:text-primary">
                Community Safety
             </Link>.
            </p>
             {isSuperAdmin && (
                <div className="flex items-center justify-center md:justify-start gap-x-4 mt-2">
                    <Link href="/theme-studio" className="flex items-center gap-1 text-xs text-accent hover:text-primary transition-colors">
                        <Wand2 size={12} /> Theme Studio
                    </Link>
                     <Link href="/super-admin" className="flex items-center gap-1 text-xs text-accent hover:text-primary transition-colors">
                        <ShieldCheck size={12} /> Super Admin
                    </Link>
                </div>
            )}
        </div>
        
        <div className="flex flex-col items-center md:items-end text-center md:text-right order-1 md:order-2">
           <div className="flex items-center gap-2 mb-1">
             <p className="text-sm text-muted-foreground">Powered by the</p>
             <a
                href="https://indiemedia.llc/tokenpurchase"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 font-semibold text-primary hover:text-accent transition-colors"
             >
                <Image 
                    src="https://i.ibb.co/Kpg55CcY/Adobe-Express-20250422-1254090-1.png" 
                    alt="VSD Network Logo" 
                    width={48} 
                    height={48} 
                    className="h-7 w-7 rounded-full border border-primary/50 pointer-events-none"
                    data-ai-hint="token currency"
                />
                VSD Network
             </a>
           </div>
           <div className="flex items-center gap-2">
            <p className="text-xs text-muted-foreground">
                    This game uses VSD Lite for simulated trading. Learn about our official token{' '}
                    <a
                        href="https://indiemedia.llc/vsd"
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium underline underline-offset-4 hover:text-primary"
                    >
                        here
                    </a>.
                </p>
                {isSuperAdmin && (
                    <Button variant="link" size="sm" className="p-1 h-auto text-xs text-muted-foreground hover:text-primary" onClick={handleCredClick}>
                        .cred.
                    </Button>
                )}
            </div>
        </div>
      </div>
    </footer>
  );
}
