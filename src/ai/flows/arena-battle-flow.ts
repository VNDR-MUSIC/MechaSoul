
'use server';
/**
 * @fileOverview An experimental flow for generating instant battle animations.
 * This flow takes two Mecha images, a winner, and a replayId. It generates
 * a short battle animation using Veo, uploads the result to Firebase Storage,
 * and updates the corresponding BattleReplay document with the video URL.
 * This has been updated to use the Veo 3 model for higher quality and reliability.
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/googleai';
import { adminDb } from '@/ai/firebase-admin';
import { v4 as uuidv4 } from 'uuid';
import { z } from 'zod';
import { ArenaBattleInputSchema, type ArenaBattleInput, ArenaBattleOutputSchema, ArenaBattleOutput } from '@/lib/types';
import { uploadVideoToFirebase } from './theme-generation-flow'; // Use the consolidated helper

const BATTLE_REPLAYS_COLLECTION_NAME = 'mechasoulv1p_db_battle_replays';

const generateArenaBattleFlow = ai.defineFlow(
  {
    name: 'generateArenaBattleFlow',
    inputSchema: ArenaBattleInputSchema,
    outputSchema: ArenaBattleOutputSchema, // This flow now returns the URL
  },
  async (input) => {
    console.log('[ARENA BATTLE] Starting battle video generation with Veo 3.', input);

    if (!adminDb) {
      throw new Error("Firestore Admin is not initialized.");
    }
    
    const replayDocRef = adminDb.collection(BATTLE_REPLAYS_COLLECTION_NAME).doc(input.replayId);

    try {
        const prompt = `Create a short, dynamic, 8-second battle animation in a "Ghost in the Shell" anime style. The scene features two mechas: one is '${input.playerMechaName}' and the other is '${input.opponentMechaName}'. The clear winner of the fight is ${input.winnerName}. The video should be cinematic, exciting, and focus on the final winning blow.`;
        
        let { operation } = await ai.generate({
          model: googleAI.model('veo-3.0-generate-preview'),
          prompt: [
            { text: prompt },
            { media: { url: input.playerMechaImageUrl } },
            { media: { url: input.opponentMechaImageUrl } },
          ],
          config: {
            personGeneration: 'allow_all', // Veo 3 uses 'allow_all'
          }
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

        const videoPart = operation.output?.message?.content.find(p => p.media && p.media.contentType?.includes('video'));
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

        return { videoUrl: publicUrl };

    } catch (error) {
        console.error(`[ARENA BATTLE] An error occurred in the flow for replay ${input.replayId}:`, error);
        // Do not update status here on failure, let the calling function handle it.
        // Re-throw the error so the client knows something went wrong.
        throw error;
    }
  }
);


export async function generateArenaBattle(input: ArenaBattleInput): Promise<ArenaBattleOutput> {
  // Await the flow directly to get the result.
  return generateArenaBattleFlow(input);
}
