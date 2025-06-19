
"use client";

import { useState, useTransition } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, UserPlus, AlertTriangle, Sparkles } from 'lucide-react';
import { generatePilot } from '@/lib/actions';
import type { Pilot, PilotGenerationInput, PilotGenerationOutput, Species, PilotSex, StatBoostType } from '@/lib/types';
import { PilotSexEnum } from '@/lib/types';
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import Image from 'next/image';

const formSchema = z.object({
  pilotDescription: z.string().min(10, "Description must be at least 10 characters.").max(500, "Description cannot exceed 500 characters."),
  pilotNameSuggestion: z.string().optional(),
  speciesPreference: z.enum(['Human', 'Alien Humanoid', 'AI Construct', 'Any']).default('Any'),
  sexPreference: z.enum([...PilotSexEnum.options, 'Any']).default('Any'),
});

type CustomPilotForgeFormValues = z.infer<typeof formSchema>;

interface CustomPilotForgeFormProps {
  onPilotGenerated: (pilot: Pilot) => void;
}

const RECENTLY_FORGED_PILOTS_KEY = 'recentlyForgedPilots';
const ALL_PILOTS_STORAGE_KEY = 'mechasoul_allPilots';
const LAST_FORGED_PILOT_KEY = 'lastForgedPilot';
const MAX_RECENT_PILOTS_LOG = 15;

const upsertItemInList = <T extends { id: string }>(item: T, list: T[]): T[] => {
  const existingIndex = list.findIndex(i => i.id === item.id);
  if (existingIndex > -1) {
    list[existingIndex] = item;
  } else {
    list.unshift(item);
  }
  return list;
};

