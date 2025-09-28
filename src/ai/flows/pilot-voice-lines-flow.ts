
'use server';
/**
 * @fileOverview A Genkit flow for generating a custom narrative (as text) for Mecha Soul Pilots,
 * and converting it to audio using Google's TTS model.
 *
 * @exports generatePilotVoiceLines - An async function to generate a custom narrative and audio for a Pilot.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { type PilotSex, type Species, PilotVoiceLinesInputSchema, PilotVoiceLinesOutputSchema } from '@/lib/types';
import { generateAudioFromText } from './google-tts-helpers';


const PilotNarrativeTextOutputSchema = z.object({
    narrativeText: z.string().describe("A short, engaging narrative or monologue from the pilot's perspective (30-60 words)."),
    commsEffectDescription: z.string().describe("A brief description of a suitable communications sound effect for this pilot (e.g., 'Slight static, clear channel', 'AI voice filter, synthesized tones', 'Alien clicks, translated')."),
});

export async function generatePilotVoiceLines(input: z.infer<typeof PilotVoiceLinesInputSchema>): Promise<z.infer<typeof PilotVoiceLinesOutputSchema>> {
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

IMPORTANT: Do not wrap your response in JSON or markdown. Return only the raw text for the narrative and comms effect description.
`
});

// Google Prebuilt Voice Names - Validated List from Error Message
const femaleVoices = ['achird', 'algieba', 'aoede', 'autonoe', 'callirrhoe', 'despina', 'erinome', 'laomedeia', 'leda', 'pulcherrima', 'sadaltager', 'scheda', 'umbriel', 'vindemiatrix', 'zaniah'];
const maleVoices = ['alnilam', 'charon', 'enceladus', 'fenrir', 'gacrux', 'iapetus', 'orus', 'puck', 'rasalgethi', 'sulafat', 'zubenelgenubi'];
const neutralVoices = ['algenib'];

// Helper function to get a random voice from a list
const getVoiceName = (voices: string[]): string => {
    return voices[Math.floor(Math.random() * voices.length)];
};

const getPilotVoice = (species: Species, sex: PilotSex, description: string): string => {
    if (sex === 'Female') {
        return getVoiceName(femaleVoices);
    }
    if (sex === 'Male') {
        return getVoiceName(maleVoices);
    }
    // For AI, Non-binary, or Unspecified, prefer neutral voices but allow fallbacks.
    if (species === 'AI Construct' || sex === 'Non-binary' || sex === 'Unspecified') {
        if (Math.random() < 0.7) { // 70% chance for a neutral voice if available
            return getVoiceName(neutralVoices);
        }
    }
    
    // Fallback logic for Human/Alien Humanoid if sex is Non-binary/Unspecified, or for AI constructs not getting a neutral voice
    const lowerDescription = (description || '').toLowerCase();
    if (lowerDescription.includes('female') || lowerDescription.includes('woman') || lowerDescription.includes('her')) {
         return getVoiceName(femaleVoices);
    }
    if (lowerDescription.includes('male') || lowerDescription.includes('man') || lowerDescription.includes('him')) {
         return getVoiceName(maleVoices);
    }

    // Final fallback: if sex is Non-binary/Unspecified or no gendered words are found, pick from any voice.
    const allVoices = [...femaleVoices, ...maleVoices, ...neutralVoices];
    return getVoiceName(allVoices);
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
    const voice = getPilotVoice(input.pilotSpecies, input.pilotSex, input.pilotDescription);
    try {
        const audioResult = await generateAudioFromText({ text: textOutput.narrativeText, voice: voice });
        console.log('[PILOT VOICE GEN - AI] Audio synthesis successful using voice:', voice);
        
        return {
            pilotNarrativeAudioUrl: audioResult.audioDataUri,
            commsEffectDescription: textOutput.commsEffectDescription,
        };

    } catch (error) {
        console.error(`[PILOT VOICE GEN - AI] Audio synthesis failed with voice '${voice}':`, error);
        // Re-throw the error to be handled by the caller, preventing invalid data from being returned.
        throw new Error(`Failed to generate audio for pilot narrative. Details: ${(error as Error).message}`);
    }
  }
);

    
