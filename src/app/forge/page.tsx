"use client";

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PageTitle } from '@/components/game/PageTitle';
import { Sparkles, Dices, Bot } from 'lucide-react';
import { MechaCard } from '@/components/game/MechaCard';
import { MechaDetailsSheet } from '@/components/game/MechaDetailsSheet';
import type { Mecha } from '@/lib/types';
import { ForgeForm } from '@/components/game/ForgeForm';
import { RandomForgeSection } from '@/components/game/RandomForgeSection';
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

export default function ForgePage() {
  const [generatedMechas, setGeneratedMechas] = useState<Mecha[]>([]);
  const [selectedMecha, setSelectedMecha] = useState<Mecha | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const handleMechaGenerated = (newMecha: Mecha) => {
    setGeneratedMechas(prev => [newMecha, ...prev].slice(0, 5)); // Keep last 5
    setSelectedMecha(newMecha); // Optionally auto-select the new Mecha
    setIsSheetOpen(true);
  };

  const viewMechaDetails = (mecha: Mecha) => {
    setSelectedMecha(mecha);
    setIsSheetOpen(true);
  };

  return (
    <div className="space-y-8">
      <PageTitle 
        title="Mecha Forge" 
        subtitle="Create your ultimate battle bot. Choose random generation or custom design."
        icon={<Sparkles size={36} />}
      />

      <Tabs defaultValue="random" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:w-1/2 mx-auto mb-8">
          <TabsTrigger value="random" className="py-3 text-base">
            <Dices className="mr-2 h-5 w-5" /> Random Generation
          </TabsTrigger>
          <TabsTrigger value="custom" className="py-3 text-base">
            <Sparkles className="mr-2 h-5 w-5" /> Custom Forge
          </TabsTrigger>
        </TabsList>
        <TabsContent value="random">
          <RandomForgeSection onMechaGenerated={handleMechaGenerated} />
        </TabsContent>
        <TabsContent value="custom">
          <ForgeForm onMechaGenerated={handleMechaGenerated} />
        </TabsContent>
      </Tabs>

      {generatedMechas.length > 0 && (
        <section className="mt-12">
          <h2 className="font-headline text-2xl md:text-3xl font-semibold mb-6 flex items-center">
            <Bot className="mr-3 h-7 w-7 text-primary" /> Recently Forged Mechas
          </h2>
          <ScrollArea className="w-full whitespace-nowrap rounded-md">
            <div className="flex w-max space-x-6 pb-4">
              {generatedMechas.map((mecha) => (
                <MechaCard 
                  key={mecha.id} 
                  mecha={mecha} 
                  onViewDetails={viewMechaDetails}
                  className="w-[280px] sm:w-[300px] md:w-[320px] flex-shrink-0"
                />
              ))}
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </section>
      )}

      {selectedMecha && (
        <MechaDetailsSheet
          mecha={selectedMecha}
          isOpen={isSheetOpen}
          onOpenChange={setIsSheetOpen}
        />
      )}
    </div>
  );
}
