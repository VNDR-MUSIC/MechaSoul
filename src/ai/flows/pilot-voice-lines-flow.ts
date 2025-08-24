
'use server';
/**
 * @fileOverview A Genkit flow for generating a custom narrative (as text) for Mecha Soul Pilots,
 * and converting it to audio using Google's TTS model.
 *
 * @exports generatePilotVoiceLines - An async function to generate a custom narrative and audio for a Pilot.
 * @exports PilotVoiceLinesInput - The input type for the generatePilotVoiceLines function.
 * @exports PilotVoiceLinesOutput - The output type, containing narrative audio data URI and text.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { generateAudioFromText } from './google-tts-helpers';
import { type PilotSex, type Species } from '@/lib/types';

// Schemas are defined locally now
const SpeciesEnumSchema = z.enum(['Human', 'Alien Humanoid', 'AI Construct']);
const PilotSexEnumSchema = z.enum(['Male', 'Female', 'Non-binary', 'Unspecified']);

const PilotVoiceLinesInputSchema = z.object({
  pilotName: z.string().describe('The name of the pilot.'),
  pilotSpecies: SpeciesEnumSchema.describe('The species of the pilot.'),
  pilotSex: PilotSexEnumSchema.describe("The sex/gender of the pilot, used for voice selection."),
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
    prompt: `You are a writer for the game MechaSoul: HyperForge Protocol. The game features the HyperForge Grand Tournament.
This tournament was founded by the legendary Johnson brothers: Brentwood, Trenton, and Maxwell, who are also the ultimate champions to beat. Their father, Dr. Preston Johnson, was the visionary who inspired it all. Pilots compete for glory, to test their skills, and to challenge these champions.

Create a short, first-person narrative monologue (30-60 words) for a pilot competing in this tournament, and suggest a comms audio effect.

Pilot Name: {{{pilotName}}}
Pilot Species: {{{pilotSpecies}}}
Pilot Sex/Gender: {{{pilotSex}}}
Pilot Description/Backstory: {{{pilotDescription}}}

Based on these details:
1.  Narrative Text: Write a short monologue that reflects the pilot's personality and their perspective on the HyperForge Tournament. It could be about their ambition (e.g., to dethrone a Johnson brother like Brentwood, Trenton, or Maxwell; to prove their Mecha's superiority; to honor Dr. Johnson's vision), their thoughts before a match, or a reflection on the competition. They might even address one of the Johnsons directly (e.g., "Brentwood, your reign ends today!" or "Trenton, I'm coming for that sky title!"). It should sound like something they might say over comms or to themselves during the tournament.
2.  Comms Effect Description: Briefly describe a fitting communications sound effect for this pilot (e.g., "Clear channel, professional tournament broadcast", "Slightly distorted, battle-worn comms from the arena", "Synthesized voice with a hint of echo, focused on strategy", "Alien dialect with subtle clicks, translated overlay, confident in their abilities").
`
});

// Google Prebuilt Voice Names
const femaleVoices = ['Jadis', 'Hesper', 'Keres']; // Example Google voices
const maleVoices = ['Enceladus', 'Hyperion', 'Iapetus']; // Example Google voices
const neutralVoices = ['Algenib', 'Borealis', 'Capella']; // Example Google voices

const getPilotVoiceId = (species: Species, sex: PilotSex, description: string): string => {
    if (sex === 'Female') {
        return femaleVoices[Math.floor(Math.random() * femaleVoices.length)];
    }
    if (sex === 'Male') {
        return maleVoices[Math.floor(Math.random() * maleVoices.length)];
    }

    // Fallbacks if sex is not explicitly 'Male' or 'Female'
    if (species === 'AI Construct' && (sex === 'Non-binary' || sex === 'Unspecified')) {
        return neutralVoices[Math.floor(Math.random() * neutralVoices.length)];
    }

    // Further fallbacks based on description for Human/Alien Humanoid if sex is Non-binary/Unspecified
    const lowerDescription = description.toLowerCase();
    if (lowerDescription.includes('female') || lowerDescription.includes('woman') || lowerDescription.includes('her')) {
         return femaleVoices[Math.floor(Math.random() * femaleVoices.length)];
    }
    if (lowerDescription.includes('male') || lowerDescription.includes('man') || lowerDescription.includes('him')) {
         return maleVoices[Math.floor(Math.random() * maleVoices.length)];
    }
    
    // Final fallback: if sex is Non-binary/Unspecified for Human/Alien Humanoid and description doesn't give clues, pick from any voice.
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
    const voice = getPilotVoiceId(input.pilotSpecies, input.pilotSex, input.pilotDescription);
    let narrativeAudioUrl = '';
    try {
        const audioResult = await generateAudioFromText({ text: textOutput.narrativeText, voice: voice });
        narrativeAudioUrl = audioResult.audioDataUri;
        console.log('[PILOT VOICE GEN - AI] Audio synthesis successful using voice:', voice);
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
