
'use server';
/**
 * @fileOverview A flow for generating battle animation videos using AI.
 * This flow takes two Mecha images and generates a short animation of them
 * fighting, then uploads the result to Firebase Storage.
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/googleai';
import { adminStorage } from '@/ai/firebase-admin';
import { v4 as uuidv4 } from 'uuid';
import { Readable } from 'stream';
import { z } from 'zod';
import { type BattleAnimationInput, BattleAnimationInputSchema, type BattleAnimationOutput, BattleAnimationOutputSchema } from '@/lib/types';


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
    
    // Append API key for authorization, as the signed URL is for access, not auth
    const apiKey = process.env.GENAI_API_KEY || process.env.GOOGLE_API_KEY;
    if (!apiKey) {
      throw new Error("Google AI API key is not configured for video download.");
    }
    const downloadUrl = `${signedUrl}&key=${apiKey}`;

    const downloadResponse = await nodeFetch(downloadUrl);
    
    if (!downloadResponse.ok || !downloadResponse.body) {
        throw new Error(`Failed to download video from signed URL. Status: ${downloadResponse.status}`);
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

const generateBattleAnimationFlow = ai.defineFlow(
  {
    name: 'generateBattleAnimationFlow',
    inputSchema: BattleAnimationInputSchema,
    outputSchema: BattleAnimationOutputSchema,
  },
  async (input) => {
    console.log('[BATTLE ANIM] Starting video generation for battle.', input);

    const winnerName = input.battleResult === 'Victory' ? input.playerMechaName : input.opponentMechaName;

    const prompt = [
        { text: `Create a short, dynamic, 5-second battle animation in a GITS anime style. The scene features two mechas: '${input.playerMechaName}' and '${input.opponentMechaName}'. The winner of the fight is ${winnerName}. The video should be cinematic and exciting.` },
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
    
    console.log('[BATTLE ANIM] Operation started. Polling for completion...');
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000));
      operation = await ai.checkOperation(operation);
      console.log('[BATTLE ANIM] Polling... Done:', operation.done);
    }

    if (operation.error) {
      console.error('[BATTLE ANIM] Video generation operation failed:', operation.error);
      throw new Error(`Video generation failed: ${operation.error.message}`);
    }

    const videoPart = operation.output?.message?.content.find(p => p.media && p.media.contentType === 'video/mp4');
    if (!videoPart || !videoPart.media?.url) {
      throw new Error('No video content found in the completed operation result.');
    }
    
    console.log('[BATTLE ANIM] Generation complete. Uploading to Firebase Storage...');
    const videoFileName = `battle_replays/${uuidv4()}.mp4`;
    const publicUrl = await uploadVideoToFirebase(videoPart.media.url, videoFileName);
    console.log('[BATTLE ANIM] Upload successful. Public URL:', publicUrl);

    return { videoUrl: publicUrl };
  }
);


export async function generateBattleAnimation(input: BattleAnimationInput): Promise<BattleAnimationOutput> {
  return generateBattleAnimationFlow(input);
}
