
'use server';
/**
 * @fileOverview A flow for generating Pilot characters for Mecha Soul using AI.
 *
 * - generatePilotCharacter - An async function that handles the Pilot generation process.
 * - PilotGenerationInput (imported from types) - The input type for the generatePilotCharacter function.
 * - PilotGenerationOutput (imported from types) - The return type for the generatePilotCharacter function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import type { PilotGenerationInput as PilotGenInputType, PilotGenerationOutput as PilotGenOutputType } from '@/lib/types';
import { type Species, type PilotSex, type StatBoostType } from '@/lib/types';
import {adminStorage} from '@/ai/firebase-admin';
import { v4 as uuidv4 } from 'uuid';

// Schemas are defined locally now
const SpeciesEnumSchema = z.enum(['Human', 'Alien Humanoid', 'AI Construct']);
const PilotSexEnumSchema = z.enum(['Male', 'Female', 'Non-binary', 'Unspecified']);
const StatBoostTypeEnumSchema = z.enum(['Power', 'Armor', 'Speed', 'SyncRate', 'Luck', 'None']);


const PilotInputSchema = z.object({
  pilotDescription: z.string().optional().describe('A detailed description or persona for the pilot.'),
  pilotNameSuggestion: z.string().optional().describe('A suggested name for the pilot.'),
  speciesPreference: z.enum(['Human', 'Alien Humanoid', 'AI Construct', 'Any']).default('Any').describe('Preferred species for the pilot. "Any" allows AI choice.'),
  sexPreference: z.enum([...PilotSexEnumSchema.options, 'Any']).default('Any').optional().describe('Preferred sex/gender for the pilot. "Any" allows AI choice.'),
});

// Output schema matches PilotGenerationOutput from types.ts
const PilotOutputSchema = z.object({
  name: z.string().describe('The full name of the pilot.'),
  species: SpeciesEnumSchema.describe('The species of the pilot (Human, Alien Humanoid, or AI Construct).'),
  sex: PilotSexEnumSchema.describe('The sex/gender of the pilot (Male, Female, Non-binary, or Unspecified).'),
  avatarUrl: z.string().url().nullable().optional().describe('A public HTTPS URL to a portrait image of the Pilot. This could be a data URI if not uploaded, or null.'),
  backstory: z.string().optional().describe('A brief backstory or biographical information for the pilot.'),
  pronouns: z.string().optional().describe('The pronouns the pilot uses (e.g., She/Her, They/Them, He/Him, It/Its).'),
  pilotTrait: z.string().describe('A key trait or specialization of the pilot (e.g., "Calm Strategist", "Reckless Daredevil", "Cybernetic Savant", "Boosts Mecha Power slightly"). This trait should hint at potential stat boosts.'),
  boostType: StatBoostTypeEnumSchema.optional().default('None').describe("The primary Mecha stat this pilot boosts (Power, Armor, Speed, SyncRate, Luck). If 'None' or unspecified, no direct stat boost is implied from this field, rely on trait description only."),
  boostAmount: z.number().int().min(0).max(20).optional().default(0).describe("The amount of the stat boost, if any (e.g., 5, 10, 15). Applies to the boostType. Keep boosts balanced, typically 5-10 for noticeable effects, max 20 for very specialized pilots."),
});


export async function generatePilotCharacter(input: PilotGenInputType): Promise<PilotGenOutputType> {
  console.log('[PILOT GEN - AI ACTION] Received input:', JSON.stringify(input));
  return pilotGenerationFlow(input);
}

const pilotPrompt = ai.definePrompt({
    name: 'pilotCharacterPrompt',
    input: { schema: PilotInputSchema },
    output: { schema: PilotOutputSchema.omit({ avatarUrl: true }) }, // Avatar URL handled separately
    prompt: `You are a character designer for the game MechaSoul: HyperForge Protocol.
Create a unique and compelling pilot character based on the following inputs:

Species Preference: {{{speciesPreference}}}
Preferred Sex/Gender: {{{sexPreference}}}
{{#if pilotNameSuggestion}}Suggested Name: {{{pilotNameSuggestion}}}{{/if}}
{{#if pilotDescription}}Pilot Description/Persona: {{{pilotDescription}}}{{/if}}

Generate the following details:
1.  Name: Create a fitting name. If a suggestion is provided, use it as strong inspiration.
2.  Species: Adhere to the species preference. If "Any", choose one from Human, Alien Humanoid, or AI Construct that fits the character concept.
3.  Sex/Gender: Determine the pilot's sex or gender (Male, Female, Non-binary). If a preference is provided (and not 'Any'), adhere to it. If not applicable (e.g., for some AI constructs if they don't have one) or ambiguous, use 'Unspecified'.
4.  Backstory: A concise and engaging backstory (50-80 words).
5.  Pronouns: Appropriate pronouns for the character (e.g., She/Her, He/Him, They/Them, It/Its for AI Constructs if fitting). Ensure pronouns are consistent with the determined Sex/Gender if applicable.
6.  Pilot Trait: A key personality trait or combat specialization (e.g., "Calm Strategist", "Reckless Daredevil", "Cybernetic Savant who excels at boosting Mecha Armor", "Hotshot Ace that slightly enhances Mecha Speed"). This trait should be descriptive and subtly hint at a potential stat boost.
7.  Boost Type: Based on the Pilot Trait, determine if this pilot provides a specific stat boost to their Mecha. Choose from: Power, Armor, Speed, SyncRate, Luck. If no specific stat is boosted, use 'None'.
8.  Boost Amount: If a Boost Type other than 'None' is selected, specify a numerical boost amount (integer, 0-20, typically 5, 10, or 15 for balance). If Boost Type is 'None', this should be 0 or omitted. Example: A "Power Specialist" trait might give a Boost Type of "Power" and a Boost Amount of 10.

The visual style should be consistent with a "Ghost in the Shell" (GITS) Japanese animation aesthetic – detailed, somewhat gritty, and futuristic.
Make the pilot distinct and memorable. If Alien Humanoid, describe unique visual features. If AI Construct, describe its physical form or digital essence.
`
});

const pilotGenerationFlow = ai.defineFlow(
  {
    name: 'pilotGenerationFlow',
    inputSchema: PilotInputSchema,
    outputSchema: PilotOutputSchema,
  },
  async (input) => {
    console.log('[PILOT GEN - AI FLOW] Received input:', JSON.stringify(input));

    // 1. Generate Pilot Text Details
    const { output: textOutput } = await pilotPrompt(input);
    if (!textOutput) {
      console.error('[PILOT GEN - AI FLOW] Failed to generate Pilot text details from prompt.');
      throw new Error('Failed to generate Pilot text details.');
    }
    const pilotName = textOutput.name || `Pilot-${Date.now().toString().slice(-4)}`;
    console.log(`[PILOT GEN - AI FLOW] Generated text details for: ${pilotName}`);
    console.log(`[PILOT GEN - AI FLOW] Generated boostType: ${textOutput.boostType}, boostAmount: ${textOutput.boostAmount}`);


    // 2. Generate Pilot Avatar Image
    let avatarUrl: string | null = null;
    const imagePromptText = `A detailed portrait of a ${textOutput.sex || 'pilot'} ${textOutput.species} pilot named '${pilotName}'. Description: "${textOutput.backstory || input.pilotDescription || 'A skilled pilot'}". Key trait: "${textOutput.pilotTrait}". Style: Ghost in the Shell (GITS) Japanese animation, cyberpunk aesthetic, detailed character portrait, vertical aspect ratio.`;
    
    console.log(`[PILOT IMAGE GEN - AI FLOW] Attempting image generation for Pilot: ${pilotName}`);

    try {
      console.log(`[PILOT IMAGE GEN - AI FLOW] Calling Gemini for image generation...`);
      const { media } = await ai.generate({
        model: 'googleai/gemini-2.0-flash-preview-image-generation',
        prompt: imagePromptText,
        config: {
          responseModalities: ['TEXT', 'IMAGE'],
           safetySettings: [
            { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
            { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
            { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
            { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
          ],
        },
      });
      
      console.log(`[PILOT IMAGE GEN - AI FLOW] Media object received from Gemini for ${pilotName}. Has URL: ${!!media?.url}`);

      if (media?.url && media.url.startsWith('data:image')) {
        const imageDataUri = media.url;
        console.log(`[PILOT IMAGE GEN - AI FLOW] Successfully generated image data URI for ${pilotName}. Length: ${imageDataUri.length}`);
        
        if (adminStorage) {
            console.log(`[PILOT IMAGE GEN - AI FLOW] adminStorage is available. Attempting Firebase Storage upload for ${pilotName}.`);
            try {
                const matches = imageDataUri.match(/^data:(image\/(.+));base64,(.*)$/);
                if (matches && matches.length === 4) {
                    const mimeType = matches[1];
                    const fileExtension = matches[2];
                    const base64Data = matches[3];
                    const buffer = Buffer.from(base64Data, 'base64');
                    const pilotIdForFilename = textOutput.name.replace(/\s+/g, '_') || `pilot_${Date.now()}`;
                    const uniqueFilenamePart = uuidv4();
                    const fileName = `pilots/${pilotIdForFilename}_${uniqueFilenamePart}.${fileExtension}`;
                    const file = adminStorage.bucket().file(fileName);
                    
                    console.log(`[PILOT IMAGE GEN - AI FLOW] Uploading ${fileName} to Firebase Storage...`);
                    await file.save(buffer, { metadata: { contentType: mimeType } });
                    await file.makePublic();
                    avatarUrl = file.publicUrl();
                    console.log(`[PILOT IMAGE GEN - AI FLOW] Pilot avatar successfully uploaded to Firebase Storage: ${avatarUrl}`);
                } else {
                    console.warn(`[PILOT IMAGE GEN - AI FLOW] Could not parse data URI for Firebase Storage upload for ${pilotName}. Setting avatarUrl to null.`);
                    avatarUrl = null;
                }
            } catch (uploadError: any) {
                console.error(`[PILOT IMAGE GEN - AI FLOW] Firebase Storage upload FAILED for ${pilotName}:`, uploadError.message || uploadError);
                console.log(`[PILOT IMAGE GEN - AI FLOW] Firebase Storage upload FAILED. Setting avatarUrl to null as a fallback.`);
                avatarUrl = null; 
            }
        } else {
             console.warn(`[PILOT IMAGE GEN - AI FLOW] adminStorage not configured. Skipping Firebase Storage upload for ${pilotName}. Setting avatarUrl to null.`);
             avatarUrl = null;
        }
      } else {
        console.warn(`[PILOT IMAGE GEN - AI FLOW] Image generation did NOT return a valid data URI from Gemini for ${pilotName}. avatarUrl will be null.`);
        avatarUrl = null;
      }
    } catch (error: any) {
      console.error(`[PILOT IMAGE GEN - AI FLOW] Error during Gemini image generation for ${pilotName}:`, error.message || error);
      avatarUrl = null;
    }

    console.log(`[PILOT GEN - AI FLOW] Final avatarUrl for ${pilotName}: ${avatarUrl || 'null'}`);
    return {
      ...textOutput,
      name: pilotName,
      avatarUrl: avatarUrl,
      boostType: textOutput.boostType || 'None',
      boostAmount: textOutput.boostAmount || 0,
    };
  }
);
