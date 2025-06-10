
'use server';
/**
 * @fileOverview A Genkit flow for "generating" a custom narrative (as text) for Mecha Soul Pilots,
 * and "converting" it to audio. (AI REMOVED - Placeholder Data / Feature Offline)
 *
 * @exports generatePilotVoiceLines - An async function to "generate" a custom narrative and audio for a Pilot.
 * @exports PilotVoiceLinesInput - The input type for the generatePilotVoiceLines function.
 * @exports PilotVoiceLinesOutput - The output type, containing placeholder narrative audio data URI and text.
 */

import {z} from 'genkit';
// import { generateAudioFromText } from './elevenlabs-helpers'; // Not used
import { SpeciesEnum } from '@/lib/types';

const PilotVoiceLinesInputSchema = z.object({
  pilotName: z.string().describe('The name of the pilot.'),
  pilotSpecies: SpeciesEnum.describe('The species of the pilot.'),
  pilotDescription: z.string().describe('A brief description or backstory of the pilot. (Currently unused as AI is disabled)'),
});
export type PilotVoiceLinesInput = z.infer<typeof PilotVoiceLinesInputSchema>;

const PilotVoiceLinesOutputSchema = z.object({
  pilotNarrativeAudioUrl: z.string().url().describe("Placeholder data URI for pilot narrative audio."),
  commsEffectDescription: z.string().describe("Placeholder text for comms effect description."),
});
export type PilotVoiceLinesOutput = z.infer<typeof PilotVoiceLinesOutputSchema>;


export async function generatePilotVoiceLines(input: PilotVoiceLinesInput): Promise<PilotVoiceLinesOutput> {
  console.log('[PILOT VOICE GEN - NO AI] Voice generation called. AI features disabled. Returning placeholders.', input);
  
  // Return placeholder data
  return {
    pilotNarrativeAudioUrl: '', // Empty string indicates no audio
    commsEffectDescription: `Comms effect for ${input.pilotName} (${input.pilotSpecies}) - AI Offline.`,
  };
}
