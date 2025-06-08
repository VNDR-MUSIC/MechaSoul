
// use server'
'use server';
/**
 * @fileOverview A flow for generating Mecha Soul Bot designs including image upload to Firebase Storage.
 *
 * - generateMechaBot - A function that handles the Mecha Soul Bot design generation process.
 * - GenerateMechaBotInput - The input type for the generateMechaBot function.
 * - GenerateMechaBotOutput - The return type for the generateMechaBot function, including image URL and detailed text.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { adminStorage } from '@/ai/firebase-admin'; // Import Firebase Admin Storage
import { v4 as uuidv4 } from 'uuid'; // For generating unique filenames

const GenerateMechaBotInputSchema = z.object({
  designPrompt: z
    .string()
    .describe('A detailed description of the desired Mecha Soul Bot design.'),
  botName: z.string().optional().describe('The name of the Mecha Soul Bot.'),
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
    safetySettings: [
      { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_ONLY_HIGH' },
      { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
      { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
      { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_LOW_AND_ABOVE' },
    ],
  },
});

const generateMechaBotFlow = ai.defineFlow(
  {
    name: 'generateMechaBotFlow',
    inputSchema: GenerateMechaBotInputSchema,
    outputSchema: GenerateMechaBotOutputSchema,
  },
  async (input: GenerateMechaBotInput) => {
    const actualBotName = input.botName || `Forge Unit ${Math.floor(Math.random() * 90000) + 10000}`;
    const mechaId = uuidv4(); // Generate a unique ID for this mecha

    let imagePromptText = `Generate a portrait-style image of a Mecha Soul Bot named '${actualBotName}' in a distinct Ghost in the Shell (GITS) Japanese animation style. The Mecha should be the primary focus, well-framed to show most of its vertical structure, suitable for a vertical card display. Description: ${input.designPrompt}. Attempt to subtly incorporate the name '${actualBotName}' as a small insignia, logo, or designation text on the Mecha if possible. The Mecha should look visually stunning, detailed, and fit a mature cyberpunk aesthetic. Set it against a dramatic, slightly darkened atmospheric background to make the Mecha stand out.`;
    
    let botImageUrl = 'https://placehold.co/300x400.png'; // Default placeholder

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

      if (media?.url && adminStorage) {
        // Assuming media.url is a data URI: "data:image/png;base64,..."
        const base64Data = media.url.split(',')[1];
        const imageBuffer = Buffer.from(base64Data, 'base64');
        const mimeType = media.url.substring(media.url.indexOf(':') + 1, media.url.indexOf(';'));
        const fileExtension = mimeType.split('/')[1] || 'png';
        const fileName = `mechas/${mechaId}.${fileExtension}`;
        
        const bucket = adminStorage.bucket(); // Uses default bucket from admin.initializeApp
        const file = bucket.file(fileName);
        
        await file.save(imageBuffer, {
          metadata: { contentType: mimeType },
          public: true, // Make the file publicly readable
        });
        
        // Construct the public URL. Format might vary based on bucket setup.
        // Standard format: https://storage.googleapis.com/[BUCKET_NAME]/[OBJECT_NAME]
        botImageUrl = `https://storage.googleapis.com/${bucket.name}/${fileName}`;
        console.log(`Mecha image uploaded to: ${botImageUrl}`);
      } else if (media?.url) {
        console.warn(`Firebase Admin Storage not available. Using data URI for Mecha '${actualBotName}'.`);
        botImageUrl = media.url; // Fallback to data URI if adminStorage is not init'd
      } else {
        console.warn(`Image generation for Mecha '${actualBotName}' did not return a URL. Using placeholder.`);
      }
    } catch (imageGenError) {
      console.error(`Error generating or uploading image for Mecha '${actualBotName}':`, imageGenError);
      // botImageUrl remains the default placeholder
    }

    const textDetailsResult = await mechaBotTextDetailsPrompt({
      designPrompt: input.designPrompt,
      botName: actualBotName,
    });
    
    const defaultDescription = "A mysterious Mecha forged in the digital ether, its design echoing a gritty cyberpunk future.";
    const defaultBackstory = "Its origins are shrouded in digital mist, spoken of only in hushed whispers within the deep networks.";
    const defaultDesignPhilosophy = "Crafted for an unknown purpose, it embodies a fusion of cutting-edge tech and forgotten cyber-relics.";

    return {
      botImage: botImageUrl,
      botName: actualBotName,
      description: textDetailsResult.output?.description || defaultDescription,
      backstory: textDetailsResult.output?.backstory || defaultBackstory,
      designPhilosophy: textDetailsResult.output?.designPhilosophy || defaultDesignPhilosophy,
    };
  }
);
