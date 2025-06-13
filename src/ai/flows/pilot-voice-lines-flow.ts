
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
import { SpeciesEnum } from '@/lib/types';

const PilotVoiceLinesInputSchema = z.object({
  pilotName: z.string().describe('The name of the pilot.'),
  pilotSpecies: SpeciesEnum.describe('The species of the pilot.'),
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
Pilot Description/Backstory: {{{pilotDescription}}}

Based on these details:
1.  Narrative Text: Write a short monologue that reflects the pilot's personality, motivations, or a glimpse into their thoughts. It should sound like something they might say over comms or to themselves.
2.  Comms Effect Description: Briefly describe a fitting communications sound effect for this pilot (e.g., "Clear channel, professional tone", "Slightly distorted, battle-worn", "Synthesized voice with a hint of echo", "Alien dialect with subtle clicks, translated overlay").
`
});

// Determine a suitable ElevenLabs voice based on species and description
const getPilotVoiceId = (species: string, description: string): string => {
    const lowerDescription = description.toLowerCase();
    if (species === 'AI Construct') {
        return ' رسميMOlV273m9p5uATR9'; // Example: Glinda (can be robotic/androgynous)
    }
    if (species === 'Alien Humanoid') {
        if (lowerDescription.includes('female') || lowerDescription.includes('woman') || lowerDescription.includes('her')) {
            return 'oWAxZDx3wV2R8Xy9V0L5'; // Example: Lily (can sound ethereal/unique)
        }
        return 'SOg6s71NGE2mUCvMXBa1'; // Example: Adam (deep, can be alien)
    }
    // Human
    if (lowerDescription.includes('female') || lowerDescription.includes('woman') || lowerDescription.includes('her')) {
        return '21m00Tcm4TlvDq8ikWAM'; // Example: Rachel (standard female)
    }
    if (lowerDescription.includes('male') || lowerDescription.includes('man') || lowerDescription.includes('him')) {
         return 'pNInz6obpgDQGcFmaJgB'; // Example: Adam (standard male)
    }
    return 'EXhP12tA77t1jZAR6zO9'; // Example: Nicole (neutral)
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
    const voiceId = getPilotVoiceId(input.pilotSpecies, input.pilotDescription);
    let narrativeAudioUrl = '';
    try {
        const audioResult = await generateAudioFromText({ text: textOutput.narrativeText, voiceId: voiceId });
        narrativeAudioUrl = audioResult.audioDataUri;
        console.log('[PILOT VOICE GEN - AI] Audio synthesis successful.');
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
