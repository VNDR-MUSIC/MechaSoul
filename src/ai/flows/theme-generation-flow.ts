
'use server';
/**
 * @fileOverview Flows for generating theme assets like videos and images using AI.
 *
 * This file contains Genkit flows for creating visual assets for the application's
 * theme, such as background videos and icons. The generated media is uploaded to
 * Firebase Storage and its public URL is returned.
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/googleai';
import { z } from 'zod';
import { adminStorage } from '@/ai/firebase-admin';
import { v4 as uuidv4 } from 'uuid';
import { Readable } from 'stream';


// Schema for generating a theme video
const GenerateVideoInputSchema = z.object({
  prompt: z.string().describe('A descriptive prompt for the video generation model.'),
});
export type GenerateVideoInput = z.infer<typeof GenerateVideoInputSchema>;

const GenerateVideoOutputSchema = z.object({
  videoUrl: z.string().url().describe('Public URL of the generated video in Firebase Storage.'),
});
export type GenerateVideoOutput = z.infer<typeof GenerateVideoOutputSchema>;


// Schema for generating a theme image
const GenerateImageInputSchema = z.object({
  prompt: z.string().describe('A descriptive prompt for the image generation model.'),
});
export type GenerateImageInput = z.infer<typeof GenerateImageInputSchema>;

const GenerateImageOutputSchema = z.object({
  imageUrl: z.string().url().describe('Public URL of the generated image in Firebase Storage.'),
});
export type GenerateImageOutput = z.infer<typeof GenerateImageOutputSchema>;


/**
 * Downloads a video from a Google-signed URL and uploads it to Firebase Storage.
 * @param signedUrl The temporary signed URL from the video generation service.
 * @param destinationPath The path in Firebase Storage to save the video.
 * @returns The public URL of the uploaded video.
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
    
    // Append API key to the signed URL for authentication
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


// Flow for video generation
const generateVideoFlow = ai.defineFlow(
  {
    name: 'generateThemeVideoFlow',
    inputSchema: GenerateVideoInputSchema,
    outputSchema: GenerateVideoOutputSchema,
  },
  async (input) => {
    console.log('[THEME VIDEO] Starting video generation with prompt:', input.prompt);
    
    let { operation } = await ai.generate({
      model: googleAI.model('veo-2.0-generate-001'),
      prompt: input.prompt,
      config: {
        durationSeconds: 5,
        aspectRatio: '16:9',
      },
    });

    if (!operation) {
      throw new Error('Expected the model to return a long-running operation.');
    }
    
    console.log('[THEME VIDEO] Operation started. Polling for completion...');
    // Poll for completion, waiting between checks
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000)); // 5-second wait
      operation = await ai.checkOperation(operation);
      console.log('[THEME VIDEO] Polling... Done:', operation.done);
    }

    if (operation.error) {
      console.error('[THEME VIDEO] Video generation operation failed:', operation.error);
      throw new Error(`Video generation failed: ${operation.error.message}`);
    }

    const videoPart = operation.output?.message?.content.find(p => p.media && p.media.contentType === 'video/mp4');
    if (!videoPart || !videoPart.media?.url) {
      throw new Error('No video content found in the completed operation result.');
    }
    
    console.log('[THEME VIDEO] Generation complete. Uploading to Firebase Storage...');
    const videoFileName = `theme_assets/videos/${uuidv4()}.mp4`;
    const publicUrl = await uploadVideoToFirebase(videoPart.media.url, videoFileName);
    console.log('[THEME VIDEO] Upload successful. Public URL:', publicUrl);

    return { videoUrl: publicUrl };
  }
);


// Flow for image generation
const generateImageFlow = ai.defineFlow(
  {
    name: 'generateThemeImageFlow',
    inputSchema: GenerateImageInputSchema,
    outputSchema: GenerateImageOutputSchema,
  },
  async (input) => {
    console.log('[THEME IMAGE] Starting image generation with prompt:', input.prompt);

    const { media } = await ai.generate({
      model: 'googleai/gemini-2.0-flash-preview-image-generation',
      prompt: input.prompt,
      config: {
        responseModalities: ['TEXT', 'IMAGE'],
      },
    });

    if (!media?.url || !media.url.startsWith('data:image')) {
      throw new Error('Image generation did not return a valid data URI.');
    }

    if (!adminStorage) {
      throw new Error('Firebase Admin Storage is not configured. Cannot upload image.');
    }
    
    const matches = media.url.match(/^data:(image\/(.+));base64,(.*)$/);
    if (!matches || matches.length !== 4) {
      throw new Error('Could not parse image data URI for upload.');
    }

    const [, mimeType, fileExtension, base64Data] = matches;
    const buffer = Buffer.from(base64Data, 'base64');
    const fileName = `theme_assets/images/${uuidv4()}.${fileExtension}`;
    const file = adminStorage.bucket().file(fileName);
    
    await file.save(buffer, { metadata: { contentType: mimeType } });
    await file.makePublic();
    const publicUrl = file.publicUrl();
    console.log('[THEME IMAGE] Upload successful. Public URL:', publicUrl);

    return { imageUrl: publicUrl };
  }
);


// Exported server actions for frontend use
export async function generateThemeVideo(input: GenerateVideoInput): Promise<GenerateVideoOutput> {
  return generateVideoFlow(input);
}

export async function generateThemeImage(input: GenerateImageInput): Promise<GenerateImageOutput> {
  return generateImageFlow(input);
}
