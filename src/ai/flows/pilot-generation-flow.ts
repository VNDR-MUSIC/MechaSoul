
'use server';
/**
 * @fileOverview A flow for generating Pilot characters for Mecha Soul, including their avatar image and textual details.
 *
 * - generatePilotCharacter - An async function that handles the Pilot generation process.
 * - PilotGenerationInput - The input type for the generatePilotCharacter function.
 * - PilotGenerationOutput - The return type for the generatePilotCharacter function, containing pilot details and avatar.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import type { PilotGenerationInput as PilotGenInputType, PilotGenerationOutput as PilotGenOutputType } from '@/lib/types';

const SpeciesEnum = z.enum(['Human', 'Alien Humanoid', 'AI Construct']);
export type Species = z.infer<typeof SpeciesEnum>;

const PilotGenerationInputSchema = z.object({
  pilotDescription: z
    .string()
    .optional()
    .describe('A detailed description of the desired pilot, including appearance, personality, and any specific gear or cybernetics. GITS anime style is preferred.'),
  pilotNameSuggestion: z
    .string()
    .optional()
    .describe('An optional name suggestion for the pilot.'),
  speciesPreference: z
    .enum(['Human', 'Alien Humanoid', 'AI Construct', 'Any'])
    .optional()
    .default('Any')
    .describe('Preferred species for the pilot. If "Any", the AI will choose.'),
});
export type PilotGenerationInput = z.infer<typeof PilotGenerationInputSchema>;


const PilotOutputSchema = z.object({
  name: z.string().describe('The full name of the pilot.'),
  species: SpeciesEnum.describe('The species of the pilot (Human, Alien Humanoid, or AI Construct).'),
  avatarUrl: z.string().describe('A data URI containing the generated portrait image of the Pilot, in base64 format. GITS Japanese animation style.'),
  backstory: z.string().describe('A brief backstory or biographical information for the pilot.'),
  pronouns: z.string().describe('The pronouns the pilot uses (e.g., She/Her, They/Them, He/Him, It/Its).'),
  pilotTrait: z.string().describe('A key trait or specialization of the pilot, describing how they might enhance a Mecha or their unique combat style (e.g., "Sharpshooter: Increased critical hit chance with ranged weapons.", "Cybernetic Reflexes: Enhances Mecha speed and evasion slightly.").'),
});
export type PilotGenerationOutput = z.infer<typeof PilotOutputSchema>;


export async function generatePilotCharacter(input: PilotGenInputType): Promise<PilotGenOutputType> {
  return pilotGenerationFlow(input as PilotGenerationInput);
}

// Prompt for generating the pilot's textual details
const pilotTextDetailsPrompt = ai.definePrompt({
  name: 'pilotTextDetailsPrompt',
  input: {schema: z.object({
    pilotDescription: PilotGenerationInputSchema.shape.pilotDescription,
    pilotNameSuggestion: PilotGenerationInputSchema.shape.pilotNameSuggestion,
    chosenSpecies: SpeciesEnum,
  })},
  output: {schema: z.object({
    name: PilotOutputSchema.shape.name,
    backstory: PilotOutputSchema.shape.backstory,
    pronouns: PilotOutputSchema.shape.pronouns,
    pilotTrait: PilotOutputSchema.shape.pilotTrait,
  })},
  prompt: `You are an AI assistant specialized in creating compelling character profiles for Mecha pilots in a Ghost in the Shell (GITS) Japanese animation style.
An avatar image for this pilot has already been generated.

Pilot Species: {{{chosenSpecies}}}
{{#if pilotNameSuggestion}}Suggested Name: {{{pilotNameSuggestion}}}{{/if}}
{{#if pilotDescription}}Design Details: {{{pilotDescription}}}{{/if}}

Based on the provided species, optional name suggestion, and design details, generate the following for the pilot:
- A unique and fitting full name. If a name suggestion is provided, you can adapt it or use it as inspiration.
- A brief, engaging backstory (2-3 sentences).
- Suggested pronouns (e.g., She/Her, They/Them, He/Him, It/Its).
- A key "Pilot Trait" or specialization (1 sentence). This trait should describe a distinct characteristic, skill, or how they might enhance a Mecha they pilot (e.g., "Expert Tactician: Mechas piloted by this individual gain improved critical hit targeting systems." or "Resilient Commander: Slightly increases the armor integrity of any Mecha under their command." or "Zero-G Ace: Exhibits unparalleled maneuverability in low-gravity environments.").

The tone should be consistent with a mature, cyberpunk, GITS aesthetic.
Output only the name, backstory, pronouns, and pilotTrait. Do not mention image generation or the avatar.
`,
  config: {
    safetySettings: [
      { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_ONLY_HIGH' },
      { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
      { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
      { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_LOW_AND_ABOVE' },
    ],
  },
});

const pilotGenerationFlow = ai.defineFlow(
  {
    name: 'pilotGenerationFlow',
    inputSchema: PilotGenerationInputSchema,
    outputSchema: PilotOutputSchema,
  },
  async (input: PilotGenerationInput) => {
    let chosenSpecies: Species;
    if (input.speciesPreference === 'Any') {
      const speciesOptions: Species[] = ['Human', 'Alien Humanoid', 'AI Construct'];
      chosenSpecies = speciesOptions[Math.floor(Math.random() * speciesOptions.length)];
    } else {
      chosenSpecies = input.speciesPreference as Species;
    }

    let imagePromptText = `Generate a dynamic portrait of a ${chosenSpecies} Mecha pilot in a distinct Ghost in the Shell (GITS) Japanese animation style. `;
    if (input.pilotDescription) {
      imagePromptText += `Details: ${input.pilotDescription}. `;
    }
    if (input.pilotNameSuggestion) {
      imagePromptText += `They might be called '${input.pilotNameSuggestion}'. `;
    }
    imagePromptText += `The pilot should look skilled and fit a mature cyberpunk aesthetic. The background should be atmospheric and complementary, not distracting from the pilot.`;

    const {media} = await ai.generate({
      model: 'googleai/gemini-2.0-flash-exp',
      prompt: [{text: imagePromptText}],
      config: {
        responseModalities: ['TEXT', 'IMAGE'],
         safetySettings: [
            { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_ONLY_HIGH' },
            { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
            { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
            { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_LOW_AND_ABOVE' },
        ],
      },
    });
    const avatarUrl = media.url;

    const textDetailsResult = await pilotTextDetailsPrompt({
      pilotDescription: input.pilotDescription,
      pilotNameSuggestion: input.pilotNameSuggestion,
      chosenSpecies: chosenSpecies,
    });
    
    const pilotName = textDetailsResult.output?.name || (input.pilotNameSuggestion || `${chosenSpecies} Pilot ${Math.floor(Math.random() * 1000)}`);
    const backstory = textDetailsResult.output?.backstory || `A skilled ${chosenSpecies} pilot with a mysterious past.`;
    const pronouns = textDetailsResult.output?.pronouns || (chosenSpecies === 'AI Construct' ? 'It/Its' : 'They/Them');
    const pilotTrait = textDetailsResult.output?.pilotTrait || `A uniquely skilled ${chosenSpecies} with remarkable adaptability.`;

    return {
      name: pilotName,
      species: chosenSpecies,
      avatarUrl: avatarUrl,
      backstory: backstory,
      pronouns: pronouns,
      pilotTrait: pilotTrait,
    };
  }
);

