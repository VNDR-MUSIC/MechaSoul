
'use server';
/**
 * @fileOverview A flow for generating Pilot characters for Mecha Soul using AI.
 *
 * - generatePilotCharacter - An async function that handles the Pilot generation process.
 */

import {ai} from '@/ai/genkit';
import {googleAI} from '@genkit-ai/googleai';
import {z} from 'genkit';
import { type PilotGenerationInput, type PilotGenerationOutput, PilotGenerationInputSchema, PilotGenerationOutputSchema } from '@/lib/types';
import {adminStorage} from '@/ai/firebase-admin';
import { v4 as uuidv4 } from 'uuid';

export async function generatePilotCharacter(input: PilotGenerationInput): Promise<PilotGenerationOutput> {
  console.log('[PILOT GEN - AI ACTION] Received input:', JSON.stringify(input));
  return pilotGenerationFlow(input);
}

const pilotPrompt = ai.definePrompt({
    name: 'pilotCharacterPrompt',
    input: { schema: PilotGenerationInputSchema },
    output: { schema: PilotGenerationOutputSchema.omit({ avatarUrl: true }) }, // Avatar URL handled separately
    prompt: `You are a character designer for the game MechaSoul: HyperForge Protocol.
Create a unique and compelling pilot character based on the following inputs. Use these inputs as inspiration to create an original character, not a direct copy of any existing fictional character.

Species Preference: {{{speciesPreference}}}
Preferred Sex/Gender: {{{sexPreference}}}
{{#if pilotNameSuggestion}}Suggested Name: {{{pilotNameSuggestion}}}{{/if}}
{{#if pilotDescription}}Pilot Description/Persona: {{{pilotDescription}}}{{/if}}

Generate the following details:
1.  Name: Create a fitting name. If a suggestion is provided, use it as strong inspiration.
2.  Species: Adhere to the species preference. If "Any", choose one from Human, Alien Humanoid, or AI Construct that fits the character concept.
    *   For **Alien Humanoid**, describe unique visual features like skin patterns, extra appendages, unique eye structures, or cultural attire.
    *   For **AI Construct**, describe its physical form: is it a sleek chrome android, a swarm of nanites, a floating holographic projector, or a disembodied digital consciousness?
3.  Sex/Gender: Determine the pilot's sex or gender (Male, Female, Non-binary). If a preference is provided (and not 'Any'), adhere to it. If not applicable (e.g., for some AI constructs if they don't have one) or ambiguous, use 'Unspecified'.
4.  Backstory: A concise and engaging backstory (50-80 words) that logically leads to their specialization. Give them a diverse origin: are they a corporate heir, an underground pit-fighter, a military deserter, a brilliant academic, or a grizzled freight hauler?
5.  Pronouns: Appropriate pronouns for the character (e.g., She/Her, He/Him, They/Them, It/Its for AI Constructs if fitting). Ensure pronouns are consistent with the determined Sex/Gender if applicable.
6.  **Pilot Trait:** A key personality trait or combat specialization (e.g., "Calm Strategist," "Reckless Daredevil," "Cybernetic Savant," "Hotshot Ace"). This trait must logically connect to the stat boost below.
7.  **Boost Type:** Based on the Pilot Trait and description, determine if this pilot provides a specific stat boost. Choose ONE from: Power, Armor, Speed, SyncRate, Luck. For example, a "Cybernetic Savant" should boost 'SyncRate'. A "Heavy Weapons Expert" should boost 'Power'. An "Evasive Ace" should boost 'Speed'. A "Battle-Hardened Veteran" should boost 'Armor'. A "Gambler" should boost 'Luck'. If no specific stat is logically boosted, use 'None'.
8.  **Boost Amount:** If a Boost Type other than 'None' is selected, specify a numerical boost amount (integer, 5-20, typically 5, 10, or 15 for balance). If Boost Type is 'None', this must be 0. The amount should reflect the trait's intensity. A "slight" enhancement might be 5, while an "expert" might be 15.

The visual style should be consistent with a "Ghost in the Shell" (GITS) Japanese animation aesthetic – detailed, somewhat gritty, and futuristic.
Make the pilot distinct and memorable.
`
});

const pilotGenerationFlow = ai.defineFlow(
  {
    name: 'pilotGenerationFlow',
    inputSchema: PilotGenerationInputSchema,
    outputSchema: PilotGenerationOutputSchema,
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
    const imagePromptText = `A masterpiece, award-winning, hyper detailed, ultra-detailed, fantastic portrait of a ${textOutput.sex || 'pilot'} ${textOutput.species} pilot named '${pilotName}'. Description: "${textOutput.backstory || input.pilotDescription || 'A skilled pilot'}". Key trait: "${textOutput.pilotTrait}". Style: Ghost in the Shell (GITS) Japanese animation, cyberpunk aesthetic, detailed character portrait, vertical aspect ratio, insanely detailed, hyper-realistic.`;
    
    console.log(`[PILOT IMAGE GEN - AI FLOW] Attempting image generation for Pilot: ${pilotName}`);

    try {
      console.log(`[PILOT IMAGE GEN - AI FLOW] Calling image generation model...`);
      const { media } = await ai.generate({
        model: googleAI.model('gemini-2.5-flash-image-preview'),
        prompt: [{ text: imagePromptText }],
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
      
      console.log(`[PILOT IMAGE GEN - AI FLOW] Media object received for ${pilotName}. Has URL: ${!!media?.url}`);

      if (media?.url && media.url.startsWith('data:image')) {
        const imageDataUri = media.url;
        console.log(`[PILOT IMAGE GEN - AI FLOW] Successfully generated image data URI for ${pilotName}. Length: ${imageDataUri.length}`);
        
        if (adminStorage) {
            console.log(`[PILOT IMAGE GEN - AI FLOW] adminStorage is available. Attempting Firebase Storage upload for ${pilotName}.`);
            try {
                const matches = imageDataUri.match(/^data:(image\/(.+));base64,(.*)$/);
                if (!matches || matches.length !== 4) {
                    throw new Error("Could not parse image data URI.");
                }
                const [, mimeType, fileExtension, base64Data] = matches;
                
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
                
            } catch (uploadError: any) {
                console.error(`[PILOT IMAGE GEN - AI FLOW] Firebase Storage upload FAILED for ${pilotName}:`, uploadError);
                avatarUrl = null; 
            }
        } else {
             console.warn(`[PILOT IMAGE GEN - AI FLOW] adminStorage not configured. Skipping Firebase Storage upload for ${pilotName}.`);
             avatarUrl = null; // Or keep the data URI
        }
      } else {
        console.warn(`[PILOT IMAGE GEN - AI FLOW] Image generation did NOT return a valid data URI for ${pilotName}. avatarUrl will be null.`);
        avatarUrl = null;
      }
    } catch (error: any) {
      console.error(`[PILOT IMAGE GEN - AI FLOW] Error during image generation for ${pilotName}:`, error);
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
    
