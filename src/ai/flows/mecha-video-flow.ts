
'use server';
/**
 * @fileOverview A flow for generating a dynamic "action pose" video for a Mecha
 * using an existing image as a reference.
 *
 * This flow takes a Mecha's details, including its image URL, and uses the Veo
 * image-to-video model to generate a short, animated clip. The result is
 * uploaded to Firebase Storage.
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/googleai';
import { z } from 'zod';
import { adminStorage } from '@/ai/firebase-admin';
import { v4 as uuidv4 } from 'uuid';
import { Readable } from 'stream';
import { Buffer } from 'buffer';


const GenerateMechaVideoInputSchema = z.object({
  mechaId: z.string().describe("The unique ID of the Mecha."),
  mechaName: z.string().describe("The name of the Mecha."),
  mechaDescription: z.string().describe("A detailed description of the Mecha to guide the animation."),
  mechaImageUrl: z.string().url().describe("The public URL of the Mecha's static image."),
});
export type GenerateMechaVideoInput = z.infer<typeof GenerateMechaVideoInputSchema>;

const GenerateMechaVideoOutputSchema = z.object({
  videoUrl: z.string().url().describe('Public URL of the generated video in Firebase Storage.'),
});
export type GenerateMechaVideoOutput = z.infer<typeof GenerateMechaVideoOutputSchema>;


/**
 * Fetches an image from a public URL and returns it as a Base64 encoded data URI.
 * @param imageUrl The public URL of the image.
 * @returns A promise that resolves to the data URI string.
 */
async function imageUrlToDataUri(imageUrl: string): Promise<string> {
  const nodeFetch = (await import('node-fetch')).default;
  const response = await nodeFetch(imageUrl);
  if (!response.ok) {
    throw new Error(`Failed to fetch image from ${imageUrl}. Status: ${response.status}`);
  }
  const imageBuffer = await response.buffer();
  const mimeType = response.headers.get('content-type') || 'image/png';
  return `data:${mimeType};base64,${imageBuffer.toString('base64')}`;
}


/**
 * Downloads a video from a Google-signed URL and uploads it to Firebase Storage.
 */
async function uploadVideoToFirebase(signedUrl: string, destinationPath: string): Promise<string> {
    if (!adminStorage) {
        throw new Error("Firebase Admin Storage is not configured. Cannot upload video.");
    }

    const nodeFetch = (await import('node-fetch')).default;
    const apiKey = process.env.GENAI_API_KEY || process.env.GOOGLE_API_KEY;
    if (!apiKey) {
        throw new Error("Google API key is required for downloading the generated video.");
    }
    
    const downloadResponse = await nodeFetch(`${signedUrl}&key=${apiKey}`);
    
    if (!downloadResponse.ok || !downloadResponse.body) {
        throw new Error(`Failed to download video from signed URL. Status: ${downloadResponse.status}`);
    }

    const bucket = adminStorage.bucket();
    const file = bucket.file(destinationPath);
    const writeStream = file.createWriteStream({
        metadata: { contentType: 'video/mp4' },
    });

    return new Promise((resolve, reject) => {
        downloadResponse.body.pipe(writeStream)
            .on('finish', async () => {
                try {
                    await file.makePublic();
                    resolve(file.publicUrl());
                } catch (e) {
                    reject(new Error(`Failed to make video public: ${(e as Error).message}`));
                }
            })
            .on('error', (e) => {
                reject(new Error(`Firebase Storage upload failed: ${(e as Error).message}`));
            });
    });
}


const generateMechaVideoFlow = ai.defineFlow(
  {
    name: 'generateMechaActionVideoFlow',
    inputSchema: GenerateMechaVideoInputSchema,
    outputSchema: GenerateMechaVideoOutputSchema,
  },
  async (input) => {
    console.log('[MECHA VIDEO] Starting video generation for:', input.mechaName);
    
    // 1. Convert the input image URL to a data URI
    const imageDataUri = await imageUrlToDataUri(input.mechaImageUrl);

    // 2. Generate the video using the image as a reference
    let { operation } = await ai.generate({
      model: googleAI.model('veo-2.0-generate-001'),
      prompt: [
        { text: `Make this Mecha, named ${input.mechaName}, perform a short, dynamic, cinematic action pose. Focus on subtle movements: powering up, scanning the area, a weapon charging, or shifting its stance. Description for context: "${input.mechaDescription}". The animation should be smooth and high-quality.` },
        { media: { url: imageDataUri } },
      ],
      config: {
        durationSeconds: 4,
        aspectRatio: '9:16', // Portrait aspect ratio suitable for cards
      },
    });

    if (!operation) {
      throw new Error('Expected the model to return a long-running operation for video generation.');
    }
    
    console.log('[MECHA VIDEO] Operation started. Polling for completion...');
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000)); // Poll every 5 seconds
      operation = await ai.checkOperation(operation);
      console.log('[MECHA VIDEO] Polling... Done:', operation.done);
    }

    if (operation.error) {
      console.error('[MECHA VIDEO] Video generation operation failed:', operation.error);
      throw new Error(`Video generation failed: ${operation.error.message}`);
    }

    const videoPart = operation.output?.message?.content.find(p => p.media && p.media.contentType === 'video/mp4');
    if (!videoPart || !videoPart.media?.url) {
      throw new Error('No video content found in the completed operation result.');
    }
    
    console.log('[MECHA VIDEO] Generation complete. Uploading to Firebase Storage...');
    const videoFileName = `mecha_videos/${input.mechaId}_${uuidv4()}.mp4`;
    const publicUrl = await uploadVideoToFirebase(videoPart.media.url, videoFileName);
    console.log('[MECHA VIDEO] Upload successful. Public URL:', publicUrl);

    return { videoUrl: publicUrl };
  }
);

// Exported server action for frontend use
export async function generateMechaVideo(input: GenerateMechaVideoInput): Promise<GenerateMechaVideoOutput> {
  return generateMechaVideoFlow(input);
}
