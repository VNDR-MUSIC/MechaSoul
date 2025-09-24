
'use server';
/**
 * @fileOverview A flow for generating Mecha Soul Bot designs using AI.
 *
 * - generateMechaBot - A function that handles the Mecha Soul Bot design generation process.
 */

import {ai} from '@/ai/genkit';
import {googleAI} from '@genkit-ai/googleai';
import {z} from 'genkit';
import {adminStorage} from '@/ai/firebase-admin';
import { v4 as uuidv4 } from 'uuid';
import { type GenerateMechaBotInput, type GenerateMechaBotOutput, GenerateMechaBotInputSchema, GenerateMechaBotOutputSchema } from '@/lib/types';


// Helper function to upload video from Google's signed URL to Firebase
async function uploadVideoToFirebase(signedUrl: string, destinationPath: string): Promise<string> {
    if (!adminStorage) {
        throw new Error("Firebase Admin Storage is not configured.");
    }
    const nodeFetch = (await import('node-fetch')).default;
    const downloadResponse = await nodeFetch(signedUrl);
    if (!downloadResponse.ok || !downloadResponse.body) {
        throw new Error(`Failed to download video from signed URL. Status: ${downloadResponse.status}`);
    }
    const bucket = adminStorage.bucket();
    const file = bucket.file(destinationPath);
    const writeStream = file.createWriteStream({ metadata: { contentType: 'video/mp4' } });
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
            .on('error', (e) => reject(new Error(`Firebase Storage upload failed: ${(e as Error).message}`)));
    });
}


export async function generateMechaBot(input: GenerateMechaBotInput): Promise<GenerateMechaBotOutput> {
  return mechaBotDesignFlow(input);
}

const mechaBotDesignPrompt = ai.definePrompt({
  name: 'mechaBotDesignPrompt',
  input: { schema: GenerateMechaBotInputSchema },
  output: { schema: GenerateMechaBotOutputSchema.omit({ botImage: true, actionVideoUrl: true }) },
  prompt: `You are a master Mecha designer for the game MechaSoul: HyperForge Protocol.
Given a design prompt and an optional bot name, generate a compelling Mecha profile.

Design Prompt: {{{designPrompt}}}
{{#if botName}}Suggested Bot Name: {{{botName}}}{{/if}}

Generate the following details for the Mecha:
1.  Bot Name: If a name is suggested, try to incorporate it or use it as inspiration. If not, create a cool, evocative Mecha name.
2.  Description: A detailed visual and functional description of the Mecha (around 100-150 words). Focus on HIGH-FIDELITY VISUALS and DIVERSE FORMS:
    *   **Silhouette & Form:** Describe its fundamental shape. Do NOT default to humanoid. Strongly consider non-humanoid forms based on the prompt. Is it **animalistic** (wolf-like, insectoid, equine), **vehicular** (tank-treads, jet-like, car-chassis), or more **abstract** (floating spheres, geometric shapes)? Only if the prompt specifies 'humanoid' should you stick to a two-legged form.
    *   **Weapon Systems:** Describe unique integrated or handheld weapons. Be specific. Instead of "gun," say "shoulder-mounted railgun," "spinning cryo-blades on its arms," "integrated forearm plasma knife," or "deployable explosive drone bay." If the prompt mentions "explosives expert," describe *how* (e.g., "grenade launchers integrated into its chassis").
    *   **Materials & Texture:** Be specific about its construction. Use terms like "polished chrome plating," "brushed titanium," "matte carbon fiber weave," "anodized metallic red," "glowing energy conduits," and "intricate panel lines." Emphasize metallic sheens and realistic textures.
    *   **Color Scheme:** Describe primary, secondary, and accent colors with precision (e.g., "deep cobalt blue," "gunmetal grey," "electric yellow highlights").
    *   **Aesthetic Details:** Mention elements like sponsor decals ('Trident Corp'), custom paint jobs ('digital camo'), or battle wear (scratches, dents, scorch marks).
    *   **Overall Style:** Aim for a Ghost in the Shell (GITS) Japanese animation aesthetic – intricate, futuristic, detailed, and grounded in a cyberpunk reality.
3.  Backstory: A short, intriguing backstory for the Mecha (around 70-100 words).
4.  Design Philosophy: A brief statement on the Mecha's design principles (around 30-50 words).

RARITY CONSIDERATIONS:
*   COMMON MECHAS: Standard, reliable, but not overly flashy.
*   RARE MECHAS: Show clear improvements over Common. Their "Description" should mention features like "noticeably refined components," "enhanced sensor suites," "customized weapon tuning," "a more polished finish," or "a distinct but not overly complex design feature." They should feel like a step up in quality and performance.
*   PREMIUM MECHAS (Higher Rarity - Epic, Legendary, Mythic, Oni): If the design prompt implies advanced technology, unique capabilities, or a powerful theme that would suggest a higher rarity, ensure the "Description" and "Design Philosophy" reflect a noticeably MORE INTRICATE, POWERFUL-LOOKING, or UNIQUE design. These Mechas should feel special, formidable, and visually distinct from common and rare units. Consider features like:
    *   Unique energy signatures or glowing components.
    *   Advanced or exotic materials in their construction.
    *   More complex mechanical details or articulated parts.
    *   A more imposing or awe-inspiring presence.
    *   Hints of legendary status or experimental technology.

The Mecha should be distinct and memorable.
`,
});

