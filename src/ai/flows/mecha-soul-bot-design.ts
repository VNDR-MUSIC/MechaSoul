
// use server'
'use server';
/**
 * @fileOverview A flow for generating Mecha Soul Bot designs including image upload to Firebase Storage
 * and data saving to Firestore. (Genesis Moment - Simplified for image generation debugging)
 *
 * - generateMechaBot - A function that handles the Mecha Soul Bot design generation process.
 * - GenerateMechaBotInput - The input type for the generateMechaBot function.
 * - GenerateMechaBotOutput - The return type for the generateMechaBot function, including image URL and detailed text.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { adminStorage } from '@/ai/firebase-admin'; // Import Firebase Admin Storage


const GenerateMechaBotInputSchema = z.object({
  designPrompt: z
    .string()
    .describe('A detailed description of the desired Mecha Soul Bot design.'),
  botName: z.string().optional().describe('The name of the Mecha Soul Bot.'),
});
export type GenerateMechaBotInput = z.infer<typeof GenerateMechaBotInputSchema>;

const GenerateMechaBotOutputSchema = z.object({
  botImage: z
    .string()
    .url()
    .describe(
      'A public HTTPS URL to the generated image of the Mecha Soul Bot, stored in Firebase Storage, or a placeholder URL.'
    ),
  botName: z.string().describe('The name of the Mecha Soul Bot (can be the input name or a generated one).'),
});
export type GenerateMechaBotOutput = z.infer<typeof GenerateMechaBotOutputSchema>;


export async function generateMechaBot(input: GenerateMechaBotInput): Promise<GenerateMechaBotOutput> {
  return generateMechaBotFlow(input);
}

const generateMechaBotFlow = ai.defineFlow(
  {
    name: 'generateMechaBotFlow_Genesis', // Keep a distinct name for clarity during this phase
    inputSchema: GenerateMechaBotInputSchema,
    outputSchema: GenerateMechaBotOutputSchema,
  },
  async (input: GenerateMechaBotInput): Promise<GenerateMechaBotOutput> => {
    const actualBotName = input.botName || `Forge Unit ${Math.floor(Math.random() * 90000) + 10000}`;
    const mechaId = crypto.randomUUID(); // Reverted to crypto.randomUUID()

    let botImageUrl = 'https://placehold.co/300x400.png'; // Default placeholder

    // 1. Generate Image
    try {
      if (adminStorage) {
        // Simplified prompt - directly using user's design prompt
        const imagePromptText = `A Mecha named '${actualBotName}'. Design: "${input.designPrompt}".`;
        
        console.log(`[MECHA IMAGE GEN - GENESIS] Attempting image generation for Mecha '${actualBotName}'...`);
        console.log(`[MECHA IMAGE GEN - GENESIS] Image Prompt Text for Gemini: ${imagePromptText}`);

        const generationResult = await ai.generate({
          model: 'googleai/gemini-2.0-flash-exp',
          prompt: [{text: imagePromptText}],
          config: {
            responseModalities: ['TEXT', 'IMAGE'],
            safetySettings: [ // Most permissive settings
                { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
                { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
                { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
                { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
            ],
          },
        });
        
        const media = generationResult.media;
        const fullOutputDetails = generationResult.output; // Captures the full response structure

        if (media?.url) {
          console.log(`[MECHA IMAGE GEN - GENESIS] Image generation returned media.url (first 100 chars): ${media.url.substring(0,100)}...`);
          const base64Data = media.url.split(',')[1];
          const imageBuffer = Buffer.from(base64Data, 'base64');
          const mimeType = media.url.substring(media.url.indexOf(':') + 1, media.url.indexOf(';'));
          const fileExtension = mimeType.split('/')[1] || 'png';
          const fileName = `mechas/${mechaId}.${fileExtension}`; // Use the new mechaId

          const bucket = adminStorage.bucket();
          const file = bucket.file(fileName);

          await file.save(imageBuffer, {
            metadata: { contentType: mimeType },
            public: true,
          });

          botImageUrl = `https://storage.googleapis.com/${bucket.name}/${fileName}`;
          console.log(`[MECHA IMAGE GEN - GENESIS] Mecha image successfully generated and uploaded to: ${botImageUrl}`);
        } else {
           console.warn(`[MECHA IMAGE GEN - GENESIS] Image generation for Mecha '${actualBotName}' did NOT return a media.url. Using placeholder.`);
           console.log(`[MECHA IMAGE GEN - GENESIS] Media object from Gemini:`, JSON.stringify(media, null, 2));
           console.log(`[MECHA IMAGE GEN - GENESIS] Full Gemini output details:`, JSON.stringify(fullOutputDetails, null, 2)); // Log the full response
        }
      } else {
         console.warn(`[MECHA IMAGE GEN - GENESIS] Firebase Admin Storage not available. Skipping image upload for Mecha '${actualBotName}'. Using placeholder.`);
      }
    } catch (imageGenError) {
      console.error(`[MECHA IMAGE GEN - GENESIS] Error during image generation or upload for Mecha '${actualBotName}':`, imageGenError);
      console.warn(`[MECHA IMAGE GEN - GENESIS] Using placeholder image for Mecha '${actualBotName}' due to error.`);
    }

    // Text details generation and Firestore saving are temporarily removed for "Genesis Moment"

    return {
      botImage: botImageUrl,
      botName: actualBotName,
    };
  }
);
