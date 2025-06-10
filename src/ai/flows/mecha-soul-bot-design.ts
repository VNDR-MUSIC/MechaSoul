
'use server';
/**
 * @fileOverview A flow for "generating" Mecha Soul Bot designs. (AI REMOVED - Placeholder Data)
 *
 * - generateMechaBot - A function that handles the Mecha Soul Bot design "generation" process.
 * - GenerateMechaBotInput - The input type for the generateMechaBot function.
 * - GenerateMechaBotOutput - The return type for the generateMechaBot function.
 */

import {z} from 'genkit';

const GenerateMechaBotInputSchema = z.object({
  designPrompt: z
    .string()
    .describe('A detailed description of the desired Mecha Soul Bot design. (Currently unused as AI is disabled)'),
  botName: z.string().optional().describe('The name of the Mecha Soul Bot.'),
});
export type GenerateMechaBotInput = z.infer<typeof GenerateMechaBotInputSchema>;

const GenerateMechaBotOutputSchema = z.object({
  botImage: z
    .string()
    .url()
    .describe(
      'A public HTTPS URL to a placeholder image for the Mecha Soul Bot.'
    ),
  botName: z.string().describe('The name of the Mecha Soul Bot (can be the input name or a generated one).'),
  // The following fields were part of a more detailed AI output, now handled by calling components with defaults
  // description: z.string().describe('A placeholder description for the Mecha.'),
  // backstory: z.string().describe('A placeholder backstory for the Mecha.'),
  // designPhilosophy: z.string().describe('A placeholder design philosophy for the Mecha.'),
});
export type GenerateMechaBotOutput = z.infer<typeof GenerateMechaBotOutputSchema>;


export async function generateMechaBot(input: GenerateMechaBotInput): Promise<GenerateMechaBotOutput> {
  console.log('[MECHA GEN - NO AI] Received input:', input);
  const actualBotName = input.botName || `MechUnit-${Math.floor(Math.random() * 90000) + 10000}`;
  
  // Return placeholder data
  return {
    botImage: 'https://placehold.co/300x400.png', // Standard placeholder
    botName: actualBotName,
    // Description, backstory, designPhilosophy will be added by the calling component (e.g., ForgeForm)
  };
}
