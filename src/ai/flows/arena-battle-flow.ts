
'use server';
/**
 * @fileOverview An experimental flow for generating instant battle animations.
 * This flow takes two Mecha images, a winner, and a replayId. It generates
 * a short battle animation using Veo, uploads the result to Firebase Storage,
 * and updates the corresponding BattleReplay document with the video URL.
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/googleai';
import { adminStorage, adminDb } from '@/ai/firebase-admin';
import { v4 as uuidv4 } from 'uuid';
import { z } from 'zod';
import { ArenaBattleInputSchema, type ArenaBattleInput, ArenaBattleOutputSchema, type ArenaBattleOutput } from '@/lib/types';

const BATTLE_REPLAYS_COLLECTION_NAME = 'mechasoulv1p_db_battle_replays';

/**
 * Helper to upload a video from a Google-signed URL to Firebase Storage.
 */
async function uploadVideoToFirebase(signedUrl: string, destinationPath: string): Promise<string> {
    if (!adminStorage) {
        throw new Error("Firebase Admin Storage is not configured.");
    }
    if (!process.env.GEMINI_API_KEY) {
        throw new Error("GEMINI_API_KEY environment variable is not set.");
    }

    const nodeFetch = (await import('node-fetch')).default;
    
    // The signed URL from Google's Veo service requires the API key for the download step.
    const downloadUrl = `${signedUrl}&key=${process.env.GEMINI_API_KEY}`;
    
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


const generateArenaBattleFlow = ai.defineFlow(
  {
    name: 'generateArenaBattleFlow',
    inputSchema: ArenaBattleInputSchema,
    outputSchema: z.void(), // This flow no longer returns directly to the client
  },
  async (input) => {
    console.log('[ARENA BATTLE] Starting background battle video generation.', input);

    if (!adminDb) {
      throw new Error("Firestore Admin is not initialized.");
    }
    
    const replayDocRef = adminDb.collection(BATTLE_REPLAYS_COLLECTION_NAME).doc(input.replayId);

    try {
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

        // Update the replay document with the final URL and status
        await replayDocRef.update({
          videoUrl: publicUrl,
          videoGenerationStatus: 'complete'
        });

    } catch (error) {
        console.error(`[ARENA BATTLE] An error occurred in the flow for replay ${input.replayId}:`, error);
        await replayDocRef.update({ videoGenerationStatus: 'failed' });
        // We don't re-throw here because the flow is running in the background.
        // The 'failed' status in Firestore is the user's feedback.
    }
  }
);


export async function generateArenaBattle(input: ArenaBattleInput): Promise<void> {
  // We don't await this. Let it run in the background.
  generateArenaBattleFlow(input);
  return;
}
