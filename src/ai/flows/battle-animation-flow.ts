'use server';
/**
 * @fileOverview A flow for generating battle animation videos using AI.
 * This has been updated to use the Veo 3 model for higher quality and reliability.
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/googleai';
import { v4 as uuidv4 } from 'uuid';
import { type BattleAnimationInput, BattleAnimationInputSchema, type BattleAnimationOutput, BattleAnimationOutputSchema } from '@/lib/types';
import { uploadVideoToFirebase } from './theme-generation-flow'; // Use the consolidated helper

const generateBattleAnimationFlow = ai.defineFlow(
  {
    name: 'generateBattleAnimationFlow',
    inputSchema: BattleAnimationInputSchema,
    outputSchema: BattleAnimationOutputSchema,
  },
  async (input) => {
    console.log('[BATTLE ANIM] Starting video generation for battle with Veo 3.', input);

    const winnerName = input.battleResult === 'Victory' ? input.playerMechaName : input.opponentMechaName;

    const prompt = `Create a short, dynamic, cinematic battle animation in a "Ghost in the Shell" anime style. The scene features two mechas: one is '${input.playerMechaName}' and the other is '${input.opponentMechaName}'. The clear winner of the fight is ${winnerName}. The video should be exciting and focus on the final winning blow.`;
    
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

    const videoPart = operation.output?.message?.content.find(p => p.media && p.media.contentType?.includes('video'));
    if (!videoPart || !videoPart.media?.url) {
      throw new Error('No video content found in the completed operation result.');
    }
    
    console.log('[BATTLE ANIM] Generation complete. Uploading to Firebase Storage...');
    // Use a public folder for all battle replays
    const videoFileName = `battle_replays/${uuidv4()}.mp4`;
    const publicUrl = await uploadVideoToFirebase(videoPart.media.url, videoFileName);
    console.log('[BATTLE ANIM] Upload successful. Public URL:', publicUrl);

    return { videoUrl: publicUrl };
  }
);


export async function generateBattleAnimation(input: BattleAnimationInput): Promise<BattleAnimationOutput> {
  return generateBattleAnimationFlow(input);
}
