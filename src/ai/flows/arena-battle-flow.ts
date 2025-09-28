'use server';
/**
 * @fileOverview An experimental flow for generating instant battle animations.
 * This flow takes two Mecha images and a winner, generates a short battle
 * animation using Veo, and uploads the result to Firebase Storage.
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/googleai';
import { adminStorage } from '@/ai/firebase-admin';
import { v4 as uuidv4 } from 'uuid';
import { z } from 'zod';

// Define input and output schemas
export const ArenaBattleInputSchema = z.object({
    playerMechaName: z.string(),
    playerMechaImageUrl: z.string().url(),
    opponentMechaName: z.string(),
    opponentMechaImageUrl: z.string().url(),
    winnerName: z.string(),
});
export type ArenaBattleInput = z.infer<typeof ArenaBattleInputSchema>;

export const ArenaBattleOutputSchema = z.object({
  videoUrl: z.string().url().describe('Public URL of the generated battle animation.'),
});
export type ArenaBattleOutput = z.infer<typeof ArenaBattleOutputSchema>;


/**
 * Helper to upload a video from a Google-signed URL to Firebase Storage.
 */
async function uploadVideoToFirebase(signedUrl: string, destinationPath: string): Promise<string> {
    if (!adminStorage) {
        throw new Error("Firebase Admin Storage is not configured.");
    }

    const nodeFetch = (await import('node-fetch')).default;
    
    const apiKey = process.env.GENAI_API_KEY || process.env.GOOGLE_API_KEY;
    if (!apiKey) {
      throw new Error("A Google AI API key (GENAI_API_KEY or GOOGLE_API_KEY) must be configured in your environment to download the generated video.");
    }
    const downloadUrl = `${signedUrl}&key=${apiKey}`;

    const downloadResponse = await nodeFetch(downloadUrl);
    
    if (!downloadResponse.ok || !downloadResponse.body) {
        throw new Error(`Failed to download video. Status: ${downloadResponse.status}`);
    }

    const bucket = adminStorage.bucket();
    const file = bucket.file(destinationPath);
    const writeStream = file.createWriteStream({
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


const generateArenaBattleFlow = ai.defineFlow(
  {
    name: 'generateArenaBattleFlow',
    inputSchema: ArenaBattleInputSchema,
    outputSchema: ArenaBattleOutputSchema,
  },
  async (input) => {
    console.log('[ARENA BATTLE] Starting instant battle video generation.', input);

    const prompt = [
        { text: `Create a short, dynamic, 5-second battle animation in a "Ghost in the Shell" anime style. The scene features two mechas: '${input.playerMechaName}' and '${input.opponentMechaName}'. The clear winner of the fight is ${input.winnerName}. The video should be cinematic, exciting, and focus on the final winning blow.` },
        { media: { url: input.playerMechaImageUrl } },
        { media: { url: input.opponentMechaImageUrl } },
    ];
    
    let { operation } = await ai.generate({
      model: googleAI.model('veo-2.0-generate-001'),
      prompt,
      config: {
        durationSeconds: 5,
        aspectRatio: '16:9',
      },
    });

    if (!operation) {
      throw new Error('Expected the Veo model to return a long-running operation.');
    }
    
    console.log('[ARENA BATTLE] Operation started. Polling for completion...');
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000));
      operation = await ai.checkOperation(operation);
      console.log('[ARENA BATTLE] Polling... Done:', operation.done);
    }

    if (operation.error) {
      console.error('[ARENA BATTLE] Video generation failed:', operation.error);
      throw new Error(`Video generation failed: ${operation.error.message}`);
    }

    const videoPart = operation.output?.message?.content.find(p => p.media && p.media.contentType === 'video/mp4');
    if (!videoPart || !videoPart.media?.url) {
      throw new Error('No video content found in the completed operation result.');
    }
    
    console.log('[ARENA BATTLE] Generation complete. Uploading to Firebase Storage...');
    const videoFileName = `arena_battles/${uuidv4()}.mp4`;
    const publicUrl = await uploadVideoToFirebase(videoPart.media.url, videoFileName);
    console.log('[ARENA BATTLE] Upload successful. Public URL:', publicUrl);

    return { videoUrl: publicUrl };
  }
);


export async function generateArenaBattle(input: ArenaBattleInput): Promise<ArenaBattleOutput> {
  return generateArenaBattleFlow(input);
}
