
'use server';
/**
 * @fileOverview A flow for generating Pilot characters for Mecha Soul, including their avatar image (uploaded to Firebase Storage)
 * and textual details (saved to Firestore).
 *
 * - generatePilotCharacter - An async function that handles the Pilot generation process.
 * - PilotGenerationInput (imported from types) - The input type for the generatePilotCharacter function.
 * - PilotGenerationOutput (imported from types) - The return type for the generatePilotCharacter function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import type { PilotGenerationInput as PilotGenInputType, PilotGenerationOutput as PilotGenOutputType, PilotGenerationInput, Species, Pilot } from '@/lib/types';
import { SpeciesEnum } from '@/lib/types';
import { adminStorage, adminDb } from '@/ai/firebase-admin'; // Import Firebase Admin Storage & Firestore
import { v4 as uuidv4 } from 'uuid'; // For generating unique filenames

const PilotOutputSchema = z.object({
  name: z.string().describe('The full name of the pilot.'),
  species: SpeciesEnum.describe('The species of the pilot (Human, Alien Humanoid, or AI Construct).'),
  avatarUrl: z.string().url().describe('A public HTTPS URL to the generated portrait image of the Pilot, stored in Firebase Storage, or a placeholder URL. GITS Japanese animation style, suitable for a vertical card display.'),
  backstory: z.string().describe('A brief backstory or biographical information for the pilot.'),
  pronouns: z.string().describe('The pronouns the pilot uses (e.g., She/Her, They/Them, He/Him, It/Its).'),
  pilotTrait: z.string().describe('A key trait or specialization of the pilot, describing how they might enhance a Mecha or their unique combat style (e.g., "Sharpshooter: Increased critical hit chance with ranged weapons.", "Cybernetic Reflexes: Enhances Mecha speed and evasion slightly.").'),
});
export type PilotGenerationOutput = z.infer<typeof PilotOutputSchema>;


export async function generatePilotCharacter(input: PilotGenInputType): Promise<PilotGenOutputType> {
  const flowInput: PilotGenerationInput = {
      pilotDescription: input.pilotDescription,
      pilotNameSuggestion: input.pilotNameSuggestion,
      speciesPreference: input.speciesPreference as PilotGenerationInput['speciesPreference'],
      // TODO: Add userId: input.userId
  };
  return pilotGenerationFlow(flowInput);
}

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
    .union([SpeciesEnum, z.literal('Any')])
    .optional()
    .default('Any')
    .describe('Preferred species for the pilot. If "Any", the AI will choose.'),
  // TODO: Add userId: z.string().optional().describe('The ID of the user generating this Pilot.')
});

const PilotTextDetailsPromptOutputSchema = z.object({
    name: PilotOutputSchema.shape.name,
    backstory: PilotOutputSchema.shape.backstory,
    pronouns: PilotOutputSchema.shape.pronouns,
    pilotTrait: PilotOutputSchema.shape.pilotTrait,
  });

const pilotTextDetailsPrompt = ai.definePrompt({
  name: 'pilotTextDetailsPrompt',
  input: {schema: z.object({ 
    pilotDescription: FlowInputSchema.shape.pilotDescription,
    pilotNameSuggestion: FlowInputSchema.shape.pilotNameSuggestion,
    chosenSpecies: SpeciesEnum,
  })},
  output: {schema: PilotTextDetailsPromptOutputSchema },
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
    inputSchema: FlowInputSchema,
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
    
    const pilotId = uuidv4(); // Generate a unique ID for this pilot
    let generatedAvatarUrl = 'https://placehold.co/300x375.png'; 
    let textOutput: z.infer<typeof PilotTextDetailsPromptOutputSchema> | null = null;

    // 1. Generate Text Details
    try {
        const { output } = await pilotTextDetailsPrompt({
            pilotDescription: input.pilotDescription,
            pilotNameSuggestion: input.pilotNameSuggestion,
            chosenSpecies: chosenSpecies,
        });
        if (output) {
            textOutput = output;
        } else {
            console.warn(`Pilot text details generation for species '${chosenSpecies}' returned no output. Using defaults.`);
        }
    } catch (textGenError) {
        console.error(`Error generating text details for Pilot (species '${chosenSpecies}'):`, textGenError);
        // textOutput remains null, defaults will be used
    }

    // 2. Generate Avatar Image
    try {
      if (adminStorage) { 
        let imagePromptText = `Generate a dynamic portrait-style image of a ${chosenSpecies} Mecha pilot in a distinct Ghost in the Shell (GITS) Japanese animation style, suitable for a vertical card display. The pilot should be the central focus, showing a good portion of their upper body and any distinct gear or cybernetics. `;
        if (input.pilotDescription) {
          imagePromptText += `Details: ${input.pilotDescription}. `;
        }
        if (input.pilotNameSuggestion) {
          imagePromptText += `They might be called '${input.pilotNameSuggestion}'. `;
        }
         const pilotNameForPrompt = textOutput?.name || input.pilotNameSuggestion || `${chosenSpecies} Pilot`;
        imagePromptText += `The pilot should look skilled and fit a mature cyberpunk aesthetic, and named ${pilotNameForPrompt}. The background should be atmospheric and complementary, not distracting from the pilot.`;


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
        
        if (!media) {
          console.warn(`Image generation for Pilot '${pilotNameForPrompt}' returned a null/undefined media object.`);
        } else if (!media.url) {
          console.warn(`Image generation for Pilot '${pilotNameForPrompt}' returned a media object without a URL. Media object: ${JSON.stringify(media)}`);
        } else {
          console.log(`Image generation for Pilot '${pilotNameForPrompt}' returned media.url (first 100 chars): ${media.url.substring(0,100)}...`);
        }

        if (media?.url) {
          const base64Data = media.url.split(',')[1];
          const imageBuffer = Buffer.from(base64Data, 'base64');
          const mimeType = media.url.substring(media.url.indexOf(':') + 1, media.url.indexOf(';'));
          const fileExtension = mimeType.split('/')[1] || 'png';
          const fileName = `pilots/${pilotId}.${fileExtension}`;
          
          const bucket = adminStorage.bucket();
          const file = bucket.file(fileName);
          
          await file.save(imageBuffer, {
            metadata: { contentType: mimeType },
            public: true,
          });
          
          generatedAvatarUrl = `https://storage.googleapis.com/${bucket.name}/${fileName}`;
          console.log(`Pilot avatar uploaded to: ${generatedAvatarUrl}`);
        } else {
          console.warn(`Image generation for Pilot did not return a URL. Using placeholder.`);
        }
      } else {
        console.warn(`Firebase Admin Storage not available. Skipping image upload for Pilot. Using placeholder.`);
      }
    } catch (imageGenError) {
        console.error(`Error generating or uploading image for Pilot:`, imageGenError);
    }
    
    const pilotName = textOutput?.name || (input.pilotNameSuggestion || `${chosenSpecies} Pilot ${Math.floor(Math.random() * 1000)}`);
    const backstory = textOutput?.backstory || `A skilled ${chosenSpecies} pilot with a mysterious past.`;
    const pronouns = textOutput?.pronouns || (chosenSpecies === 'AI Construct' ? 'It/Its' : 'They/Them');
    const pilotTrait = textOutput?.pilotTrait || `A uniquely skilled ${chosenSpecies} with remarkable adaptability.`;

    const newPilotData: Omit<Pilot, 'voiceLines'> = {
      id: pilotId,
      name: pilotName,
      species: chosenSpecies,
      avatarUrl: generatedAvatarUrl,
      backstory: backstory,
      pronouns: pronouns,
      pilotTrait: pilotTrait,
    };

    if (adminDb) {
      try {
        await adminDb.collection('pilots').doc(pilotId).set(newPilotData);
        console.log(`Pilot data for '${pilotName}' (ID: ${pilotId}) saved to Firestore.`);
      } catch (dbError) {
        console.error(`Error saving Pilot '${pilotName}' to Firestore:`, dbError);
      }
    } else {
      console.warn('Firestore Admin DB not available. Skipping save for Pilot:', pilotName);
    }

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

