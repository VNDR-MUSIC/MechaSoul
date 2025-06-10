
'use server';

/**
 * @fileOverview This file defines a flow for "generating" custom voice lines (as text)
 * and "converting" those text lines to audio. (AI REMOVED - Placeholder Data / Feature Offline)
 *
 * @exports generateCustomVoiceLines - An async function to "generate" custom voice lines and audio for a Mecha.
 * @exports CustomVoiceLinesInput - The input type for the generateCustomVoiceLines function.
 * @exports CustomVoiceLinesOutput - The output type, containing placeholder audio data and text.
 */

import {z} from 'genkit';
// ElevenLabs helper is not used when AI is removed.
// import { generateAudioFromText } from './elevenlabs-helpers'; 

const CustomVoiceLinesInputSchema = z.object({
  mechaDescription: z
    .string()
    .describe('A detailed description of the Mecha. (Currently unused as AI is disabled)'),
  battleCrySuggestion: z
    .string()
    .optional()
    .describe('Suggested battle cry for the Mecha. (Currently unused as AI is disabled)'),
});
export type CustomVoiceLinesInput = z.infer<typeof CustomVoiceLinesInputSchema>;

const CustomVoiceLinesOutputSchema = z.object({
  battleCryAudioUrl: z.string().url().describe('Placeholder data URI for battle cry audio.'),
  weaponSoundAudioUrl: z.string().url().describe('Placeholder data URI for weapon sound vocalization.'),
  weaponSoundVocalizationText: z.string().describe("Placeholder text for weapon sound vocalization."),
  voiceLineOnHitAudioUrl: z.string().url().describe('Placeholder data URI for on-hit audio.'),
  voiceLineOnMissAudioUrl: z.string().url().describe('Placeholder data URI for on-miss audio.'),
  voiceLineOnDefendAudioUrl: z.string().url().describe('Placeholder data URI for on-defend audio.'),
});
export type CustomVoiceLinesOutput = z.infer<typeof CustomVoiceLinesOutputSchema>;

/**
 * "Generates" custom voice lines (as placeholder audio data URIs and text)
 * for a Mecha Soul bot. AI features are disabled.
 *
 * @param input - The input data for generating voice lines. (Currently unused)
 * @returns Placeholder audio data URIs and text.
 */
export async function generateCustomVoiceLines(input: CustomVoiceLinesInput): Promise<CustomVoiceLinesOutput> {
  console.log('[MECHA VOICE GEN - NO AI] Voice generation called. AI features disabled. Returning placeholders.', input);
  
  // Return placeholder data
  return {
    battleCryAudioUrl: '', // Empty string indicates no audio
    weaponSoundAudioUrl: '',
    weaponSoundVocalizationText: 'Weapon SFX Offline',
    voiceLineOnHitAudioUrl: '',
    voiceLineOnMissAudioUrl: '',
    voiceLineOnDefendAudioUrl: '',
  };
}
