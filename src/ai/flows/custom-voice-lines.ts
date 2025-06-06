'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating custom voice lines for Mecha Soul bots using ElevenLabs.
 *
 * The flow takes a description of the Mecha and generates unique voice lines, enhancing the bot's personality and battle immersion.
 *
 * @exports generateCustomVoiceLines - An async function to generate custom voice lines for a Mecha.
 * @exports CustomVoiceLinesInput - The input type for the generateCustomVoiceLines function.
 * @exports CustomVoiceLinesOutput - The output type for the generateCustomVoiceLines function.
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
    .describe('Suggested battle cry for the Mecha.  If not provided, one will be generated.'),
});
export type CustomVoiceLinesInput = z.infer<typeof CustomVoiceLinesInputSchema>;

// Define the output schema
const CustomVoiceLinesOutputSchema = z.object({
  battleCry: z.string().describe('The generated battle cry for the Mecha.'),
  weaponSound: z.string().describe('A description of the sound its weapon makes.'),
  voiceLineOnHit: z.string().describe('A voice line the mecha says when it hits an opponent.'),
  voiceLineOnMiss: z.string().describe('A voice line the mecha says when it misses an opponent.'),
  voiceLineOnDefend: z.string().describe('A voice line the mecha says when it defends an attack.'),
});
export type CustomVoiceLinesOutput = z.infer<typeof CustomVoiceLinesOutputSchema>;

// Define the tool to generate a sound effect description
const generateSoundEffectDescription = ai.defineTool(
  {
    name: 'generateSoundEffectDescription',
    description: 'Generates a description of a sound effect based on the given mecha description.',
    inputSchema: z.object({
      mechaDescription: z
        .string()
        .describe('A detailed description of the Mecha, including its class, origin, and personality.'),
      soundType: z.enum(['weapon']).describe('The type of sound effect to generate.'),
    }),
    outputSchema: z.string().describe('A description of the sound effect.'),
  },
  async input => {
    const {mechaDescription, soundType} = input;
    // In a real application, this would call an actual service or API.
    // For now, we'll just return a placeholder based on the soundType.
    if (soundType === 'weapon') {
      return `A powerful ${mechaDescription} weapon sound.`;
    }
    return 'A generic sound effect description.';
  }
);

// Define the prompt
const customVoiceLinesPrompt = ai.definePrompt({
  name: 'customVoiceLinesPrompt',
  input: {schema: CustomVoiceLinesInputSchema},
  output: {schema: CustomVoiceLinesOutputSchema},
  tools: [generateSoundEffectDescription],
  prompt: `You are an AI specializing in generating voice lines and sound effects for Mecha Soul battle bots.

Given the following description of a Mecha, generate unique voice lines and sound effects that fit its personality and style.

Mecha Description: {{{mechaDescription}}}

{% if battleCrySuggestion %}Suggested Battle Cry: {{{battleCrySuggestion}}}\n{% endif %}

Based on the mecha description, and suggested battle cry, create the following:

*   A battle cry for the mecha.
*   A description of the sound its weapon makes, using the generateSoundEffectDescription tool.
*   A voice line the mecha says when it hits an opponent.
*   A voice line the mecha says when it misses an opponent.
*   A voice line the mecha says when it defends an attack.

Ensure the voice lines and sound effects are consistent with the Mecha's description and battle cry.

Consider the mecha's class, origin, and personality when generating the voice lines and sound effects.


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
 * Generates custom voice lines for a Mecha Soul bot.
 *
 * @param input - The input data for generating voice lines.
 * @returns The generated voice lines and sound effects.
 */
export async function generateCustomVoiceLines(input: CustomVoiceLinesInput): Promise<CustomVoiceLinesOutput> {
  return customVoiceLinesFlow(input);
}
