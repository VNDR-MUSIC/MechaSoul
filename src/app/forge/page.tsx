
"use client";

import { useState, useTransition } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PageTitle } from '@/components/game/PageTitle';
import { Sparkles, Dices, Bot, User, UserPlus, UserRoundPlus, Loader2, Volume2 } from 'lucide-react';
import { MechaCard } from '@/components/game/MechaCard';
import { MechaDetailsSheet } from '@/components/game/MechaDetailsSheet';
import type { Mecha, Pilot, PilotVoiceLinesOutput } from '@/lib/types';
import { ForgeForm } from '@/components/game/ForgeForm';
import { RandomForgeSection } from '@/components/game/RandomForgeSection';
import { CustomPilotForgeForm } from '@/components/game/CustomPilotForgeForm';
import { RandomPilotForgeSection } from '@/components/game/RandomPilotForgeSection';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { useToast } from "@/hooks/use-toast";
import { generatePilotVoiceLines as callGeneratePilotVoiceLines } from '@/lib/actions';

export default function ForgePage() {
  const [forgeType, setForgeType] = useState<'mecha' | 'pilot'>('mecha');
  const [lastGeneratedMecha, setLastGeneratedMecha] = useState<Mecha | null>(null);
  const [lastGeneratedPilot, setLastGeneratedPilot] = useState<Pilot | null>(null);
  
  const [isMechaSheetOpen, setIsMechaSheetOpen] = useState(false);
  const [isLoadingPilotVoices, startPilotVoicesTransition] = useTransition();
  const { toast } = useToast();

  const handleMechaGenerated = (newMecha: Mecha) => {
    setLastGeneratedMecha(newMecha);
    setLastGeneratedPilot(null);
    setIsMechaSheetOpen(true);
  };

  const handlePilotGenerated = (newPilot: Pilot) => {
    setLastGeneratedPilot({...newPilot, voiceLines: undefined }); // Ensure voice lines are initially undefined
    setLastGeneratedMecha(null);
    setIsMechaSheetOpen(false);
  };

  const viewMechaDetails = (mecha: Mecha) => {
    setLastGeneratedMecha(mecha);
    setIsMechaSheetOpen(true);
  };

  const handleGeneratePilotVoices = async () => {
    if (!lastGeneratedPilot) return;
    startPilotVoicesTransition(async () => {
      try {
        const result = await callGeneratePilotVoiceLines({
          pilotName: lastGeneratedPilot.name,
          pilotSpecies: lastGeneratedPilot.species,
          pilotDescription: lastGeneratedPilot.backstory || "A skilled pilot.",
        });
        setLastGeneratedPilot(prev => prev ? { ...prev, voiceLines: result } : null);
        toast({ title: "Pilot Voice Profile Generated!", description: `${lastGeneratedPilot.name} is ready to communicate!` });
      } catch (error) {
        toast({ variant: "destructive", title: "Error Generating Pilot Voices", description: (error as Error).message });
      }
    });
  };

  const getForgeIcon = () => {
    if (forgeType === 'mecha') return <Sparkles size={36} />;
    return <UserPlus size={36} />;
  }

  const getForgeSubtitle = () => {
    if (forgeType === 'mecha') return "Create your ultimate battle bot. Choose random generation or custom design.";
    return "Recruit or design a skilled pilot to unlock your Mecha's true potential.";
  }

  return (
    <div className="space-y-8">
      <PageTitle 
        title={forgeType === 'mecha' ? "Mecha Forge" : "Pilot Hangar"}
        subtitle={getForgeSubtitle()}
        icon={getForgeIcon()}
      />

      <Tabs value={forgeType} onValueChange={(value) => setForgeType(value as 'mecha' | 'pilot')} className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:w-1/2 mx-auto mb-8">
          <TabsTrigger 
            value="mecha" 
            className="py-3 text-base data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-primary/30 data-[state=active]:shadow-md"
          >
            <Bot className="mr-2 h-5 w-5" /> Forge Mecha
          </TabsTrigger>
          <TabsTrigger 
            value="pilot" 
            className="py-3 text-base data-[state=active]:bg-accent/10 data-[state=active]:text-accent data-[state=active]:shadow-accent/20 data-[state=active]:shadow"
          >
            <User className="mr-2 h-5 w-5" /> Forge Pilot
          </TabsTrigger>
        </TabsList>

        <TabsContent value="mecha">
          <Tabs defaultValue="random" className="w-full">
            <TabsList className="grid w-full grid-cols-2 md:w-1/2 mx-auto mb-8">
              <TabsTrigger value="random" className="py-3 text-sm md:text-base">
                <Dices className="mr-2 h-5 w-5" /> Random Generation
              </TabsTrigger>
              <TabsTrigger value="custom" className="py-3 text-sm md:text-base">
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
        </TabsContent>

        <TabsContent value="pilot">
           <Tabs defaultValue="random" className="w-full">
            <TabsList className="grid w-full grid-cols-2 md:w-1/2 mx-auto mb-8">
              <TabsTrigger value="random" className="py-3 text-sm md:text-base">
                <UserRoundPlus className="mr-2 h-5 w-5" /> Random Recruitment
              </TabsTrigger>
              <TabsTrigger value="custom" className="py-3 text-sm md:text-base">
                <UserPlus className="mr-2 h-5 w-5" /> Custom Design
              </TabsTrigger>
            </TabsList>
            <TabsContent value="random">
              <RandomPilotForgeSection onPilotGenerated={handlePilotGenerated} />
            </TabsContent>
            <TabsContent value="custom">
              <CustomPilotForgeForm onPilotGenerated={handlePilotGenerated} />
            </TabsContent>
          </Tabs>
        </TabsContent>
      </Tabs>

      {(lastGeneratedMecha || lastGeneratedPilot) && (
        <section className="mt-12">
          <h2 className="font-headline text-2xl md:text-3xl font-semibold mb-6 flex items-center">
            {lastGeneratedMecha ? <Bot className="mr-3 h-7 w-7 text-primary" /> : <User className="mr-3 h-7 w-7 text-accent" />}
            Last Generated {lastGeneratedMecha ? 'Mecha' : 'Pilot'}
          </h2>
          <div className="flex justify-center">
            {lastGeneratedMecha && (
              <MechaCard 
                mecha={lastGeneratedMecha} 
                onViewDetails={viewMechaDetails}
                className="w-[280px] sm:w-[300px] md:w-[320px]"
              />
            )}
            {lastGeneratedPilot && (
              <Card className="w-[280px] sm:w-[300px] md:w-[350px] bg-card/80 backdrop-blur-sm p-4 space-y-3">
                <CardHeader className="p-0 items-center">
                   {lastGeneratedPilot.avatarUrl && (
                    <div className="aspect-[3/4] relative rounded-md overflow-hidden mb-3 w-full">
                      <Image
                        src={lastGeneratedPilot.avatarUrl}
                        alt={lastGeneratedPilot.name}
                        layout="fill"
                        objectFit="cover"
                        data-ai-hint={`${lastGeneratedPilot.species.toLowerCase()} pilot GITS anime`}
                      />
                    </div>
                  )}
                  <CardTitle className="font-headline text-xl truncate text-accent">
                    {lastGeneratedPilot.name}
                  </CardTitle>
                  <CardDescription className="text-sm text-muted-foreground">
                    {lastGeneratedPilot.species} - {lastGeneratedPilot.pronouns}
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-0 space-y-2">
                  <p className="text-xs text-muted-foreground/80 line-clamp-3">
                    {lastGeneratedPilot.backstory}
                  </p>
                  {!lastGeneratedPilot.voiceLines ? (
                    <Button onClick={handleGeneratePilotVoices} disabled={isLoadingPilotVoices} className="w-full bg-accent/80 hover:bg-accent/70 text-accent-foreground text-xs py-2 h-auto" size="sm">
                      {isLoadingPilotVoices ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Volume2 className="mr-2 h-4 w-4" />}
                      Generate Voice Profile
                    </Button>
                  ) : (
                    <div className="text-xs space-y-1 pt-2 border-t border-border/50 mt-2">
                      <p><strong>Phrase:</strong> <span className="text-muted-foreground italic">"{lastGeneratedPilot.voiceLines.signaturePhrase}"</span></p>
                      <p><strong>Comms:</strong> <span className="text-muted-foreground italic">{lastGeneratedPilot.voiceLines.commsEffectDescription}</span></p>
                       <Button 
                        variant="outline" 
                        size="sm" 
                        className="mt-1 text-xs py-1 h-auto border-accent/50 text-accent hover:bg-accent/10 hover:text-accent-foreground"
                        onClick={() => alert(`Simulating Playback for ${lastGeneratedPilot.name}:\n"${lastGeneratedPilot.voiceLines?.signaturePhrase}"`)}
                       >
                        <Volume2 className="mr-1 h-3 w-3"/> Test Phrase
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </section>
      )}

      {lastGeneratedMecha && (
        <MechaDetailsSheet
          mecha={lastGeneratedMecha}
          isOpen={isMechaSheetOpen}
          onOpenChange={setIsMechaSheetOpen}
        />
      )}
    </div>
  );
}
