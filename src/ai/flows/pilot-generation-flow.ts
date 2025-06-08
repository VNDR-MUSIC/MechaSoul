
'use server';
/**
 * @fileOverview A flow for generating Pilot characters for Mecha Soul, including their avatar image and textual details.
 *
 * - generatePilotCharacter - An async function that handles the Pilot generation process.
 * - PilotGenerationInput (imported from types) - The input type for the generatePilotCharacter function.
 * - PilotGenerationOutput (imported from types) - The return type for the generatePilotCharacter function, containing pilot details and avatar.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import type { PilotGenerationInput as PilotGenInputType, PilotGenerationOutput as PilotGenOutputType, PilotGenerationInput, Species } from '@/lib/types'; // Import Species
import { SpeciesEnum } from '@/lib/types'; // Import SpeciesEnum

// PilotGenerationInput is now imported from '@/lib/types'

const PilotOutputSchema = z.object({
  name: z.string().describe('The full name of the pilot.'),
  species: SpeciesEnum.describe('The species of the pilot (Human, Alien Humanoid, or AI Construct).'),
  avatarUrl: z.string().url().describe('A data URI containing the generated portrait image of the Pilot, in base64 format, or a placeholder URL if generation failed. GITS Japanese animation style, suitable for a vertical card display.'),
  backstory: z.string().describe('A brief backstory or biographical information for the pilot.'),
  pronouns: z.string().describe('The pronouns the pilot uses (e.g., She/Her, They/Them, He/Him, It/Its).'),
  pilotTrait: z.string().describe('A key trait or specialization of the pilot, describing how they might enhance a Mecha or their unique combat style (e.g., "Sharpshooter: Increased critical hit chance with ranged weapons.", "Cybernetic Reflexes: Enhances Mecha speed and evasion slightly.").'),
});
export type PilotGenerationOutput = z.infer<typeof PilotOutputSchema>;


export async function generatePilotCharacter(input: PilotGenInputType): Promise<PilotGenOutputType> {
  // Ensure the input type matches the one expected by the Zod schema used in the flow
  const flowInput: PilotGenerationInput = {
      pilotDescription: input.pilotDescription,
      pilotNameSuggestion: input.pilotNameSuggestion,
      // The schema expects Species | 'Any', so we cast if necessary.
      // However, the type PilotGenInputType already allows 'Any'.
      speciesPreference: input.speciesPreference as PilotGenerationInput['speciesPreference'],
  };
  return pilotGenerationFlow(flowInput);
}

// Define the Zod schema for the input to this specific flow.
const FlowInputSchema = z.object({
  pilotDescription: z
    .string()
    .optional()
    .describe('A detailed description of the desired pilot, including appearance, personality, and any specific gear or cybernetics. GITS anime style is preferred.'),
  pilotNameSuggestion: z
    .string()
    .optional()
    .describe('An optional name suggestion for the pilot.'),
  speciesPreference: z
    .union([SpeciesEnum, z.literal('Any')]) // Use SpeciesEnum here
    .optional()
    .default('Any')
    .describe('Preferred species for the pilot. If "Any", the AI will choose.'),
});


// Prompt for generating the pilot's textual details
const pilotTextDetailsPrompt = ai.definePrompt({
  name: 'pilotTextDetailsPrompt',
  input: {schema: z.object({ // Input to this specific prompt
    pilotDescription: FlowInputSchema.shape.pilotDescription,
    pilotNameSuggestion: FlowInputSchema.shape.pilotNameSuggestion,
    chosenSpecies: SpeciesEnum, // Use SpeciesEnum here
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
    inputSchema: FlowInputSchema, // Use the locally defined FlowInputSchema
    outputSchema: PilotOutputSchema,
  },
  async (input: z.infer<typeof FlowInputSchema>): Promise<PilotGenOutputType> => {
    let chosenSpecies: Species;
    if (input.speciesPreference === 'Any' || !input.speciesPreference) {
      const speciesOptions: Species[] = ['Human', 'Alien Humanoid', 'AI Construct'];
      chosenSpecies = speciesOptions[Math.floor(Math.random() * speciesOptions.length)];
    } else {
      chosenSpecies = input.speciesPreference as Species;
    }

    let imagePromptText = `Generate a dynamic portrait-style image of a ${chosenSpecies} Mecha pilot in a distinct Ghost in the Shell (GITS) Japanese animation style, suitable for a vertical card display. The pilot should be the central focus, showing a good portion of their upper body and any distinct gear or cybernetics. `;
    if (input.pilotDescription) {
      imagePromptText += `Details: ${input.pilotDescription}. `;
    }
    if (input.pilotNameSuggestion) {
      imagePromptText += `They might be called '${input.pilotNameSuggestion}'. `;
    }
    imagePromptText += `The pilot should look skilled and fit a mature cyberpunk aesthetic. The background should be atmospheric and complementary, not distracting from the pilot.`;

    let generatedAvatarUrl = 'https://placehold.co/300x375.png'; // Default placeholder for pilot avatar
    try {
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
        if (media?.url) {
            generatedAvatarUrl = media.url;
        } else {
             console.warn(`Image generation for Pilot did not return a URL. Using placeholder.`);
        }
    } catch (imageGenError) {
        console.error(`Error generating image for Pilot:`, imageGenError);
        // generatedAvatarUrl remains the default placeholder
    }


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
      avatarUrl: generatedAvatarUrl,
      backstory: backstory,
      pronouns: pronouns,
      pilotTrait: pilotTrait,
    };
  }
);

