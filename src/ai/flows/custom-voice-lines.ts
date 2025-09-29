
'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating a custom audio dossier
 * for a Mecha Soul bot and then converting that text to audio
 * using Google's TTS model.
 *
 * @exports generateMechaNarrative - An async function to generate a narrative and audio for a Mecha.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { generateAndUploadAudio } from './google-tts-helpers'; 
import { type CustomVoiceLinesInput, CustomVoiceLinesInputSchema, type CustomVoiceLinesOutput, CustomVoiceLinesOutputSchema } from '@/lib/types';


const NarrativeTextOutputSchema = z.object({
  narrativeText: z.string().describe("A short, third-person narrative dossier about the Mecha (30-60 words)."),
});


export async function generateMechaNarrative(input: CustomVoiceLinesInput): Promise<CustomVoiceLinesOutput> {
  return mechaNarrativeFlow(input);
}

const narrativePrompt = ai.definePrompt({
  name: 'mechaNarrativePrompt',
  input: { schema: CustomVoiceLinesInputSchema },
  output: { schema: NarrativeTextOutputSchema },
  prompt: `You are a Hangar Announcer and Dossier Narrator for the game MechaSoul: HyperForge Protocol.

Your task is to write a brief, professional, third-person introduction (2-3 sentences) for a Mecha, as if you were presenting it in an official hangar briefing.

**Mecha Dossier:**
*   **Name:** {{{mechaName}}}
*   **Description:** {{{mechaDescription}}}

**Your Task:**
1.  **Narrative Text:** Based on the Mecha's dossier, write its introduction.
    *   State its name or designation clearly.
    *   Highlight its most distinct feature from the description (e.g., "known for its adaptive camouflage system," "built around a devastating railgun," "a lightweight frame designed for extreme agility").
    *   End with a statement about its combat role or reputation (e.g., "a formidable front-line brawler," "an undisputed master of long-range engagements," "a terrifying presence in urban combat zones").

**CRITICAL:** Do NOT write in the first person. The output should be a third-person introduction suitable for a professional, almost military-style narration.
`,
});

const mechaNarrativeFlow = ai.defineFlow(
  {
    name: 'customMechaNarrativeFlow',
    inputSchema: CustomVoiceLinesInputSchema,
    outputSchema: CustomVoiceLinesOutputSchema,
  },
  async (input) => {
    console.log('[MECHA NARRATIVE GEN - AI] Narrative generation called with input:', input);
    
    const { output: textLine } = await narrativePrompt(input);
    if (!textLine || !textLine.narrativeText) {
      throw new Error('Failed to generate text for mecha narrative.');
    }
    console.log('[MECHA NARRATIVE GEN - AI] Generated narrative text:', textLine);

    // Use a robotic/neutral voice for the dossier narration.
    const narrativeVoice = 'Algenib'; // A deep, somewhat robotic voice from Google's catalog
    const audioFileName = `mecha_narratives/${input.mechaName?.replace(/\s+/g, '_') || 'narrative'}_${Date.now()}.wav`;
    
    let narrativeAudioUrl = '';
    try {
        const audioResult = await generateAndUploadAudio({ 
            text: textLine.narrativeText, 
            voice: narrativeVoice
        }, audioFileName);
        narrativeAudioUrl = audioResult.publicUrl;
        console.log('[MECHA NARRATIVE GEN - AI] Audio synthesis and upload for narrative successful.');
    } catch(error) {
        console.error("[MECHA NARRATIVE GEN - AI] Mecha narrative audio synthesis failed:", error);
        // Keep narrativeAudioUrl as empty string
    }
    
    return {
      narrativeAudioUrl: narrativeAudioUrl,
      narrativeText: textLine.narrativeText,
    };
  }
);

