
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
import type { GenerateMechaBotInput, GenerateMechaBotOutput as FlowOutput, Mecha } from '@/lib/types'; // Use FlowOutput for the direct result
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import Image from 'next/image';
import { v4 as uuidv4 } from 'uuid';


const formSchema = z.object({
  designPrompt: z.string().min(10, "Prompt must be at least 10 characters long.").max(500, "Prompt cannot exceed 500 characters."),
  botName: z.string().optional(),
});

type ForgeFormValues = z.infer<typeof formSchema>;

interface ForgeFormProps {
  onMechaGenerated: (mecha: Mecha) => void;
}

const MAX_RECENT_FORGED_LOG = 7;

// This function maps rarity strings to numerical market values
const getInitialMarketValueByRarity = (rarity: Mecha['rarity']): number => {
  switch (rarity) {
    case 'Common': return 50;
    case 'Rare': return 75;
    case 'Epic': return 120;
    case 'Legendary': return 200;
    case 'Mythic': return 300;
    case 'Oni': return 500;
    case "Founder's Legacy": return 250; // Specific value for founder's type
    default: return 50; // Default for any unhandled cases
  }
};

// Function to determine rarity based on generated description or other factors (simplified)
const determineRarityFromAI = (description: string, designPhilosophy: string): Mecha['rarity'] => {
    const descLower = description.toLowerCase();
    const philosophyLower = designPhilosophy.toLowerCase();

    if (descLower.includes("prototype") || descLower.includes("experimental") || philosophyLower.includes("unstable power")) return 'Mythic';
    if (descLower.includes("legendary") || descLower.includes("ancient tech") || philosophyLower.includes("unparalleled")) return 'Legendary';
    if (descLower.includes("advanced alloy") || descLower.includes("elite unit") || philosophyLower.includes("superior design")) return 'Epic';
    if (descLower.includes("reinforced plating") || descLower.includes("veteran") || philosophyLower.includes("reliable")) return 'Rare';
    return 'Common';
};

// Function to assign a core class based on keywords (simplified)
const assignCoreClassFromAI = (description: string): string => {
    const descLower = description.toLowerCase();
    if (descLower.includes("heavy armor") || descLower.includes("tank") || descLower.includes("fortress")) return 'Juggernaut';
    if (descLower.includes("fast") || descLower.includes("agile") || descLower.includes("scout")) return 'Scout';
    if (descLower.includes("energy blade") || descLower.includes("swift strikes") || descLower.includes("close combat")) return 'Aetherblade';
    if (descLower.includes("long range") || descLower.includes("sniper") || descLower.includes("precision rifle")) return 'Sniper';
    if (descLower.includes("stealth") || descLower.includes("cloak") || descLower.includes("infiltrator")) return 'Infiltrator';
    if (descLower.includes("artillery") || descLower.includes("bombardment") || descLower.includes("missiles")) return 'Artillery';
    if (descLower.includes("support") || descLower.includes("repair") || descLower.includes("shielding allies")) return 'Support';
    return 'Versatile Frame'; // Default class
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
        
        const result: FlowOutput = await generateMechaDesign(input); // generateMechaDesign now returns the richer FlowOutput
        
        const mechaId = `mecha-${uuidv4()}`;
        const rarity = determineRarityFromAI(result.description, result.designPhilosophy);
        const coreClass = assignCoreClassFromAI(result.description);
        
        const newMecha: Mecha = {
          id: mechaId, 
          name: result.botName, 
          coreClass: coreClass, 
          rarity: rarity,
          description: result.description,
          backstory: result.backstory,
          designPhilosophy: result.designPhilosophy,
          imageUrl: result.botImage,
          qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::${mechaId}`,
          stats: { // Base stats, could be influenced by rarity/class in a more complex system
            power: 50 + (rarity === 'Epic' ? 10 : rarity === 'Legendary' ? 20 : 0),
            armor: 50 + (rarity === 'Epic' ? 10 : rarity === 'Legendary' ? 20 : 0),
            speed: 50, 
            syncRate: 50, 
            luck: 50,
          },
          marketValue: getInitialMarketValueByRarity(rarity),
          battleHistory: [],
          // voiceLines will be generated separately if needed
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
        
        // Update preferred icon if rare enough
        if (['Epic', 'Legendary', 'Mythic', 'Oni', "Founder's Legacy"].includes(newMecha.rarity)) {
            localStorage.setItem('preferredMechaTokenIcon', JSON.stringify({ imageUrl: newMecha.imageUrl, name: newMecha.name }));
        }


        onMechaGenerated(newMecha);
        toast({
          title: "Mecha Forged Successfully!",
          description: `${newMecha.name} (${newMecha.rarity} ${newMecha.coreClass}) has been brought online.`,
        });
        form.reset();
      } catch (err) {
        const errorMessage = (err as Error).message || "An unknown error occurred during forging.";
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
          Design your Mecha by providing a detailed description to the AI. Cost: <span className="font-bold text-accent">7 VSD</span>.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <Label htmlFor="botName">Mecha Name (Optional)</Label>
            <Input
              id="botName"
              placeholder="e.g., Azure Dragoon, Obsidian Guard"
              {...form.register('botName')}
              disabled={isForging}
            />
             <p className="text-xs text-muted-foreground mt-1">If left blank, the AI will generate a name.</p>
          </div>

          <div>
            <Label htmlFor="designPrompt" className="text-lg font-medium">Design Prompt</Label>
            <p className="text-sm text-muted-foreground mb-2">
              Describe your Mecha's appearance, weaponry, unique features, and style (e.g., "A GITS-style heavy assault Mecha, primarily black with red highlights, equipped with a shoulder-mounted railgun and energy shield.").
            </p>
            <Textarea
              id="designPrompt"
              placeholder="Enter your detailed Mecha design prompt here..."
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
            {isForging ? 'Forging in Progress...' : 'Forge Mecha'}
            <Image src="https://indiemedia.llc/vsdlogo.jpg" alt="VSD Token" width={20} height={20} className="ml-2 h-5 w-5" data-ai-hint="token currency" />
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
