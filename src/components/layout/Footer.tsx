
"use client";

import { useState, useEffect } from 'react';
import type { Mecha } from '@/lib/types';
import { initialMockMechas } from '@/lib/mockData';
import Link from 'next/link';
import Image from 'next/image';

export default function Footer() {
  const [mechaCount, setMechaCount] = useState<number>(0);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true); 
  }, []);

  useEffect(() => {
    if (isClient) { 
      let currentMechas = [...initialMockMechas];
      const storedForgedMechaRaw = localStorage.getItem('lastForgedMecha');

      if (storedForgedMechaRaw) {
        try {
          const forged = JSON.parse(storedForgedMechaRaw) as Mecha;
          if (!currentMechas.find(m => m.id === forged.id)) {
            currentMechas.push(forged);
          }
        } catch (e) {
          console.error("Error parsing lastForgedMecha from localStorage in Footer", e);
        }
      }
      const allMechaIds = new Set<string>();
      initialMockMechas.forEach(m => allMechaIds.add(m.id));
      if (storedForgedMechaRaw) {
        try {
          const forged = JSON.parse(storedForgedMechaRaw) as Mecha;
          allMechaIds.add(forged.id); 
        } catch (e) {/* error already logged */}
      }
      setMechaCount(allMechaIds.size);
    }
  }, [isClient]); 

  return (
    <footer className="border-t border-border/40 py-6 md:py-8">
      <div className="container flex flex-col md:flex-row items-center justify-between gap-6 max-w-screen-2xl">
        <div className="text-center md:text-left order-2 md:order-1">
            <p className="text-sm leading-loose text-muted-foreground">
            Built by{' '}
            <a
                href="https://img.gg" 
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
             </Link>.
            </p>
            {isClient && mechaCount > 0 && ( 
                <p className="text-xs text-muted-foreground/70 mt-1">
                Registered Mechas: {mechaCount}
                </p>
            )}
        </div>
        
        <div className="flex flex-col items-center md:items-end text-center md:text-right order-1 md:order-2">
           <div className="flex items-center gap-2 mb-1">
             <p className="text-sm text-muted-foreground">Powered by:</p>
             <a
                href="https://indiemedia.llc/tokenpurchase"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 font-semibold text-primary hover:text-accent transition-colors"
             >
                <Image 
                    src="https://indiemedia.llc/vsdlogo.jpg" 
                    alt="VSD Network Logo" 
                    width={24} 
                    height={24} 
                    className="rounded-full border border-primary/50"
                    data-ai-hint="token currency"
                />
                VSD Network
             </a>
           </div>
           <p className="text-xs text-muted-foreground">
                Learn about our{' '}
                <a
                    href="https://indiemedia.llc/vsd"
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium underline underline-offset-4 hover:text-primary"
                >
                    Tokenomics
                </a>.
            </p>
        </div>
      </div>
    </footer>
  );
}

    