
'use server';
/**
 * @fileOverview A Genkit flow for generating a custom narrative (as text) for Mecha Soul Pilots,
 * and converting it to audio using ElevenLabs.
 *
 * @exports generatePilotVoiceLines - An async function to generate a custom narrative and audio for a Pilot.
 * @exports PilotVoiceLinesInput - The input type for the generatePilotVoiceLines function.
 * @exports PilotVoiceLinesOutput - The output type, containing narrative audio data URI and text.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { generateAudioFromText } from './elevenlabs-helpers';
import { SpeciesEnum, PilotSexEnum, type PilotSex } from '@/lib/types';

const PilotVoiceLinesInputSchema = z.object({
  pilotName: z.string().describe('The name of the pilot.'),
  pilotSpecies: SpeciesEnum.describe('The species of the pilot.'),
  pilotSex: PilotSexEnum.describe("The sex/gender of the pilot, used for voice selection."),
  pilotDescription: z.string().describe('A brief description or backstory of the pilot to inspire the narrative.'),
});
export type PilotVoiceLinesInput = z.infer<typeof PilotVoiceLinesInputSchema>;

const PilotNarrativeTextOutputSchema = z.object({
    narrativeText: z.string().describe("A short, engaging narrative or monologue from the pilot's perspective (30-60 words)."),
    commsEffectDescription: z.string().describe("A brief description of a suitable communications sound effect for this pilot (e.g., 'Slight static, clear channel', 'AI voice filter, synthesized tones', 'Alien clicks, translated')."),
});

// Output type matches PilotVoiceLinesOutput in src/lib/types.ts
const PilotVoiceLinesOutputSchema = z.object({
  pilotNarrativeAudioUrl: z.string().url().describe("Data URI for pilot narrative audio."),
  commsEffectDescription: z.string().describe("Textual description of the suggested comms effect."),
});
export type PilotVoiceLinesOutput = z.infer<typeof PilotVoiceLinesOutputSchema>;


export async function generatePilotVoiceLines(input: PilotVoiceLinesInput): Promise<PilotVoiceLinesOutput> {
  return pilotNarrativeFlow(input);
}

const pilotNarrativePrompt = ai.definePrompt({
    name: 'pilotNarrativePrompt',
    input: {schema: PilotVoiceLinesInputSchema},
    output: {schema: PilotNarrativeTextOutputSchema},
    prompt: `You are a writer for the game MechaSoul: HyperForge Protocol.
Create a short, first-person narrative monologue (30-60 words) for a pilot, and suggest a comms audio effect.

Pilot Name: {{{pilotName}}}
Pilot Species: {{{pilotSpecies}}}
Pilot Sex/Gender: {{{pilotSex}}}
Pilot Description/Backstory: {{{pilotDescription}}}

Based on these details:
1.  Narrative Text: Write a short monologue that reflects the pilot's personality, motivations, or a glimpse into their thoughts. It should sound like something they might say over comms or to themselves.
2.  Comms Effect Description: Briefly describe a fitting communications sound effect for this pilot (e.g., "Clear channel, professional tone", "Slightly distorted, battle-worn", "Synthesized voice with a hint of echo", "Alien dialect with subtle clicks, translated overlay").
`
});

// ElevenLabs Voice IDs - Examples (You should pick voices you like from their library)
const femaleVoices = ['21m00Tcm4TlvDq8ikWAM', 'EXhP12tA77t1jZAR6zO9', 'oWAxZDx3wV2R8Xy9V0L5']; // Rachel, Nicole, Lily
const maleVoices = ['pNInz6obpgDQGcFmaJgB', 'SOg6s71NGE2mUCvMXBa1', 'N2lVS1w4EtoT3dr4eOWO']; // Adam, Adam (deep), Fin
const neutralVoices = [' رسميMOlV273m9p5uATR9', 'JBFqnCBsd6RMkjVDRZzb']; // Glinda, Dorothy (can be robotic/neutral)

const getPilotVoiceId = (species: Species, sex: PilotSex, description: string): string => {
    // Prioritize explicit sex designation for voice choice, regardless of species.
    if (sex === 'Female') {
        return femaleVoices[Math.floor(Math.random() * femaleVoices.length)];
    }
    if (sex === 'Male') {
        return maleVoices[Math.floor(Math.random() * maleVoices.length)];
    }

    // If sex is 'Non-binary' or 'Unspecified':
    if (species === 'AI Construct') {
        // For AI Constructs that are Non-binary or Unspecified, use neutral voices.
        return neutralVoices[Math.floor(Math.random() * neutralVoices.length)];
    }

    // For Human or Alien Humanoid pilots with Non-binary or Unspecified sex,
    // try to infer from description.
    const lowerDescription = description.toLowerCase();
    if (lowerDescription.includes('female') || lowerDescription.includes('woman') || lowerDescription.includes('her')) {
         return femaleVoices[Math.floor(Math.random() * femaleVoices.length)];
    }
    if (lowerDescription.includes('male') || lowerDescription.includes('man') || lowerDescription.includes('him')) {
         return maleVoices[Math.floor(Math.random() * maleVoices.length)];
    }
    
    // Default fallback if no other criteria met (e.g., Non-binary Human/Alien with no clear gendered terms in description).
    // This list includes neutral voices that might fit some non-binary presentations.
    const allNonSpecificVoices = [...femaleVoices, ...maleVoices, ...neutralVoices];
    return allNonSpecificVoices[Math.floor(Math.random() * allNonSpecificVoices.length)];
};


const pilotNarrativeFlow = ai.defineFlow(
  {
    name: 'pilotNarrativeFlow',
    inputSchema: PilotVoiceLinesInputSchema,
    outputSchema: PilotVoiceLinesOutputSchema,
  },
  async (input) => {
    console.log('[PILOT VOICE GEN - AI] Narrative generation called with input:', input);
    
    // 1. Generate narrative text and comms effect description
    const { output: textOutput } = await pilotNarrativePrompt(input);
    if (!textOutput) {
      throw new Error('Failed to generate pilot narrative text.');
    }
    console.log('[PILOT VOICE GEN - AI] Generated text:', textOutput);

    // 2. Synthesize audio for the narrative
    const voiceId = getPilotVoiceId(input.pilotSpecies, input.pilotSex, input.pilotDescription);
    let narrativeAudioUrl = '';
    try {
        const audioResult = await generateAudioFromText({ text: textOutput.narrativeText, voiceId: voiceId });
        narrativeAudioUrl = audioResult.audioDataUri;
        console.log('[PILOT VOICE GEN - AI] Audio synthesis successful using voice ID:', voiceId);
    } catch (error) {
        console.error('[PILOT VOICE GEN - AI] Audio synthesis failed:', error);
        // Keep narrativeAudioUrl as empty string (placeholder)
    }

    return {
      pilotNarrativeAudioUrl: narrativeAudioUrl,
      commsEffectDescription: textOutput.commsEffectDescription,
    };
  }
);
