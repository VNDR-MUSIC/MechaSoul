
'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating custom voice lines for Mecha Soul bots.
 * The flow produces textual content intended for use with a voice synthesis and sound effect generation service like ElevenLabs.
 *
 * @exports generateCustomVoiceLines - An async function to generate custom voice lines for a Mecha.
 * @exports CustomVoiceLinesInput - The input type for the generateCustomVoiceLines function.
 * @exports CustomVoiceLinesOutput - The output type for the generateCustomVoiceLines function, containing text for synthesis.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Define the input schema
const CustomVoiceLinesInputSchema = z.object({
  mechaDescription: z
    .string()
    .describe('A detailed description of the Mecha, including its class, origin, and personality.'),
  battleCrySuggestion: z
    .string()
    .optional()
    .describe('Suggested battle cry for the Mecha. If not provided, one will be generated.'),
});
export type CustomVoiceLinesInput = z.infer<typeof CustomVoiceLinesInputSchema>;

// Define the output schema
const CustomVoiceLinesOutputSchema = z.object({
  battleCry: z.string().describe('The text of the battle cry, suitable for voice synthesis.'),
  weaponSound: z.string().describe('A detailed textual description of the sound its weapon makes, intended for a sound generation service.'),
  voiceLineOnHit: z.string().describe('The text of a voice line for when the mecha hits an opponent, suitable for voice synthesis.'),
  voiceLineOnMiss: z.string().describe('The text of a voice line for when the mecha misses an opponent, suitable for voice synthesis.'),
  voiceLineOnDefend: z.string().describe('The text of a voice line for when the mecha defends an attack, suitable for voice synthesis.'),
});
export type CustomVoiceLinesOutput = z.infer<typeof CustomVoiceLinesOutputSchema>;

// Define the tool to generate a sound effect description
const generateSoundEffectDescription = ai.defineTool(
  {
    name: 'generateSoundEffectDescription',
    description: 'Generates a detailed textual description of a sound effect based on the given mecha description, intended for a sound generation service.',
    inputSchema: z.object({
      mechaDescription: z
        .string()
        .describe('A detailed description of the Mecha, including its class, origin, and personality.'),
      soundType: z.enum(['weapon']).describe('The type of sound effect to generate (e.g., weapon firing, footsteps, thrusters).'),
    }),
    outputSchema: z.string().describe('A rich description of the sound effect, providing enough detail for a sound generation service to synthesize it.'),
  },
  async input => {
    const {mechaDescription, soundType} = input;
    // In a real application, this tool's function body would be the place
    // to integrate the ElevenLabs API call if you were generating audio directly,
    // or to further refine the description if ElevenLabs needs a specific format.
    // For now, it returns a descriptive placeholder.
    if (soundType === 'weapon') {
      return `The sound of a high-energy plasma cannon firing from a ${mechaDescription.toLowerCase().includes('class') ? '' : 'class '} ${mechaDescription}, characterized by a sharp crackle, a deep hum, and a powerful impact resonance.`;
    }
    return `A generic, but distinct, mechanical sound effect suitable for a ${mechaDescription}.`;
  }
);

// Define the prompt
const customVoiceLinesPrompt = ai.definePrompt({
  name: 'customVoiceLinesPrompt',
  input: {schema: CustomVoiceLinesInputSchema},
  output: {schema: CustomVoiceLinesOutputSchema},
  tools: [generateSoundEffectDescription],
  prompt: `You are an AI specializing in crafting compelling voice lines and detailed sound effect descriptions for Mecha Soul battle bots, intended for use with advanced audio generation services.

Given the following description of a Mecha, generate unique voice lines (as text) and a textual description for its weapon sound that fit its personality and style.

Mecha Description: {{{mechaDescription}}}

{{#if battleCrySuggestion}}Suggested Battle Cry: {{{battleCrySuggestion}}}{{/if}}

Based on the mecha description, and any suggested battle cry, create the following:

*   A battle cry for the mecha (text for voice synthesis).
*   A detailed textual description of the sound its primary weapon makes, using the 'generateSoundEffectDescription' tool. This description should be rich enough for a sound synthesis engine.
*   A voice line (text for voice synthesis) the mecha says when it hits an opponent.
*   A voice line (text for voice synthesis) the mecha says when it misses an opponent.
*   A voice line (text for voice synthesis) the mecha says when it defends an attack.

Ensure the voice lines and sound effect descriptions are consistent with the Mecha's class, origin, and personality. The output should be raw text, ready for processing by a text-to-speech or sound generation API.

Output format: JSON
`,
});

// Define the flow
const customVoiceLinesFlow = ai.defineFlow(
  {
    name: 'customVoiceLinesFlow',
    inputSchema: CustomVoiceLinesInputSchema,
    outputSchema: CustomVoiceLinesOutputSchema,
  },
  async input => {
    const {output} = await customVoiceLinesPrompt(input);
    return output!;
  }
);

/**
 * Generates custom voice lines (textual content) for a Mecha Soul bot,
 * intended for use with a voice synthesis and sound effect generation service.
 *
 * @param input - The input data for generating voice lines.
 * @returns The generated voice lines and sound effect descriptions as text.
 */
export async function generateCustomVoiceLines(input: CustomVoiceLinesInput): Promise<CustomVoiceLinesOutput> {
  return customVoiceLinesFlow(input);
}

    