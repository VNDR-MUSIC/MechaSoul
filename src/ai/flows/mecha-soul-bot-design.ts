// use server'
'use server';
/**
 * @fileOverview A flow for generating Mecha Soul Bot designs using AI-assisted creation.
 *
 * - generateMechaBot - A function that handles the Mecha Soul Bot design generation process.
 * - GenerateMechaBotInput - The input type for the generateMechaBot function.
 * - GenerateMechaBotOutput - The return type for the generateMechaBot function, including image and description.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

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
    .describe(
      'A data URI containing the generated image of the Mecha Soul Bot, in base64 format.'
    ),
  botDescription: z.string().describe('A description of the generated Mecha Soul Bot.'),
});
export type GenerateMechaBotOutput = z.infer<typeof GenerateMechaBotOutputSchema>;

// Schema for the text description generation part
const MechaBotDescriptionOutputSchema = z.object({
  botDescription: z.string().describe('A detailed text description of the Mecha Soul Bot.'),
});

export async function generateMechaBot(input: GenerateMechaBotInput): Promise<GenerateMechaBotOutput> {
  return generateMechaBotFlow(input);
}

// Prompt for generating the text description of the Mecha
const mechaBotTextDescriptionPrompt = ai.definePrompt({
  name: 'mechaBotTextDescriptionPrompt',
  input: {schema: z.object({
    designPrompt: GenerateMechaBotInputSchema.shape.designPrompt,
    botName: GenerateMechaBotInputSchema.shape.botName,
  })},
  output: {schema: MechaBotDescriptionOutputSchema},
  prompt: `You are an AI assistant specialized in generating descriptions for Mecha Soul Bot designs in a style reminiscent of Ghost in the Shell.
An image of the Mecha has already been generated based on the design prompt and its name.
{{#if botName}}The Mecha is named '{{{botName}}}'.{{/if}}
Design Prompt: {{{designPrompt}}}

Based on the design prompt{{#if botName}} and the name '{{{botName}}}'{{/if}}, provide a compelling and detailed description of the Mecha Soul Bot.
Focus on its appearance, potential abilities hinted at by the design, and its overall aura, evoking a mature, cyberpunk, Ghost in the Shell aesthetic.
The description should complement an already generated image. Do not mention image generation in your response.
Output only the botDescription.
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
    let imagePromptText = `Generate an image of a Mecha Soul Bot in a distinct Ghost in the Shell (GITS) Japanese animation style. Description: ${input.designPrompt}. The Mecha should look visually stunning, detailed, and fit a mature cyberpunk aesthetic. Set it against a dramatic, slightly darkened atmospheric background to make the Mecha stand out.`;
    if (input.botName) {
      imagePromptText = `Generate an image of a Mecha Soul Bot named '${input.botName}' in a distinct Ghost in the Shell (GITS) Japanese animation style. Description: ${input.designPrompt}. Attempt to subtly incorporate the name '${input.botName}' as a small insignia, logo, or designation text on the Mecha if possible. The Mecha should look visually stunning, detailed, and fit a mature cyberpunk aesthetic. Set it against a dramatic, slightly darkened atmospheric background to make the Mecha stand out.`;
    }

    const {media} = await ai.generate({
      model: 'googleai/gemini-2.0-flash-exp',
      prompt: [{text: imagePromptText}],
      config: {
        responseModalities: ['TEXT', 'IMAGE'],
         safetySettings: [ // Safety settings for image generation
            { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_ONLY_HIGH' },
            { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
            { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
            { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_LOW_AND_ABOVE' },
        ],
      },
    });

    // Generate the text description
    const descriptionResult = await mechaBotTextDescriptionPrompt({
      designPrompt: input.designPrompt,
      botName: input.botName,
    });
    
    const botDescription = descriptionResult.output?.botDescription || "A mysterious Mecha forged in the digital ether, its design echoing a gritty cyberpunk future.";

    return {
      botImage: media.url,
      botDescription: botDescription,
    };
  }
);
