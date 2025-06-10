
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
import { generatePilot } from '@/lib/actions'; // This will now call the non-AI version
import type { Pilot, PilotGenerationInput, PilotGenerationOutput, Species } from '@/lib/types';
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import Image from 'next/image';

const formSchema = z.object({
  pilotDescription: z.string().min(5, "Description must be at least 5 characters.").max(500, "Description cannot exceed 500 characters."), // Reduced min length
  pilotNameSuggestion: z.string().optional(),
  speciesPreference: z.enum(['Human', 'Alien Humanoid', 'AI Construct', 'Any']).default('Any'),
});

type CustomPilotForgeFormValues = z.infer<typeof formSchema>;

interface CustomPilotForgeFormProps {
  onPilotGenerated: (pilot: Pilot) => void;
}

const MAX_RECENT_PILOTS_LOG = 15;

export function CustomPilotForgeForm({ onPilotGenerated }: CustomPilotForgeFormProps) {
  const [isForging, startForgingTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<CustomPilotForgeFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      pilotDescription: '', // User can still type, but it won't heavily influence outcome
      pilotNameSuggestion: '',
      speciesPreference: 'Any',
    },
  });

  const onSubmit: SubmitHandler<CustomPilotForgeFormValues> = async (data) => {
    setError(null);
    startForgingTransition(async () => {
      try {
        const inputData: PilotGenerationInput = {
          pilotDescription: data.pilotDescription, // Prompt is passed but non-AI flow won't use it for generation
          pilotNameSuggestion: data.pilotNameSuggestion,
          speciesPreference: data.speciesPreference as Species | 'Any',
        };
        // Calls the action, which now routes to a non-AI placeholder generator
        const result: PilotGenerationOutput = await generatePilot(inputData);
        
        const pilotId = `placeholder-pilot-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        const newPilot: Pilot = {
          id: pilotId,
          ...result, // Result from non-AI flow will contain placeholder data
          // voiceLines initially undefined
        };
        
        let currentRecentlyForged: Pilot[] = [];
        const storedRecently = localStorage.getItem('recentlyForgedPilots');
        if (storedRecently) {
          try {
            currentRecentlyForged = JSON.parse(storedRecently) as Pilot[];
          } catch (e) { console.error("Error parsing recentlyForgedPilots from localStorage", e); }
        }
        currentRecentlyForged.unshift(newPilot);
        const uniqueRecentlyForged = currentRecentlyForged.filter((pilot, index, self) =>
          index === self.findIndex((p) => p.id === pilot.id)
        );
        const trimmedRecentlyForged = uniqueRecentlyForged.slice(0, MAX_RECENT_PILOTS_LOG);
        localStorage.setItem('recentlyForgedPilots', JSON.stringify(trimmedRecentlyForged));
        localStorage.setItem('lastForgedPilot', JSON.stringify(newPilot));

        onPilotGenerated(newPilot);
        toast({
          title: "Placeholder Pilot Recruited!",
          description: `${newPilot.name} the ${newPilot.species} is ready for assignment. AI custom generation is offline.`,
        });
        form.reset();
      } catch (err) {
        const errorMessage = (err as Error).message || "An unknown error occurred.";
        setError(errorMessage);
        toast({
          variant: "destructive",
          title: "Pilot Recruitment Failed",
          description: errorMessage,
        });
      }
    });
  };

  return (
    <Card className="bg-card/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="font-headline text-2xl flex items-center"><UserPlus className="mr-2 h-6 w-6 text-accent" />Custom Pilot Design (AI Offline)</CardTitle>
        <CardDescription>
          Describe your pilot. (AI generation is offline, placeholder will be used). Cost: <span className="font-bold text-accent">1 VSD</span> (Reduced).
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <Label htmlFor="pilotNameSuggestion">Name Suggestion (Optional)</Label>
            <Input
              id="pilotNameSuggestion"
              placeholder="e.g., Placeholder Pilot 007"
              {...form.register('pilotNameSuggestion')}
              disabled={isForging}
            />
          </div>

          <div>
            <Label htmlFor="speciesPreference">Species Preference</Label>
            <Select
              defaultValue="Any"
              onValueChange={(value) => form.setValue('speciesPreference', value as CustomPilotForgeFormValues['speciesPreference'])}
              disabled={isForging}
            >
              <SelectTrigger id="speciesPreference">
                <SelectValue placeholder="Select Species" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Any">Any</SelectItem>
                <SelectItem value="Human">Human</SelectItem>
                <SelectItem value="Alien Humanoid">Alien Humanoid</SelectItem>
                <SelectItem value="AI Construct">AI Construct</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="pilotDescription">Pilot Profile Notes (AI Offline)</Label>
            <p className="text-sm text-muted-foreground mb-2">
              Your notes for the pilot's appearance, personality, etc. (AI custom generation is offline, a placeholder Pilot will be created).
            </p>
            <Textarea
              id="pilotDescription"
              placeholder="e.g., Intended to be a calm and strategic leader..."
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
            Recruit Placeholder Pilot
            <Image src="https://indiemedia.llc/vsdlogo.jpg" alt="VSD Token" width={20} height={20} className="ml-2 h-5 w-5" data-ai-hint="token currency" />
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
