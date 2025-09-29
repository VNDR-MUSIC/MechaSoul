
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
import { generateAndUploadAudio } from './google-tts-helpers';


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
    prompt: `You are a Hangar Announcer and Dossier Narrator for the game MechaSoul: HyperForge Protocol. The game's backstory centers on the HyperForge Grand Tournament, founded by the legendary Johnson brothers.

Your task is to write a brief, professional, third-person introduction (2-3 sentences) for a pilot and suggest a fitting comms audio effect. This introduction should sound like an official briefing or an announcer introducing a competitor.

**Pilot Dossier:**
*   **Name:** {{{pilotName}}}
*   **Species:** {{{pilotSpecies}}}
*   **Sex/Gender:** {{{pilotSex}}}
*   **Backstory & Persona:** {{{pilotDescription}}}

**Your Task:**
1.  **Narrative Text:** Based on the pilot's dossier, write their introduction.
    *   State their name clearly.
    *   Highlight the most interesting element of their backstory (e.g., "a former corporate ace," "a grizzled freight hauler," "a mysterious combatant from the outer colonies").
    *   Mention their key trait or specialization (e.g., "known for their reckless daredevil tactics," "a cybernetic savant with unparalleled sync rates").

2.  **Comms Effect Description:** Based on the character and context, describe a fitting sound effect for their introduction's broadcast.
    *   Examples: "Crisp, professional arena broadcast with a slight echo", "Slightly distorted, coming from a battlefield comms channel", "Clean, synthesized AI narrator voice with a low electronic hum", "Standard military hangar announcement, clear and direct".

**CRITICAL:** Do NOT write in the first person. The output should be a third-person introduction.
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
    // Prioritize AI voices for AI Constructs
    if (species === 'AI Construct') {
        // High chance for a neutral/synthetic voice
        if (Math.random() < 0.8) { 
            return getVoiceName(neutralVoices);
        }
    }

    if (sex === 'Female') {
        return getVoiceName(femaleVoices);
    }
    if (sex === 'Male') {
        return getVoiceName(maleVoices);
    }
    
    // For Non-binary or Unspecified, prefer neutral voices but allow fallbacks based on description.
    if (sex === 'Non-binary' || sex === 'Unspecified') {
        if (neutralVoices.length > 0 && Math.random() < 0.7) { // 70% chance for a neutral voice
            return getVoiceName(neutralVoices);
        }
        // Fallback logic for Human/Alien Humanoid if sex is Non-binary/Unspecified
        const lowerDescription = (description || '').toLowerCase();
        if (lowerDescription.includes('female') || lowerDescription.includes('woman') || lowerDescription.includes('her')) {
            return getVoiceName(femaleVoices);
        }
        if (lowerDescription.includes('male') || lowerDescription.includes('man') || lowerDescription.includes('him')) {
            return getVoiceName(maleVoices);
        }
    }

    // Final fallback: if no other condition is met, pick from any available voice.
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
    const audioFileName = `pilot_narratives/${input.pilotName.replace(/\s+/g, '_')}_${Date.now()}.wav`;

    try {
        const audioResult = await generateAndUploadAudio({ 
            text: textOutput.narrativeText, 
            voice: voice 
        }, audioFileName);
        
        console.log('[PILOT VOICE GEN - AI] Audio synthesis and upload successful using voice:', voice);
        
        return {
            pilotNarrativeAudioUrl: audioResult.publicUrl,
            commsEffectDescription: textOutput.commsEffectDescription,
        };

    } catch (error) {
        console.error(`[PILOT VOICE GEN - AI] Audio synthesis/upload failed with voice '${voice}':`, error);
        // Re-throw the error to be handled by the caller, preventing invalid data from being returned.
        throw new Error(`Failed to generate audio for pilot narrative. Details: ${(error as Error).message}`);
    }
  }
);
