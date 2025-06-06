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

export async function generateMechaBot(input: GenerateMechaBotInput): Promise<GenerateMechaBotOutput> {
  return generateMechaBotFlow(input);
}

const mechaBotDesignPrompt = ai.definePrompt({
  name: 'mechaBotDesignPrompt',
  input: {schema: GenerateMechaBotInputSchema},
  output: {schema: GenerateMechaBotOutputSchema},
  prompt: `You are an AI assistant specialized in generating Mecha Soul Bot designs.

  Based on the provided description, create a unique and visually stunning Mecha Soul Bot design in the style of Japanese animation.

  Description: {{{designPrompt}}}

  Output a detailed description of the bot along with a data URI containing the generated image of the Mecha Soul Bot. Ensure that the botImage contains the correct MIME type and base64 encoding of the image.
  The botDescription will describe the generated image.

  Here is an example of the data URI format:
  data:<mimetype>;base64,<encoded_data>
  `, // Modified prompt to include detailed instructions for data URI
  config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_LOW_AND_ABOVE',
      },
    ],
  },
});

const generateMechaBotFlow = ai.defineFlow(
  {
    name: 'generateMechaBotFlow',
    inputSchema: GenerateMechaBotInputSchema,
    outputSchema: GenerateMechaBotOutputSchema,
  },
  async input => {
    const {media} = await ai.generate({
      model: 'googleai/gemini-2.0-flash-exp',
      prompt: [
        {text: `Generate an image of a Mecha Soul Bot, based on the following description: ${input.designPrompt}`},
      ],
      config: {
        responseModalities: ['TEXT', 'IMAGE'],
      },
    });

    const botDescription = (await mechaBotDesignPrompt({
      designPrompt: input.designPrompt,
      botImage: media.url,
    })) as any;

    return {
      botImage: media.url,
      botDescription: botDescription.output.botDescription,
    };
  }
);
