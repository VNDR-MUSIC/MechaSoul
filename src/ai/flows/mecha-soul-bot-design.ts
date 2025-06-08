
// use server'
'use server';
/**
 * @fileOverview A flow for generating Mecha Soul Bot designs including image upload to Firebase Storage
 * and data saving to Firestore.
 *
 * - generateMechaBot - A function that handles the Mecha Soul Bot design generation process.
 * - GenerateMechaBotInput - The input type for the generateMechaBot function.
 * - GenerateMechaBotOutput - The return type for the generateMechaBot function, including image URL and detailed text.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { adminStorage, adminDb } from '@/ai/firebase-admin'; // Import Firebase Admin Storage & Firestore
import { v4 as uuidv4 } from 'uuid'; // For generating unique filenames
import type { Mecha } from '@/lib/types'; // Import Mecha type

const GenerateMechaBotInputSchema = z.object({
  designPrompt: z
    .string()
    .describe('A detailed description of the desired Mecha Soul Bot design.'),
  botName: z.string().optional().describe('The name of the Mecha Soul Bot.'),
  // TODO: Add userId: z.string().optional().describe('The ID of the user generating this Mecha.')
});
export type GenerateMechaBotInput = z.infer<typeof GenerateMechaBotInputSchema>;

const MechaBotTextDetailsOutputSchema = z.object({
  description: z.string().describe('A detailed text description of the Mecha Soul Bot, focusing on appearance and abilities.'),
  backstory: z.string().describe('A unique backstory or origin for the Mecha Soul Bot.'),
  designPhilosophy: z.string().describe('The core design philosophy or thematic inspiration behind the Mecha Soul Bot.'),
});

const GenerateMechaBotOutputSchema = z.object({
  botImage: z
    .string()
    .url()
    .describe(
      'A public HTTPS URL to the generated image of the Mecha Soul Bot, stored in Firebase Storage, or a placeholder URL.'
    ),
  botName: z.string().describe('The name of the Mecha Soul Bot (can be the input name or a generated one).'),
  description: MechaBotTextDetailsOutputSchema.shape.description,
  backstory: MechaBotTextDetailsOutputSchema.shape.backstory,
  designPhilosophy: MechaBotTextDetailsOutputSchema.shape.designPhilosophy,
});
export type GenerateMechaBotOutput = z.infer<typeof GenerateMechaBotOutputSchema>;


export async function generateMechaBot(input: GenerateMechaBotInput): Promise<GenerateMechaBotOutput> {
  return generateMechaBotFlow(input);
}

const mechaBotTextDetailsPrompt = ai.definePrompt({
  name: 'mechaBotTextDetailsPrompt',
  input: {schema: z.object({
    designPrompt: GenerateMechaBotInputSchema.shape.designPrompt,
    botName: GenerateMechaBotInputSchema.shape.botName,
  })},
  output: {schema: MechaBotTextDetailsOutputSchema},
  prompt: `You are an AI assistant specialized in generating rich lore for Mecha Soul Bot designs in a style reminiscent of Ghost in the Shell.
An image of the Mecha has already been generated based on the design prompt and its name.
{{#if botName}}The Mecha is named '{{{botName}}}'.{{/if}}
Design Prompt: {{{designPrompt}}}

Based on the design prompt{{#if botName}} and the name '{{{botName}}}'{{/if}}, provide the following:
1.  **Description:** A compelling and detailed description of the Mecha Soul Bot. Focus on its appearance, potential abilities hinted at by the design, and its overall aura, evoking a mature, cyberpunk, Ghost in the Shell aesthetic.
2.  **Backstory:** A unique backstory or origin for the Mecha. How was it created? What notable events has it been part of? What is its primary purpose or legend? (2-3 sentences)
3.  **Design Philosophy:** The core thematic inspiration or design philosophy behind this Mecha. (e.g., "Engineered for deep-space reconnaissance, emphasizing stealth and endurance," or "A guardian forged from salvaged ancient technology, blending the old with the hyper-modern.") (1-2 sentences)

The output should complement an already generated image. Do not mention image generation in your response.
Output only the description, backstory, and designPhilosophy as per the schema.
`,
  config: {
    safetySettings: [ // Safety settings for TEXT generation can remain more standard
      { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_ONLY_HIGH' },
      { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
      { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
      { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
    ],
  },
});

const getInitialMarketValueByRarity = (rarity: Mecha['rarity']): number => {
  switch (rarity) {
    case 'Common': return 50;
    case 'Rare': return 75;
    case 'Epic': return 120;
    case 'Legendary': return 200;
    case 'Mythic': return 300;
    case 'Oni': return 500;
    case "Founder's Legacy": return 250;
    default: return 50;
  }
};

const generateMechaBotFlow = ai.defineFlow(
  {
    name: 'generateMechaBotFlow',
    inputSchema: GenerateMechaBotInputSchema,
    outputSchema: GenerateMechaBotOutputSchema,
  },
  async (input: GenerateMechaBotInput): Promise<GenerateMechaBotOutput> => {
    const actualBotName = input.botName || `Forge Unit ${Math.floor(Math.random() * 90000) + 10000}`;
    const mechaId = uuidv4(); // Generate a unique ID for this mecha

    let botImageUrl = 'https://placehold.co/300x400.png'; // Default placeholder
    let textDetailsOutput: z.infer<typeof MechaBotTextDetailsOutputSchema> | null = null;

    // 1. Generate Text Details
    try {
      console.log(`[MECHA TEXT GEN] Attempting text details generation for Mecha '${actualBotName}'...`);
      const { output } = await mechaBotTextDetailsPrompt({
        designPrompt: input.designPrompt,
        botName: actualBotName,
      });
      if (output) {
        textDetailsOutput = output;
        console.log(`[MECHA TEXT GEN] Text details successfully generated for Mecha '${actualBotName}'.`);
      } else {
        console.warn(`[MECHA TEXT GEN] Mecha text details generation for '${actualBotName}' returned no output. Using defaults.`);
      }
    } catch (textGenError) {
      console.error(`[MECHA TEXT GEN] Error generating text details for Mecha '${actualBotName}':`, textGenError);
      // textDetailsOutput remains null, defaults will be used later
    }

    // 2. Generate Image
    try {
      if (adminStorage) {
        const imagePromptText = `Generate a unique, detailed, portrait-style image of a Mecha Soul Bot. This specific Mecha is named '${actualBotName}'. Its appearance MUST be primarily based on the following description: "${input.designPrompt}". The image produced MUST be a direct visual representation of this text description. The style should be distinct Ghost in the Shell (GITS) Japanese animation. The Mecha should be the main focus, well-framed for a vertical card. Attempt to subtly incorporate the name '${actualBotName}' as a small insignia or designation on the Mecha if visually appropriate. Ensure the Mecha looks visually stunning and fits a mature cyberpunk aesthetic. The background should be dramatic and atmospheric, enhancing the Mecha without distracting from it. Do not generate a generic or stock image; the design must be unique and reflect the provided description.`;
        console.log(`[MECHA IMAGE GEN] Attempting image generation for Mecha '${actualBotName}'...`);
        console.log(`[MECHA IMAGE GEN] Image Prompt Text: ${imagePromptText}`);

        const {media, response} = await ai.generate({ // Destructure response as well for more info
          model: 'googleai/gemini-2.0-flash-exp',
          prompt: [{text: imagePromptText}],
          config: {
            responseModalities: ['TEXT', 'IMAGE'],
            safetySettings: [ // More permissive safety settings for image generation for debugging
                { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
                { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
                { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
                { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
            ],
          },
        });
        
        const fullResponse = await response; // Ensure we await the full response for logging

        if (media?.url) {
          console.log(`[MECHA IMAGE GEN] Image generation for Mecha '${actualBotName}' returned media.url (first 100 chars): ${media.url.substring(0,100)}...`);
          const base64Data = media.url.split(',')[1];
          const imageBuffer = Buffer.from(base64Data, 'base64');
          const mimeType = media.url.substring(media.url.indexOf(':') + 1, media.url.indexOf(';'));
          const fileExtension = mimeType.split('/')[1] || 'png';
          const fileName = `mechas/${mechaId}.${fileExtension}`;

          const bucket = adminStorage.bucket();
          const file = bucket.file(fileName);

          await file.save(imageBuffer, {
            metadata: { contentType: mimeType },
            public: true,
          });

          botImageUrl = `https://storage.googleapis.com/${bucket.name}/${fileName}`;
          console.log(`[MECHA IMAGE GEN] Mecha image successfully generated and uploaded to: ${botImageUrl}`);
        } else {
           console.warn(`[MECHA IMAGE GEN] Image generation for Mecha '${actualBotName}' did NOT return a media.url. Using placeholder.`);
           console.log(`[MECHA IMAGE GEN] Media object from Gemini:`, JSON.stringify(media, null, 2));
           console.log(`[MECHA IMAGE GEN] Full Gemini response object:`, JSON.stringify(fullResponse, null, 2));
        }
      } else {
         console.warn(`[MECHA IMAGE GEN] Firebase Admin Storage not available (check GOOGLE_APPLICATION_CREDENTIALS and FIREBASE_STORAGE_BUCKET env vars). Skipping image upload for Mecha '${actualBotName}'. Using placeholder.`);
      }
    } catch (imageGenError) {
      console.error(`[MECHA IMAGE GEN] Error during image generation or upload for Mecha '${actualBotName}':`, imageGenError);
      console.warn(`[MECHA IMAGE GEN] Using placeholder image for Mecha '${actualBotName}' due to error.`);
    }

    const defaultDescription = "A mysterious Mecha forged in the digital ether, its design echoing a gritty cyberpunk future.";
    const defaultBackstory = "Its origins are shrouded in digital mist, spoken of only in hushed whispers within the deep networks.";
    const defaultDesignPhilosophy = "Crafted for an unknown purpose, it embodies a fusion of cutting-edge tech and forgotten cyber-relics.";

    const finalDescription = textDetailsOutput?.description || defaultDescription;
    const finalBackstory = textDetailsOutput?.backstory || defaultBackstory;
    const finalDesignPhilosophy = textDetailsOutput?.designPhilosophy || defaultDesignPhilosophy;

    const rarity: Mecha['rarity'] = 'Epic';
    const newMechaData: Omit<Mecha, 'voiceLines' | 'pilot' | 'battleHistory' | 'minted' | 'owner'> = {
      id: mechaId,
      name: actualBotName,
      coreClass: 'Custom Build',
      rarity: rarity,
      description: finalDescription,
      backstory: finalBackstory,
      designPhilosophy: finalDesignPhilosophy,
      imageUrl: botImageUrl,
      qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::${mechaId}`,
      stats: {
        power: Math.floor(Math.random() * 30) + 70,
        armor: Math.floor(Math.random() * 30) + 70,
        speed: Math.floor(Math.random() * 30) + 60,
        syncRate: Math.floor(Math.random() * 30) + 70,
        luck: Math.floor(Math.random() * 20) + 50,
      },
      marketValue: getInitialMarketValueByRarity(rarity),
    };

    if (adminDb) {
      try {
        await adminDb.collection('mechas').doc(mechaId).set(newMechaData);
        console.log(`[MECHA DB] Mecha data for '${actualBotName}' (ID: ${mechaId}) saved to Firestore.`);
      } catch (dbError) {
        console.error(`[MECHA DB] Error saving Mecha '${actualBotName}' to Firestore:`, dbError);
      }
    } else {
      console.warn('[MECHA DB] Firestore Admin DB not available. Skipping save for Mecha:', actualBotName);
    }

    return {
      botImage: botImageUrl, 
      botName: actualBotName,
      description: newMechaData.description,
      backstory: newMechaData.backstory || '',
      designPhilosophy: newMechaData.designPhilosophy || '',
    };
  }
);