const mechaBotDesignFlow = ai.defineFlow(
  {
    name: 'mechaBotDesignFlow',
    inputSchema: GenerateMechaBotInputSchema,
    outputSchema: GenerateMechaBotOutputSchema,
  },
  async (input) => {
    console.log('[MECHA GEN - AI FLOW] Received input:', JSON.stringify(input));
    const actualBotNameBase = input.botName || `Unit-${String(Date.now()).slice(-4) + String(Math.floor(Math.random()*900)+100)}`;

    // 1. Generate Mecha Text Details
    const { output: textOutput } = await mechaBotDesignPrompt(input);
    if (!textOutput) {
      console.error('[MECHA GEN - AI FLOW] Failed to generate Mecha text details from prompt.');
      throw new Error('Failed to generate Mecha text details.');
    }
    const actualBotName = textOutput.botName || actualBotNameBase;
    console.log(`[MECHA GEN - AI FLOW] Generated text details for: ${actualBotName}`);

    // Determine rarity to decide if we should generate a video
    const rarity = textOutput.description.toLowerCase().includes('oni') ? 'Oni' : 'Common'; // Simplified for example

    let botImage: string | null = null;
    let actionVideoUrl: string | null = null;

    if (rarity === 'Oni') {
        // Generate a video for Oni rarity
        const videoPromptText = `A cinematic, ultra-detailed, 8K resolution video of a Mecha named '${actualBotName}'. Key characteristics: "${textOutput.description}". Emphasize realistic metallic sheen, intricate mechanical details, and cinematic lighting. Style: Ghost in the Shell (GITS) Japanese animation aesthetic, cyberpunk, visually striking.`;
        try {
            console.log(`[MECHA VIDEO GEN - AI FLOW] Calling Veo for video generation for Oni Mecha: ${actualBotName}`);
            let { operation } = await ai.generate({
                model: googleAI.model('veo-2.0-generate-001'),
                prompt: videoPromptText,
                config: { durationSeconds: 5, aspectRatio: '9:16' },
            });

            if (!operation) throw new Error('Expected video generation to return an operation.');

            while (!operation.done) {
                await new Promise(resolve => setTimeout(resolve, 5000));
                operation = await ai.checkOperation(operation);
            }

            if (operation.error) throw new Error(`Video generation failed: ${operation.error.message}`);
            
            const videoPart = operation.output?.message?.content.find(p => p.media && p.media.contentType === 'video/mp4');
            if (!videoPart || !videoPart.media?.url) throw new Error('No video content found in operation result.');
            
            const videoFileName = `mechas/videos/${uuidv4()}.mp4`;
            actionVideoUrl = await uploadVideoToFirebase(videoPart.media.url, videoFileName);
            console.log(`[MECHA VIDEO GEN - AI FLOW] Video successfully generated and uploaded: ${actionVideoUrl}`);
            botImage = null; // Don't generate a static image if we have a video

        } catch (videoError: any) {
            console.error(`[MECHA VIDEO GEN - AI FLOW] Error during Veo video generation for ${actualBotName}:`, videoError.message || videoError);
            actionVideoUrl = null;
        }
    }
    
    // Generate a static image if no video was created
    if (!actionVideoUrl) {
        const imagePromptText = `An ultra-detailed, photorealistic, 8K resolution digital illustration of a Mecha named '${actualBotName}'. Key characteristics: "${textOutput.description}". Emphasize realistic metallic sheen, intricate mechanical details, and cinematic lighting. Style: Ghost in the Shell (GITS) Japanese animation aesthetic, cyberpunk, visually striking. Vertical portrait.`;
        try {
            console.log(`[MECHA IMAGE GEN - AI FLOW] Calling Gemini for image generation...`);
            const { media } = await ai.generate({
                model: 'googleai/gemini-2.0-flash-preview-image-generation',
                prompt: imagePromptText,
                config: {
                    responseModalities: ['TEXT', 'IMAGE'],
                    safetySettings: [
                        { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
                        { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
                        { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
                        { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
                    ],
                },
            });

            if (media?.url && media.url.startsWith('data:image')) {
                const imageDataUri = media.url;
                if (adminStorage) {
                    try {
                        const matches = imageDataUri.match(/^data:(image\/(.+));base64,(.*)$/);
                        if (matches && matches.length === 4) {
                            const [, mimeType, fileExtension, base64Data] = matches;
                            const buffer = Buffer.from(base64Data, 'base64');
                            const uniqueFilenamePart = uuidv4();
                            const fileName = `mechas/${actualBotName.replace(/\s+/g, '_')}_${uniqueFilenamePart}.${fileExtension}`;
                            const file = adminStorage.bucket().file(fileName);
                            await file.save(buffer, { metadata: { contentType: mimeType } });
                            await file.makePublic();
                            botImage = file.publicUrl();
                            console.log(`[MECHA IMAGE GEN - AI FLOW] Image successfully uploaded: ${botImage}`);
                        } else {
                             botImage = null;
                        }
                    } catch (uploadError: any) {
                        console.error(`[MECHA IMAGE GEN - AI FLOW] Firebase Storage upload FAILED:`, uploadError.message || uploadError);
                        botImage = null;
                    }
                } else {
                     botImage = null;
                }
            } else {
                botImage = null;
            }
        } catch (error: any) {
            console.error(`[MECHA IMAGE GEN - AI FLOW] Error during Gemini image generation:`, error.message || error);
            botImage = null;
        }
    }


    console.log(`[MECHA GEN - AI FLOW] Final media URLs for ${actualBotName}: Image: ${botImage}, Video: ${actionVideoUrl}`);
    return {
      ...textOutput,
      botName: actualBotName,
      botImage: botImage,
      actionVideoUrl: actionVideoUrl,
    };
  }
);