export function CustomPilotForgeForm({ onPilotGenerated }: CustomPilotForgeFormProps) {
  const [isForging, startForgingTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<CustomPilotForgeFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      pilotDescription: '',
      pilotNameSuggestion: '',
      speciesPreference: 'Any',
      sexPreference: 'Any',
    },
  });

  const onSubmit: SubmitHandler<CustomPilotForgeFormValues> = async (data) => {
    setError(null);
    startForgingTransition(async () => {
      try {
        const inputData: PilotGenerationInput = {
          pilotDescription: data.pilotDescription,
          pilotNameSuggestion: data.pilotNameSuggestion,
          speciesPreference: data.speciesPreference as Species | 'Any',
          sexPreference: data.sexPreference as PilotSex | 'Any',
        };

        const result: PilotGenerationOutput = await generatePilot(inputData);

        const pilotId = `pilot-${Date.now().toString()}-${Math.random().toString(36).substring(2, 7)}`;
        const newPilot: Pilot = {
          id: pilotId,
          name: result.name,
          species: result.species,
          sex: result.sex,
          avatarUrl: result.avatarUrl,
          backstory: result.backstory,
          pronouns: result.pronouns,
          pilotTrait: result.pilotTrait,
          boostType: result.boostType || 'None',
          boostAmount: result.boostAmount || 0,
          assignedMechaId: null,
          lastPilotedTimestamp: null,
          lastPilotedMechaId: null,
        };

        localStorage.setItem(LAST_FORGED_PILOT_KEY, JSON.stringify(newPilot));

        let allPilots: Pilot[] = [];
        const storedAllPilotsRaw = localStorage.getItem(ALL_PILOTS_STORAGE_KEY);
        if (storedAllPilotsRaw) {
          try { allPilots = JSON.parse(storedAllPilotsRaw); } catch (e) { console.error("Error parsing allPilots", e); }
        }
        allPilots = upsertItemInList(newPilot, allPilots);
        localStorage.setItem(ALL_PILOTS_STORAGE_KEY, JSON.stringify(allPilots));

        let recentlyForged: Pilot[] = [];
        const storedRecentlyRaw = localStorage.getItem(RECENTLY_FORGED_PILOTS_KEY);
        if (storedRecentlyRaw) {
          try { recentlyForged = JSON.parse(storedRecentlyRaw); } catch (e) { console.error("Error parsing recentlyForgedPilots", e); }
        }
        recentlyForged = upsertItemInList(newPilot, recentlyForged);
        const trimmedRecentlyForged = recentlyForged.slice(0, MAX_RECENT_PILOTS_LOG);
        localStorage.setItem(RECENTLY_FORGED_PILOTS_KEY, JSON.stringify(trimmedRecentlyForged));


        onPilotGenerated(newPilot);
        toast({
          title: "Pilot Designed Successfully!",
          description: `${newPilot.name} (${newPilot.sex} ${newPilot.species}) is ready. Boost: ${newPilot.boostType !== 'None' ? '+' + newPilot.boostAmount + ' ' + newPilot.boostType : 'None'}`,
        });
        form.reset();
      } catch (err) {
        const errorMessage = (err as Error).message || "An unknown error occurred during pilot design.";
        setError(errorMessage);
        toast({
          variant: "destructive",
          title: "Pilot Design Failed",
          description: errorMessage,
        });
      }
    });
  };

  return (
    <Card className="bg-card/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="font-headline text-2xl flex items-center"><UserPlus className="mr-2 h-6 w-6 text-accent" />Custom Pilot Design</CardTitle>
        <CardDescription>
          Provide a detailed profile for the AI to design your unique pilot, including their specialized trait and potential stat boost. Cost: <span className="font-bold text-accent">3 VSD</span>.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <Label htmlFor="pilotNameSuggestion">Name Suggestion (Optional)</Label>
            <Input
              id="pilotNameSuggestion"
              placeholder="e.g., Captain Eva 'Nova' Rostova"
              {...form.register('pilotNameSuggestion')}
              disabled={isForging}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="speciesPreference">Species Preference</Label>
              <Select
                value={form.watch('speciesPreference')}
                onValueChange={(value) => form.setValue('speciesPreference', value as CustomPilotForgeFormValues['speciesPreference'])}
                disabled={isForging}
              >
                <SelectTrigger id="speciesPreference">
                  <SelectValue placeholder="Select Species" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Any">Any (Let AI Choose)</SelectItem>
                  <SelectItem value="Human">Human</SelectItem>
                  <SelectItem value="Alien Humanoid">Alien Humanoid</SelectItem>
                  <SelectItem value="AI Construct">AI Construct</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="sexPreference">Sex/Gender Preference</Label>
              <Select
                value={form.watch('sexPreference')}
                onValueChange={(value) => form.setValue('sexPreference', value as CustomPilotForgeFormValues['sexPreference'])}
                disabled={isForging}
              >
                <SelectTrigger id="sexPreference">
                  <SelectValue placeholder="Select Sex/Gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Any">Any (Let AI Choose)</SelectItem>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                  <SelectItem value="Non-binary">Non-binary</SelectItem>
                  <SelectItem value="Unspecified">Unspecified</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="pilotDescription">Pilot Profile & Persona</Label>
            <p className="text-sm text-muted-foreground mb-2">
              Describe your pilot's appearance, personality, background, or any key characteristics. The AI will use this to craft their full profile, trait, and stat boost.
            </p>
            <Textarea
              id="pilotDescription"
              placeholder="e.g., A stoic veteran Human pilot with cybernetic eyes, known for her calm under pressure and unmatched tactical skills. Prefers long-range engagements and specializes in enhancing Mecha Armor."
              {...form.register('pilotDescription')}
              className="min-h-[120px] text-base"
              disabled={isForging}
            />
            {form.formState.errors.pilotDescription && (
              <p className="text-sm text-destructive mt-1">{form.formState.errors.pilotDescription.message}</p>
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
            Design Pilot
            <Image src="https://indiemedia.llc/vsdlogo.jpg" alt="VSD Token" width={20} height={20} className="ml-2 h-5 w-5" data-ai-hint="token currency" />
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
