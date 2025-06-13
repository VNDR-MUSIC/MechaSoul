
'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating custom voice lines (as text)
 * for a Mecha Soul bot and then converting those text lines to audio using ElevenLabs.
 *
 * @exports generateCustomVoiceLines - An async function to generate custom voice lines and audio for a Mecha.
 * @exports CustomVoiceLinesInput - The input type for the generateCustomVoiceLines function.
 * @exports CustomVoiceLinesOutput - The output type, containing audio data URIs and text.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { generateAudioFromText } from './elevenlabs-helpers'; 

const CustomVoiceLinesInputSchema = z.object({
  mechaDescription: z
    .string()
    .describe('A detailed description of the Mecha to inspire its voice lines.'),
  mechaName: z.string().optional().describe('The name of the Mecha.'),
  battleCrySuggestion: z
    .string()
    .optional()
    .describe('Suggested battle cry for the Mecha.'),
});
export type CustomVoiceLinesInput = z.infer<typeof CustomVoiceLinesInputSchema>;

const VoiceLineTextOutputSchema = z.object({
  battleCryText: z.string().describe('A powerful battle cry for the Mecha.'),
  weaponSoundVocalizationText: z.string().describe("Text for a Mecha vocalizing its primary weapon sound (e.g., 'Pew-pew!', 'Klang!', 'Vooooosh!'). Keep it short and onomatopoeic."),
  voiceLineOnHitText: z.string().describe('A short voice line for when the Mecha lands a successful hit.'),
  voiceLineOnMissText: z.string().describe('A short voice line for when the Mecha misses an attack.'),
  voiceLineOnDefendText: z.string().describe('A short voice line for when the Mecha successfully defends or takes a hit.'),
});

// Output type matches CustomVoiceLinesOutput in src/lib/types.ts
const CustomVoiceLinesOutputSchema = z.object({
  battleCryAudioUrl: z.string().url().describe('Data URI for battle cry audio.'),
  weaponSoundAudioUrl: z.string().url().describe('Data URI for weapon sound vocalization audio.'),
  weaponSoundVocalizationText: z.string().describe("The text that was synthesized for the weapon sound."),
  voiceLineOnHitAudioUrl: z.string().url().describe('Data URI for on-hit audio.'),
  voiceLineOnMissAudioUrl: z.string().url().describe('Data URI for on-miss audio.'),
  voiceLineOnDefendAudioUrl: z.string().url().describe('Data URI for on-defend audio.'),
});
export type CustomVoiceLinesOutput = z.infer<typeof CustomVoiceLinesOutputSchema>;

export async function generateCustomVoiceLines(input: CustomVoiceLinesInput): Promise<CustomVoiceLinesOutput> {
  return customVoiceLinesFlow(input);
}

const voiceLinePrompt = ai.definePrompt({
  name: 'mechaVoiceLinePrompt',
  input: { schema: CustomVoiceLinesInputSchema },
  output: { schema: VoiceLineTextOutputSchema },
  prompt: `You are a scriptwriter for Mecha voice lines in the game MechaSoul: HyperForge Protocol.
The Mecha's name is {{#if mechaName}}'{{{mechaName}}}'{{else}}not specified{{/if}}.
Mecha Description: {{{mechaDescription}}}
{{#if battleCrySuggestion}}User Suggested Battle Cry: {{{battleCrySuggestion}}}{{/if}}

Generate the following voice lines, keeping them concise and impactful:
1.  Battle Cry: A powerful and iconic shout. If a suggestion is provided, use it as strong inspiration.
2.  Weapon Sound Vocalization: A short, onomatopoeic sound the Mecha might make when firing its primary weapon (e.g., "VzzzzT!", "Clank-Boom!", "ShhHWWooOM!").
3.  Voice Line On Hit: What the Mecha says when it successfully hits an enemy.
4.  Voice Line On Miss: What the Mecha says when it misses an attack.
5.  Voice Line On Defend: What the Mecha says when it blocks an attack or takes a hit.

The tone should be fitting for a combat Mecha - potentially aggressive, cool, robotic, or determined, based on its description.
Avoid overly complex sentences. Short, punchy lines are preferred.
`,
});

const customVoiceLinesFlow = ai.defineFlow(
  {
    name: 'customMechaVoiceLinesFlow',
    inputSchema: CustomVoiceLinesInputSchema,
    outputSchema: CustomVoiceLinesOutputSchema,
  },
  async (input) => {
    console.log('[MECHA VOICE GEN - AI] Voice generation called with input:', input);
    
    // 1. Generate text for voice lines
    const { output: textLines } = await voiceLinePrompt(input);
    if (!textLines) {
      throw new Error('Failed to generate text for voice lines.');
    }
    console.log('[MECHA VOICE GEN - AI] Generated text lines:', textLines);

    // 2. Synthesize audio for each text line
    // We use a default voice for Mechas, but this could be configurable.
    const defaultMechaVoiceId = 'SOg6s71NGE2mUCvMXBa1'; // Example: A deep, somewhat robotic voice from ElevenLabs presets

    const [
        battleCryAudio, 
        weaponSoundAudio, 
        onHitAudio, 
        onMissAudio, 
        onDefendAudio
    ] = await Promise.all([
        generateAudioFromText({ text: textLines.battleCryText, voiceId: defaultMechaVoiceId }).catch(e => { console.error("BattleCry audio failed:", e); return { audioDataUri: ''}; }),
        generateAudioFromText({ text: textLines.weaponSoundVocalizationText, voiceId: defaultMechaVoiceId }).catch(e => { console.error("WeaponSound audio failed:", e); return { audioDataUri: ''}; }),
        generateAudioFromText({ text: textLines.voiceLineOnHitText, voiceId: defaultMechaVoiceId }).catch(e => { console.error("OnHit audio failed:", e); return { audioDataUri: ''}; }),
        generateAudioFromText({ text: textLines.voiceLineOnMissText, voiceId: defaultMechaVoiceId }).catch(e => { console.error("OnMiss audio failed:", e); return { audioDataUri: ''}; }),
        generateAudioFromText({ text: textLines.voiceLineOnDefendText, voiceId: defaultMechaVoiceId }).catch(e => { console.error("OnDefend audio failed:", e); return { audioDataUri: ''}; }),
    ]);
    
    console.log('[MECHA VOICE GEN - AI] Audio synthesis results obtained.');

    return {
      battleCryAudioUrl: battleCryAudio.audioDataUri,
      weaponSoundAudioUrl: weaponSoundAudio.audioDataUri,
      weaponSoundVocalizationText: textLines.weaponSoundVocalizationText, // Pass through the text used
      voiceLineOnHitAudioUrl: onHitAudio.audioDataUri,
      voiceLineOnMissAudioUrl: onMissAudio.audioDataUri,
      voiceLineOnDefendAudioUrl: onDefendAudio.audioDataUri,
    };
  }
);
