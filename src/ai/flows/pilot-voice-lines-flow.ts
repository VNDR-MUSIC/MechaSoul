
'use server';
/**
 * @fileOverview A Genkit flow for generating custom voice lines for Mecha Soul Pilots.
 *
 * @exports generatePilotVoiceLines - An async function to generate custom voice lines for a Pilot.
 * @exports PilotVoiceLinesInput - The input type for the generatePilotVoiceLines function.
 * @exports PilotVoiceLinesOutput - The output type for the generatePilotVoiceLines function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const PilotVoiceLinesInputSchema = z.object({
  pilotName: z.string().describe('The name of the pilot.'),
  pilotSpecies: z.enum(['Human', 'Alien Humanoid', 'AI Construct']).describe('The species of the pilot.'),
  pilotDescription: z.string().describe('A brief description or backstory of the pilot, to inform their voice style, personality, and typical phrases. GITS anime style is preferred.'),
});
export type PilotVoiceLinesInput = z.infer<typeof PilotVoiceLinesInputSchema>;

export const PilotVoiceLinesOutputSchema = z.object({
  signaturePhrase: z.string().describe("A short, iconic catchphrase or motto for the pilot. This text is intended for voice synthesis."),
  selectionQuote: z.string().describe("What the pilot says when selected or activated. This text is intended for voice synthesis."),
  damageQuote: z.string().describe("A brief line the pilot exclaims when their Mecha takes significant damage. This text is intended for voice synthesis."),
  victoryQuote: z.string().describe("What the pilot says upon achieving a victory. This text is intended for voice synthesis."),
  commsEffectDescription: z.string().describe("A textual description of a unique background communications sound effect (static, chatter, data bursts) suitable for the pilot's species and tech level, intended for a sound generation service. E.g., 'Clean, modulated data bursts with occasional soft melodic chimes' for an AI, or 'Guttural clicks and rapid, melodic warbles mixed with faint static hiss' for an Alien."),
});
export type PilotVoiceLinesOutput = z.infer<typeof PilotVoiceLinesOutputSchema>;


export async function generatePilotVoiceLines(input: PilotVoiceLinesInput): Promise<PilotVoiceLinesOutput> {
  return pilotVoiceLinesFlow(input);
}

const pilotVoiceLinesPrompt = ai.definePrompt({
  name: 'pilotVoiceLinesPrompt',
  input: {schema: PilotVoiceLinesInputSchema},
  output: {schema: PilotVoiceLinesOutputSchema},
  prompt: `You are an AI specializing in crafting compelling voice lines (as text) and detailed sound effect descriptions for Mecha Soul Pilots, in a style reminiscent of Ghost in the Shell (GITS) Japanese animation. These outputs are intended for use with advanced audio generation services.

Pilot Name: {{{pilotName}}}
Pilot Species: {{{pilotSpecies}}}
Pilot Description/Backstory: {{{pilotDescription}}}

Based on the pilot's name, species, and description, generate the following:

1.  **Signature Phrase:** A short, memorable catchphrase or motto that encapsulates their personality or philosophy (text for voice synthesis).
2.  **Selection Quote:** What the pilot says when they are selected for a mission or their Mecha is activated (text for voice synthesis).
3.  **Damage Quote:** A brief, characteristic exclamation or comment when their Mecha sustains heavy damage (text for voice synthesis).
4.  **Victory Quote:** What the pilot says after a successful battle or mission (text for voice synthesis).
5.  **Comms Effect Description:** A detailed textual description of a unique background communication sound effect that would subtly play when this pilot is communicating. This description should be rich enough for a sound synthesis engine to create an atmospheric effect. Consider their species and technological context (e.g., for an AI, it might be clean data bursts; for a rugged human, static and clipped phrases; for an alien, perhaps something more bio-organic or strange).

Ensure all outputs are consistent with the pilot's established characteristics and the GITS aesthetic. The output should be raw text, ready for processing.

Output format: JSON
`,
});

const pilotVoiceLinesFlow = ai.defineFlow(
  {
    name: 'pilotVoiceLinesFlow',
    inputSchema: PilotVoiceLinesInputSchema,
    outputSchema: PilotVoiceLinesOutputSchema,
  },
  async input => {
    const {output} = await pilotVoiceLinesPrompt(input);
    return output!;
  }
);
