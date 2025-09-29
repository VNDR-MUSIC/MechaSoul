
'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating custom weapon sound
 * vocalizations (as text) for a Mecha Soul bot and then converting that text to audio
 * using Google's TTS model.
 *
 * @exports generateCustomVoiceLines - An async function to generate weapon SFX and audio for a Mecha.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { generateAndUploadAudio } from './google-tts-helpers'; 
import { type CustomVoiceLinesInput, CustomVoiceLinesInputSchema, type CustomVoiceLinesOutput, CustomVoiceLinesOutputSchema } from '@/lib/types';


const VoiceLineTextOutputSchema = z.object({
  weaponSoundVocalizationText: z.string().describe("Text for a Mecha vocalizing its primary weapon sound (e.g., 'VzzzzT!', 'Clank-Boom!', 'ShhHWWooOM!', 'Pew-Pew!', 'Klang!'). Keep it short, onomatopoeic, and sound like a robot or battle sound effect."),
});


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

IMPORTANT: Do not wrap your response in JSON or markdown. Return only the raw text for the sound effect.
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

    // Use a robotic/neutral voice for SFX.
    const sfxVoice = 'Algenib'; // A deep, somewhat robotic voice from Google's catalog
    const audioFileName = `mecha_sfx/${input.mechaName?.replace(/\s+/g, '_') || 'sfx'}_${Date.now()}.wav`;
    
    let weaponSoundAudioUrl = '';
    try {
        const audioResult = await generateAndUploadAudio({ 
            text: textLine.weaponSoundVocalizationText, 
            voice: sfxVoice 
        }, audioFileName);
        weaponSoundAudioUrl = audioResult.publicUrl;
        console.log('[MECHA SFX GEN - AI] Audio synthesis and upload for SFX successful.');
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
