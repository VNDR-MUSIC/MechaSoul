'use server';
/**
 * @fileOverview A flow for generating videos from a source image and a text prompt.
 * This has been updated to use the Veo 3 model for higher quality and reliability.
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/googleai';
import { v4 as uuidv4 } from 'uuid';
import {
  type GenerateImageToVideoInput,
  GenerateImageToVideoInputSchema,
  type GenerateImageToVideoOutput,
  GenerateImageToVideoOutputSchema,
} from '@/lib/types';
import { uploadVideoToFirebase } from './theme-generation-flow';

const generateImageToVideoFlow = ai.defineFlow(
  {
    name: 'generateImageToVideoFlow',
    inputSchema: GenerateImageToVideoInputSchema,
    outputSchema: GenerateImageToVideoOutputSchema,
  },
  async (input) => {
    console.log('[IMAGE-TO-VIDEO] Starting video generation from image with Veo 3.', input);

    let { operation } = await ai.generate({
      model: googleAI.model('veo-3.0-generate-preview'),
      prompt: [
        { text: input.prompt },
        { media: { url: input.imageUrl } },
      ],
      config: {
        personGeneration: 'allow_all', // Veo 3 uses 'allow_all'
      },
    });

    if (!operation) {
      throw new Error('Expected the Veo model to return a long-running operation.');
    }

    console.log('[IMAGE-TO-VIDEO] Operation started. Polling for completion...');
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000));
      operation = await ai.checkOperation(operation);
      console.log('[IMAGE-TO-VIDEO] Polling... Done:', operation.done);
    }

    if (operation.error) {
      console.error('[IMAGE-TO-VIDEO] Video generation operation failed:', operation.error);
      throw new Error(`Video generation failed: ${operation.error.message}`);
    }

    // Correctly find the video part, allowing for generic video/* content type
    const videoPart = operation.output?.message?.content.find(p => p.media && p.media.contentType?.includes('video'));
    if (!videoPart || !videoPart.media?.url) {
      throw new Error('No video content found in the completed operation result.');
    }

    console.log('[IMAGE-TO-VIDEO] Generation complete. Uploading to Firebase Storage...');
    const videoFileName = `generated-videos/${uuidv4()}.mp4`;
    const publicUrl = await uploadVideoToFirebase(videoPart.media.url, videoFileName);
    console.log('[IMAGE-TO-VIDEO] Upload successful. Public URL:', publicUrl);

    return { videoUrl: publicUrl };
  }
);

export async function generateImageToVideo(input: GenerateImageToVideoInput): Promise<GenerateImageToVideoOutput> {
  return generateImageToVideoFlow(input);
}
