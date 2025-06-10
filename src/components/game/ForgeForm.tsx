
"use client";

import { useState, useTransition } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Loader2, Sparkles, AlertTriangle } from 'lucide-react';
import { generateMechaDesign } from '@/lib/actions'; // This will now call the non-AI version
import type { GenerateMechaBotInput, GenerateMechaBotOutput, Mecha } from '@/lib/types';
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import Image from 'next/image';

const formSchema = z.object({
  designPrompt: z.string().min(5, "Prompt must be at least 5 characters long.").max(500, "Prompt cannot exceed 500 characters."), // Reduced min length as it's less critical now
  botName: z.string().optional(),
});

type ForgeFormValues = z.infer<typeof formSchema>;

interface ForgeFormProps {
  onMechaGenerated: (mecha: Mecha) => void;
}

const MAX_RECENT_FORGED_LOG = 7;

const getInitialMarketValueByRarity = (rarity: Mecha['rarity']): number => {
  switch (rarity) {
    case 'Common': return 50;
    case 'Rare': return 75;
    case 'Epic': return 120;
    case 'Legendary': return 200;
    case 'Mythic': return 300;
    case 'Oni': return 500;
    case "Founder's Legacy": return 250;
    default: return 50;
  }
};

export function ForgeForm({ onMechaGenerated }: ForgeFormProps) {
  const [isForging, startForgingTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<ForgeFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      designPrompt: '', // User can still type, but it won't heavily influence outcome
      botName: '',
    },
  });

  const onSubmit: SubmitHandler<ForgeFormValues> = async (data) => {
    setError(null);
    startForgingTransition(async () => {
      try {
        const input: GenerateMechaBotInput = { 
          designPrompt: data.designPrompt, // Prompt is passed but non-AI flow won't use it for generation
          botName: data.botName || undefined
        };
        // Calls the action, which now routes to a non-AI placeholder generator
        const result: GenerateMechaBotOutput = await generateMechaDesign(input);
        
        const mechaId = `placeholder-mecha-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        const rarity: Mecha['rarity'] = 'Common'; // Default rarity for non-AI generated
        
        const newMecha: Mecha = {
          id: mechaId, 
          name: result.botName, 
          coreClass: 'Standard Model', 
          rarity: rarity,
          description: "A standard Mecha unit. Detailed AI generation is currently offline.",
          backstory: "This unit was commissioned with AI systems offline.",
          designPhilosophy: "Built for reliability and standard operations.",
          imageUrl: result.botImage, // This will be a placehold.co URL
          qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::${mechaId}`,
          stats: { 
            power: 50, armor: 50, speed: 50, syncRate: 50, luck: 50,
          },
          marketValue: getInitialMarketValueByRarity(rarity),
          battleHistory: [],
        };
        
        localStorage.setItem('lastForgedMecha', JSON.stringify(newMecha));

        let currentRecentlyForged: Mecha[] = [];
        const storedRecently = localStorage.getItem('recentlyForgedMechas');
        if (storedRecently) {
          try {
            currentRecentlyForged = JSON.parse(storedRecently) as Mecha[];
          } catch (e) { console.error("Error parsing recentlyForgedMechas from localStorage", e); }
        }
        currentRecentlyForged.unshift(newMecha);
        const uniqueRecentlyForged = currentRecentlyForged.filter((mecha, index, self) =>
          index === self.findIndex((m) => m.id === mecha.id)
        );
        const trimmedRecentlyForged = uniqueRecentlyForged.slice(0, MAX_RECENT_FORGED_LOG);
        localStorage.setItem('recentlyForgedMechas', JSON.stringify(trimmedRecentlyForged));

        // preferredMechaTokenIcon update might not be relevant for common placeholders
        // if (['Epic', 'Legendary', 'Mythic', 'Oni', "Founder's Legacy"].includes(newMecha.rarity)) {
        //     localStorage.setItem('preferredMechaTokenIcon', JSON.stringify({ imageUrl: newMecha.imageUrl, name: newMecha.name }));
        // }

        onMechaGenerated(newMecha);
        toast({
          title: "Placeholder Mecha Commissioned!",
          description: `${newMecha.name} (Standard Model) is ready. AI generation is offline.`,
        });
        form.reset();
      } catch (err) {
        const errorMessage = (err as Error).message || "An unknown error occurred.";
        setError(errorMessage);
        toast({
          variant: "destructive",
          title: "Forge Failed",
          description: errorMessage,
        });
      }
    });
  };

  return (
    <Card className="bg-card/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="font-headline text-2xl flex items-center"><Sparkles className="mr-2 h-6 w-6 text-accent" />Custom Forge (AI Offline)</CardTitle>
        <CardDescription>
          Design your Mecha by providing a description. (AI generation is offline, placeholder will be used). Cost: <span className="font-bold text-accent">1 VSD</span> (Reduced).
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <Label htmlFor="botName">Mecha Name (Optional)</Label>
            <Input
              id="botName"
              placeholder="e.g., Placeholder Unit Alpha"
              {...form.register('botName')}
              disabled={isForging}
            />
             <p className="text-xs text-muted-foreground mt-1">If left blank, a name will be generated.</p>
          </div>

          <div>
            <Label htmlFor="designPrompt" className="text-lg font-medium">Design Notes (AI Offline)</Label>
            <p className="text-sm text-muted-foreground mb-2">
              Your notes for the Mecha's appearance or style. (AI custom generation is offline, a placeholder Mecha will be created).
            </p>
            <Textarea
              id="designPrompt"
              placeholder="e.g., Intended to be a fast scout unit..."
              {...form.register('designPrompt')}
              className="min-h-[120px] text-base"
              disabled={isForging}
            />
            {form.formState.errors.designPrompt && (
              <p className="text-sm text-destructive mt-1">{form.formState.errors.designPrompt.message}</p>
            )}
          </div>

          {error && (
            <div className="flex items-center gap-2 text-sm text-destructive p-3 bg-destructive/10 rounded-md">
              <AlertTriangle className="h-5 w-5" />
              <p>{error}</p>
            </div>
          )}

          <Button type="submit" className="w-full text-lg py-6 bg-primary hover:bg-primary/90" disabled={isForging}>
            <Sparkles className="mr-2 h-6 w-6" />
            {isForging ? 'Commissioning...' : 'Commission Placeholder Mecha'}
            <Image src="https://indiemedia.llc/vsdlogo.jpg" alt="VSD Token" width={20} height={20} className="ml-2 h-5 w-5" data-ai-hint="token currency" />
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
