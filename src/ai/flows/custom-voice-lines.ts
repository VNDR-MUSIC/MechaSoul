
'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating custom weapon sound
 * vocalizations (as text) for a Mecha Soul bot and then converting that text to audio
 * using ElevenLabs.
 *
 * @exports generateCustomVoiceLines - An async function to generate weapon SFX and audio for a Mecha.
 * @exports CustomVoiceLinesInput - The input type for the generateCustomVoiceLines function.
 * @exports CustomVoiceLinesOutput - The output type, containing audio data URI and text for weapon SFX.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { generateAudioFromText } from './elevenlabs-helpers'; 

const CustomVoiceLinesInputSchema = z.object({
  mechaDescription: z
    .string()
    .describe('A detailed description of the Mecha to inspire its weapon sound effects.'),
  mechaName: z.string().optional().describe('The name of the Mecha.'),
});
export type CustomVoiceLinesInput = z.infer<typeof CustomVoiceLinesInputSchema>;

const VoiceLineTextOutputSchema = z.object({
  weaponSoundVocalizationText: z.string().describe("Text for a Mecha vocalizing its primary weapon sound (e.g., 'VzzzzT!', 'Clank-Boom!', 'ShhHWWooOM!', 'Pew-Pew!', 'Klang!'). Keep it short, onomatopoeic, and sound like a robot or battle sound effect."),
});

const CustomVoiceLinesOutputSchema = z.object({
  weaponSoundAudioUrl: z.string().url().describe('Data URI for weapon sound vocalization audio.'),
  weaponSoundVocalizationText: z.string().describe("The text that was synthesized for the weapon sound."),
});
export type CustomVoiceLinesOutput = z.infer<typeof CustomVoiceLinesOutputSchema>;

export async function generateCustomVoiceLines(input: CustomVoiceLinesInput): Promise<CustomVoiceLinesOutput> {
  return customVoiceLinesFlow(input);
}

const voiceLinePrompt = ai.definePrompt({
  name: 'mechaWeaponSoundPrompt',
  input: { schema: CustomVoiceLinesInputSchema },
  output: { schema: VoiceLineTextOutputSchema },
  prompt: `You are a sound designer for the game MechaSoul: HyperForge Protocol.
The Mecha's name is {{#if mechaName}}'{{{mechaName}}}'{{else}}not specified{{/if}}.
Mecha Description: {{{mechaDescription}}}

Generate ONLY the following sound effect vocalization:
1.  Weapon Sound Vocalization: A short, onomatopoeic sound the Mecha might make when firing its primary weapon or a characteristic combat sound. Examples: "VzzzzT!", "Clank-Boom!", "ShhHWWooOM!", "Pew-Pew!", "Klang!", "Metallic screech", "Hydraulic hiss". The sound should be fitting for a robot or battle sound effect.
`,
});

const customVoiceLinesFlow = ai.defineFlow(
  {
    name: 'customMechaSoundEffectFlow',
    inputSchema: CustomVoiceLinesInputSchema,
    outputSchema: CustomVoiceLinesOutputSchema,
  },
  async (input) => {
    console.log('[MECHA SFX GEN - AI] SFX generation called with input:', input);
    
    const { output: textLine } = await voiceLinePrompt(input);
    if (!textLine || !textLine.weaponSoundVocalizationText) {
      throw new Error('Failed to generate text for weapon sound effect.');
    }
    console.log('[MECHA SFX GEN - AI] Generated SFX text:', textLine);

    // Using a robotic/neutral voice for SFX, could be more abstract
    const sfxVoiceId = 'SOg6s71NGE2mUCvMXBa1'; // Example: A deep, somewhat robotic voice
    
    let weaponSoundAudioUrl = '';
    try {
        const audioResult = await generateAudioFromText({ text: textLine.weaponSoundVocalizationText, voiceId: sfxVoiceId });
        weaponSoundAudioUrl = audioResult.audioDataUri;
        console.log('[MECHA SFX GEN - AI] Audio synthesis for SFX successful.');
    } catch(error) {
        console.error("[MECHA SFX GEN - AI] Weapon sound audio synthesis failed:", error);
        // Keep weaponSoundAudioUrl as empty string (placeholder)
    }
    
    return {
      weaponSoundAudioUrl: weaponSoundAudioUrl,
      weaponSoundVocalizationText: textLine.weaponSoundVocalizationText,
    };
  }
);

