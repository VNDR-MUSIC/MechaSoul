'use server';
/**
 * @fileOverview Flows for generating theme assets like videos and images using AI.
 *
 * This file contains Genkit flows for creating visual assets for the application's
 * theme, such as background videos and icons. The generated media is uploaded to
 * Firebase Storage and its public URL is returned.
 * This has been updated to use the Veo 3 model for higher quality and reliability.
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/googleai';
import { adminStorage } from '@/ai/firebase-admin';
import { v4 as uuidv4 } from 'uuid';
import { Readable } from 'stream';
import { type GenerateVideoInput, type GenerateVideoOutput, GenerateVideoInputSchema, GenerateVideoOutputSchema, type GenerateImageInput, type GenerateImageOutput, GenerateImageInputSchema, GenerateImageOutputSchema } from '@/lib/types';


/**
 * Downloads a video from a Google-signed URL and uploads it to Firebase Storage.
 * This is the consolidated, reliable helper function for all video uploads.
 * @param signedUrl The temporary signed URL from the video generation service.
 * @param destinationPath The path in Firebase Storage to save the video.
 * @returns The public URL of the uploaded video.
 */
export async function uploadVideoToFirebase(signedUrl: string, destinationPath: string): Promise<string> {
    if (!adminStorage) {
        throw new Error("Firebase Admin Storage is not configured. Cannot upload video.");
    }
    
    const nodeFetch = (await import('node-fetch')).default;
    
    // The signed URL from the Veo API requires an additional API key for the download to work.
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        console.error("[VIDEO_UPLOAD_HELPER] GEMINI_API_KEY is not set. Cannot download generated video.");
        throw new Error("Server is missing API key for video download.");
    }
    const downloadUrl = `${signedUrl}&key=${apiKey}`;
    
    console.log(`[VIDEO_UPLOAD_HELPER] Attempting to download from generated URL.`);
    
    const downloadResponse = await nodeFetch(downloadUrl);
    
    if (!downloadResponse.ok || !downloadResponse.body) {
        console.error(`[VIDEO_UPLOAD_HELPER] Failed to download video. Status: ${downloadResponse.status}, StatusText: ${downloadResponse.statusText}`);
        const errorBody = await downloadResponse.text();
        console.error(`[VIDEO_UPLOAD_HELPER] Error Body: ${errorBody}`);
        throw new Error(`Failed to download video from signed URL. Status: ${downloadResponse.status}`);
    }

    const bucket = adminStorage.bucket();
    const file = bucket.file(destinationPath);
    const writeStream = file.createWriteStream({
        // Explicitly set the content type to video/mp4 for consistency.
        metadata: { contentType: 'video/mp4' },
    });

    return new Promise((resolve, reject) => {
        downloadResponse.body!.pipe(writeStream)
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
    console.log('[THEME VIDEO] Starting video generation with prompt and Veo 3:', input.prompt);
    
    let { operation } = await ai.generate({
      model: googleAI.model('veo-3.0-generate-preview'),
      prompt: input.prompt,
      config: {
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

    const videoPart = operation.output?.message?.content.find(p => p.media && p.media.contentType?.includes('video'));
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
      model: 'googleai/gemini-2.5-flash-image-preview',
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
