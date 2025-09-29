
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
import { logRevenueEvent } from '@/lib/revenue-actions';
import type { GenerateMechaBotInput, GenerateMechaBotOutput as FlowOutput, Mecha } from '@/lib/types';
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import Image from 'next/image';
import { v4 as uuidv4 } from 'uuid';
import { db } from '@/lib/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '../ui/form';

const MECHA_COLLECTION_NAME = 'mechasoulv1p_db_mechas';
const CUSTOM_FORGE_COST = 7; // VSD Lite

// List of forbidden keywords to prevent copyright infringement.
const forbiddenKeywords = [
    'gundam', 'zaku', 'optimus prime', 'transformers', 'voltron', 'robotech', 
    'macross', 'evangelion', 'eva unit', 'pacific rim', 'jaeger', 'mazinger',
    'getter robo', 'megazord', 'power rangers', 'mecha king ghidorah',
    'godzilla', 'iron man', 'hulkbuster', 'sentinel' // Also blocking 'sentinel' to avoid confusion with in-game AI
];

const formSchema = z.object({
  designPrompt: z.string().min(10, "Prompt must be at least 10 characters long.").max(500, "Prompt cannot exceed 500 characters."),
  botName: z.string().optional(),
  formFactor: z.string().default('Any'),
  primaryWeapon: z.string().default('Any'),
  secondaryFeature: z.string().default('Any'),
  aestheticStyle: z.string().default('GITS Style'),
});

type ForgeFormValues = z.infer<typeof formSchema>;

interface ForgeFormProps {
  onMechaGenerated: (mecha: Mecha) => void;
}

const RECENTLY_FORGED_MECHAS_KEY = 'recentlyForgedMechas';
const LAST_FORGED_MECHA_KEY = 'lastForgedMecha';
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

const determineRarityFromAI = (description: string, designPhilosophy: string): Mecha['rarity'] => {
    const descLower = description?.toLowerCase() || "";
    const philosophyLower = designPhilosophy?.toLowerCase() || "";
    if (!descLower && !philosophyLower) return 'Common';
    if (descLower.includes("oni") || philosophyLower.includes("oni")) return 'Oni';
    if (descLower.includes("prototype") || descLower.includes("experimental") || philosophyLower.includes("unstable power") || descLower.includes("mythic")) return 'Mythic';
    if (descLower.includes("legendary") || descLower.includes("ancient tech") || philosophyLower.includes("unparalleled")) return 'Legendary';
    if (descLower.includes("advanced alloy") || descLower.includes("elite unit") || philosophyLower.includes("superior design") || descLower.includes("epic")) return 'Epic';
    if (descLower.includes("reinforced plating") || descLower.includes("veteran") || philosophyLower.includes("reliable") || descLower.includes("rare")) return 'Rare';
    return 'Common';
};

const assignCoreClassFromAI = (description: string): string => {
    const descLower = description?.toLowerCase() || "";
    if (!descLower) return 'Versatile Frame';
    if (descLower.includes("heavy armor") || descLower.includes("tank") || descLower.includes("fortress")) return 'Juggernaut';
    if (descLower.includes("fast") || descLower.includes("agile") || descLower.includes("scout")) return 'Scout';
    if (descLower.includes("energy blade") || descLower.includes("swift strikes") || descLower.includes("close combat")) return 'Aetherblade';
    if (descLower.includes("long range") || descLower.includes("sniper") || descLower.includes("precision rifle")) return 'Sniper';
    if (descLower.includes("stealth") || descLower.includes("cloak") || descLower.includes("infiltrator")) return 'Infiltrator';
    if (descLower.includes("artillery") || descLower.includes("bombardment") || descLower.includes("missiles")) return 'Artillery';
    if (descLower.includes("support") || descLower.includes("repair") || descLower.includes("shielding allies")) return 'Support';
    return 'Versatile Frame';
};


