
'use server';
/**
 * @fileOverview A flow for "generating" Pilot characters for Mecha Soul. (AI REMOVED - Placeholder Data)
 *
 * - generatePilotCharacter - An async function that handles the Pilot "generation" process.
 * - PilotGenerationInput (imported from types) - The input type for the generatePilotCharacter function.
 * - PilotGenerationOutput (imported from types) - The return type for the generatePilotCharacter function.
 */

import {z} from 'genkit';
import type { PilotGenerationInput as PilotGenInputType, PilotGenerationOutput as PilotGenOutputType, PilotGenerationInput, Species } from '@/lib/types';
import { SpeciesEnum } from '@/lib/types';

// Output schema still needs to match what UI expects for Pilot structure, but filled with placeholders
const PilotOutputSchema = z.object({
  name: z.string().describe('The full name of the pilot.'),
  species: SpeciesEnum.describe('The species of the pilot (Human, Alien Humanoid, or AI Construct).'),
  avatarUrl: z.string().url().optional().describe('A public HTTPS URL to a placeholder portrait image of the Pilot.'),
  backstory: z.string().optional().describe('A brief placeholder backstory or biographical information for the pilot.'),
  pronouns: z.string().optional().describe('The pronouns the pilot uses (e.g., She/Her, They/Them, He/Him, It/Its).'),
  pilotTrait: z.string().describe('A key placeholder trait or specialization of the pilot.'),
});
// No need to re-export PilotGenerationOutput, it's imported from types.ts

export async function generatePilotCharacter(input: PilotGenInputType): Promise<PilotGenOutputType> {
  console.log('[PILOT GEN - NO AI] Received input:', input);

  let chosenSpecies: Species;
  if (input.speciesPreference === 'Any' || !input.speciesPreference) {
    const speciesOptions: Species[] = ['Human', 'Alien Humanoid', 'AI Construct'];
    chosenSpecies = speciesOptions[Math.floor(Math.random() * speciesOptions.length)];
  } else {
    chosenSpecies = input.speciesPreference as Species;
  }
  
  const pilotName = input.pilotNameSuggestion || `${chosenSpecies} Pilot ${Math.floor(Math.random() * 1000)}`;

  // Return placeholder data conforming to PilotGenerationOutput
  const placeholderPilot: PilotGenOutputType = {
    name: pilotName,
    species: chosenSpecies,
    avatarUrl: 'https://placehold.co/300x375.png', // Standard placeholder
    backstory: "A skilled pilot with a default backstory. AI systems for detailed generation are currently offline.",
    pronouns: (chosenSpecies === 'AI Construct' ? 'It/Its' : 'They/Them'),
    pilotTrait: "Adaptable Tactician (Default Trait - AI Offline)",
  };

  // Firestore saving is removed as per "remove all AI integration"
  // if (adminDb) { ... }

  return placeholderPilot;
}
