"use client";

import { useState, useEffect } from 'react';
import type { Mecha } from '@/lib/types';
import { initialMockMechas } from '@/lib/mockData';

export default function Footer() {
  const [mechaCount, setMechaCount] = useState<number>(0);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true); // Set isClient to true once component mounts
  }, []);

  useEffect(() => {
    if (isClient) { // Only run logic if on the client-side
      let currentMechas = [...initialMockMechas];
      const storedForgedMechaRaw = localStorage.getItem('lastForgedMecha');

      if (storedForgedMechaRaw) {
        try {
          const forged = JSON.parse(storedForgedMechaRaw) as Mecha;
          // Add the forged mecha if it's not already in the initial list
          if (!currentMechas.find(m => m.id === forged.id)) {
            currentMechas.push(forged);
          }
        } catch (e) {
          console.error("Error parsing lastForgedMecha from localStorage in Footer", e);
        }
      }
      // Use a Set to ensure unique IDs for counting, covering cases where lastForgedMecha might be an update to an existing mock mecha
      const allMechaIds = new Set<string>();
      initialMockMechas.forEach(m => allMechaIds.add(m.id));
      if (storedForgedMechaRaw) {
        try {
          const forged = JSON.parse(storedForgedMechaRaw) as Mecha;
          allMechaIds.add(forged.id); // Add/replace with the one from localStorage
        } catch (e) {/* error already logged */}
      }
      setMechaCount(allMechaIds.size);
    }
  }, [isClient]); // Re-run when isClient changes (effectively once after mount)

  return (
    <footer className="border-t border-border/40 py-6 md:py-8">
      <div className="container flex flex-col md:flex-row items-center justify-between gap-4 max-w-screen-2xl">
        <p className="text-center text-sm leading-loose text-muted-foreground md:text-left order-1">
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
        <div className="flex flex-col items-center md:items-end order-2 text-center md:text-right">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} MechaSoul: HyperForge Protocol. All rights reserved.
          </p>
          {isClient && mechaCount > 0 && ( 
            <p className="text-xs text-muted-foreground/70 mt-1">
              Registered Mechas: {mechaCount}
            </p>
          )}
        </div>
      </div>
    </footer>
  );
}