export function ForgeForm({ onMechaGenerated }: ForgeFormProps) {
  const [isForging, startForgingTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const { user, vsdLiteBalance, spendVsdLite } = useAuth();

  const form = useForm<ForgeFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      designPrompt: '',
      botName: '',
      formFactor: 'Any',
      primaryWeapon: 'Any',
      secondaryFeature: 'Any',
      aestheticStyle: 'GITS Style'
    },
  });

  const onSubmit: SubmitHandler<ForgeFormValues> = async (data) => {
    setError(null);
    if (!user) {
      toast({ variant: "destructive", title: "Authentication Required", description: "Please sign in to forge a Mecha." });
      setError("Authentication Required. Please sign in.");
      return;
    }

    if (vsdLiteBalance < CUSTOM_FORGE_COST) {
      toast({ variant: "destructive", title: "Insufficient VSD Lite", description: `You need ${CUSTOM_FORGE_COST} VSD Lite to custom forge a Mecha. Your balance: ${vsdLiteBalance}.` });
      setError(`Insufficient VSD Lite. Required: ${CUSTOM_FORGE_COST}, Available: ${vsdLiteBalance}.`);
      return;
    }

    const combinedInput = `${data.designPrompt.toLowerCase()} ${data.botName?.toLowerCase() || ''}`;
    const foundKeyword = forbiddenKeywords.find(keyword => combinedInput.includes(keyword));

    if (foundKeyword) {
        toast({
            variant: "destructive",
            title: "Originality Check",
            description: `Your prompt contains the term "${foundKeyword}". Please use original ideas and avoid copyrighted names.`,
            duration: 7000,
        });
        setError(`Please remove copyrighted terms like "${foundKeyword}" from your prompt and try again.`);
        return;
    }

    startForgingTransition(async () => {
      try {
        const spent = await spendVsdLite(CUSTOM_FORGE_COST);
        if (!spent) {
          setError("Failed to process VSD Lite transaction.");
          return;
        }

        // Convert form data into a natural language sentence.
        let structuredPrompt = `A Mecha with the following core idea: "${data.designPrompt}".`;
        if (data.formFactor !== 'Any') {
          structuredPrompt += ` It should be a ${data.formFactor.toLowerCase()} model.`;
        }
        if (data.primaryWeapon !== 'Any') {
          structuredPrompt += ` Its primary weapon system is based around ${data.primaryWeapon}.`;
        }
        if (data.secondaryFeature !== 'Any') {
          structuredPrompt += ` A notable special feature is its ${data.secondaryFeature}.`;
        }
        structuredPrompt += ` The overall aesthetic should be: ${data.aestheticStyle}.`;


        const input: GenerateMechaBotInput = {
          designPrompt: structuredPrompt,
          botName: data.botName || undefined
        };

        const result: FlowOutput = await generateMechaDesign(input);

        if (!result.description) {
            throw new Error("AI failed to generate a description, which is required for Mecha creation. Please try a different prompt.");
        }

        const mechaId = `mecha-${uuidv4()}`;
        const rarity = determineRarityFromAI(result.description, result.designPhilosophy);
        const coreClass = assignCoreClassFromAI(result.description);

        const newMechaData: Omit<Mecha, 'createdAt' | 'updatedAt'> = {
          id: mechaId,
          name: result.botName,
          coreClass: coreClass,
          rarity: rarity,
          description: result.description,
          backstory: result.backstory,
          designPhilosophy: result.designPhilosophy,
          imageUrl: result.botImage,
          actionVideoUrl: result.actionVideoUrl,
          qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::${mechaId}`,
          stats: {
            power: 50 + (rarity === 'Epic' ? 10 : rarity === 'Legendary' ? 20 : 0),
            armor: 50 + (rarity === 'Epic' ? 10 : rarity === 'Legendary' ? 20 : 0),
            speed: 50,
            syncRate: 50,
            luck: 50,
          },
          marketValue: getInitialMarketValueByRarity(rarity),
          battleHistory: [],
          userId: user.uid,
          pilotIds: [],
          pilots: [],
          forgeMethod: 'custom', // Add forge method
        };

        const mechaToSave = {
          ...newMechaData,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };

        const mechaDocRef = doc(db, MECHA_COLLECTION_NAME, mechaId);
        await setDoc(mechaDocRef, mechaToSave);
        
        await logRevenueEvent({
            userId: user.uid,
            eventType: 'custom_forge',
            amount: CUSTOM_FORGE_COST,
            details: `Mecha: ${newMechaData.name} (${newMechaData.id})`,
        });

        localStorage.setItem(LAST_FORGED_MECHA_KEY, JSON.stringify(newMechaData));
        let recentlyForged: Mecha[] = [];
        const storedRecentlyRaw = localStorage.getItem(RECENTLY_FORGED_MECHAS_KEY);
        if (storedRecentlyRaw) {
          try { recentlyForged = JSON.parse(storedRecentlyRaw); } catch (e) { /* ignore */ }
        }
        recentlyForged.unshift(newMechaData as Mecha);
        localStorage.setItem(RECENTLY_FORGED_MECHAS_KEY, JSON.stringify(recentlyForged.slice(0, MAX_RECENT_FORGED_LOG)));

        if (['Epic', 'Legendary', 'Mythic', 'Oni', "Founder's Legacy"].includes(newMechaData.rarity)) {
            localStorage.setItem('preferredMechaTokenIcon', JSON.stringify({ imageUrl: newMechaData.imageUrl, name: newMechaData.name }));
        }
        
        onMechaGenerated(newMechaData as Mecha);
        toast({
          title: "Mecha Forged & Saved to Cloud!",
          description: `${newMechaData.name} (${newMechaData.rarity} ${newMechaData.coreClass}) has been brought online. ${CUSTOM_FORGE_COST} VSD Lite spent.`,
        });
        form.reset();
      } catch (err) {
        const errorMessage = (err instanceof Error) ? err.message : "An unknown error occurred during forging.";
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
          Design your Mecha by providing a detailed description to the AI. Cost: 
          <span className="font-bold text-accent text-lg ml-1 flex items-center gap-1">
            {CUSTOM_FORGE_COST}
            <Image src="https://i.ibb.co/Kpg55CcY/Adobe-Express-20250422-1254090-1.png" alt="VSD Token" width={20} height={20} className="h-5 w-5 rounded-full" data-ai-hint="token currency"/>
            VSD Lite
          </span>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <Label htmlFor="botName">Mecha Name (Optional)</Label>
              <Input
                id="botName"
                placeholder="e.g., Azure Dragoon, Obsidian Guard"
                {...form.register('botName')}
                disabled={isForging || !user}
              />
              <p className="text-xs text-muted-foreground mt-1">If left blank, the AI will generate a name.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="formFactor"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Form Factor</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger><SelectValue placeholder="Select Form" /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Any">Any (AI's Choice)</SelectItem>
                        <SelectItem value="Humanoid">Humanoid (Bipedal)</SelectItem>
                        <SelectItem value="Quadruped">Quadruped (Four-legged)</SelectItem>
                        <SelectItem value="Vehicular">Vehicular (Tank/Car Base)</SelectItem>
                        <SelectItem value="Avian">Avian (Bird-like/Flying)</SelectItem>
                        <SelectItem value="Insectoid">Insectoid</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="primaryWeapon"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Primary Weapon System</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                       <FormControl>
                        <SelectTrigger><SelectValue placeholder="Select Weapon" /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Any">Any (AI's Choice)</SelectItem>
                        <SelectItem value="Energy Cannon">Energy Cannon</SelectItem>
                        <SelectItem value="Blade Weapons">Blade Weapons</SelectItem>
                        <SelectItem value="Missile Pods">Missile Pods</SelectItem>
                        <SelectItem value="Railgun">Railgun</SelectItem>
                        <SelectItem value="Explosives">Explosives Expert</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
            </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                    control={form.control}
                    name="secondaryFeature"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Special Feature</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select Feature" /></SelectTrigger>
                          </FormControl>
                        <SelectContent>
                            <SelectItem value="Any">Any (AI's Choice)</SelectItem>
                            <SelectItem value="Energy Shield">Energy Shield</SelectItem>
                            <SelectItem value="Stealth System">Stealth System</SelectItem>
                            <SelectItem value="Repair Drones">Repair Drones</SelectItem>
                            <SelectItem value="Jump Jets">Jump Jets</SelectItem>
                        </SelectContent>
                        </Select>
                    </FormItem>
                    )}
                />
                 <FormField
                  control={form.control}
                  name="aestheticStyle"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Aesthetic Style</FormLabel>
                       <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          className="flex flex-col space-y-1 mt-2"
                        >
                          <FormItem className="flex items-center space-x-3 space-y-0">
                            <FormControl><RadioGroupItem value="GITS Style" /></FormControl>
                            <FormLabel className="font-normal">GITS / Cyberpunk</FormLabel>
                          </FormItem>
                          <FormItem className="flex items-center space-x-3 space-y-0">
                             <FormControl><RadioGroupItem value="Sleek & Polished" /></FormControl>
                            <FormLabel className="font-normal">Sleek & Polished</FormLabel>
                          </FormItem>
                          <FormItem className="flex items-center space-x-3 space-y-0">
                            <FormControl><RadioGroupItem value="Rugged & Battle-Worn" /></FormControl>
                            <FormLabel className="font-normal">Rugged & Battle-Worn</FormLabel>
                          </FormItem>
                        </RadioGroup>
                      </FormControl>
                    </FormItem>
                  )}
                />
            </div>

            <div>
              <Label htmlFor="designPrompt" className="text-lg font-medium">Core Design Prompt</Label>
              <p className="text-sm text-muted-foreground mb-2">
                Add your detailed text prompt here. Mention specific visual details, colors, textures, or any unique ideas not covered by the options above.
              </p>
              <Textarea
                id="designPrompt"
                placeholder="e.g., A Mecha with polished chrome plating, glowing blue energy conduits, and sponsor decals for 'Trident Corp'."
                {...form.register('designPrompt')}
                className="min-h-[120px] text-base"
                disabled={isForging || !user}
              />
              <FormMessage>{form.formState.errors.designPrompt?.message}</FormMessage>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-sm text-destructive p-3 bg-destructive/10 rounded-md">
                <AlertTriangle className="h-5 w-5" />
                <p>{error}</p>
              </div>
            )}
            {!user && (
              <div className="flex items-center gap-2 text-sm text-orange-500 p-3 bg-orange-500/10 rounded-md border border-orange-500/30">
                <AlertTriangle className="h-5 w-5" />
                <p>Please sign in to use the Custom Forge.</p>
              </div>
            )}

            <Button type="submit" className="w-full text-lg py-6 bg-primary hover:bg-primary/90" disabled={isForging || !user}>
              <Sparkles className="mr-2 h-6 w-6" />
              {isForging ? 'Forging...' : `Forge for ${CUSTOM_FORGE_COST}`}
              <Image src="https://i.ibb.co/Kpg55CcY/Adobe-Express-20250422-1254090-1.png" alt="VSD Token" width={24} height={24} className="ml-2 h-6 w-6 rounded-full" data-ai-hint="token currency" />
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

    