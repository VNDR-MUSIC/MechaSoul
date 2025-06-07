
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
import { generateMechaDesign } from '@/lib/actions';
import type { GenerateMechaBotInput, GenerateMechaBotOutput, Mecha } from '@/lib/types';
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import Image from 'next/image';

const formSchema = z.object({
  designPrompt: z.string().min(20, "Prompt must be at least 20 characters long.").max(500, "Prompt cannot exceed 500 characters."),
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
      designPrompt: '',
      botName: '',
    },
  });

  const onSubmit: SubmitHandler<ForgeFormValues> = async (data) => {
    setError(null);
    startForgingTransition(async () => {
      try {
        const input: GenerateMechaBotInput = { 
          designPrompt: data.designPrompt,
          botName: data.botName || undefined
        };
        const result: GenerateMechaBotOutput = await generateMechaDesign(input);
        
        const mechaId = crypto.randomUUID();
        const rarity: Mecha['rarity'] = 'Epic'; // Custom forged mechas are at least Epic
        const newMecha: Mecha = {
          id: mechaId, 
          name: result.botName, 
          coreClass: 'Custom Build', 
          rarity: rarity,
          description: result.description,
          backstory: result.backstory,
          designPhilosophy: result.designPhilosophy,
          imageUrl: result.botImage, 
          qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::${mechaId}`,
          stats: { 
            power: Math.floor(Math.random() * 30) + 70,
            armor: Math.floor(Math.random() * 30) + 70,
            speed: Math.floor(Math.random() * 30) + 60,
            syncRate: Math.floor(Math.random() * 30) + 70,
            luck: Math.floor(Math.random() * 20) + 50,
          },
          marketValue: getInitialMarketValueByRarity(rarity),
          battleHistory: [],
        };
        
        localStorage.setItem('lastForgedMecha', JSON.stringify(newMecha));

        // Update recentlyForgedMechas log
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

        // Store preferred icon if valuable
        if (['Epic', 'Legendary', 'Mythic', 'Oni', "Founder's Legacy"].includes(newMecha.rarity)) {
            localStorage.setItem('preferredMechaTokenIcon', JSON.stringify({ imageUrl: newMecha.imageUrl, name: newMecha.name }));
        }


        onMechaGenerated(newMecha);
        toast({
          title: "Mecha Forged!",
          description: `${newMecha.name} has been successfully designed.`,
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
        <CardTitle className="font-headline text-2xl flex items-center"><Sparkles className="mr-2 h-6 w-6 text-accent" />Custom Forge</CardTitle>
        <CardDescription>
          Design your unique Mecha by providing a detailed description. This premium option costs <span className="font-bold text-accent">7<Image src="https://indiemedia.llc/vsdlogo.jpg" alt="VSD Token" width={16} height={16} className="inline-block h-4 w-4 relative -top-px ml-0.5 mr-0.5" data-ai-hint="token currency" />VSD</span>.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <Label htmlFor="botName">Mecha Name (Optional)</Label>
            <Input
              id="botName"
              placeholder="e.g., Crimson Ronin, Void Strider"
              {...form.register('botName')}
              disabled={isForging}
            />
             <p className="text-xs text-muted-foreground mt-1">If left blank, a name will be generated.</p>
          </div>

          <div>
            <Label htmlFor="designPrompt" className="text-lg font-medium">Design Prompt</Label>
            <p className="text-sm text-muted-foreground mb-2">
              Describe your Mecha's appearance, style, unique features, and any specific weaponry or abilities. Be as detailed as possible for the best results. (Min 20 characters)
            </p>
            <Textarea
              id="designPrompt"
              placeholder="e.g., A sleek, agile Mecha with a samurai-inspired helmet, glowing purple energy blades, and a stealth camouflage system..."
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
            {isForging ? (
              <Loader2 className="mr-2 h-6 w-6 animate-spin" />
            ) : (
              <Sparkles className="mr-2 h-6 w-6" />
            )}
            Forge Mecha
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
