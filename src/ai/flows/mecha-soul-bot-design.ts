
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
Given a design prompt and an optional bot name, generate a compelling Mecha profile for arena combat. While you can take inspiration from existing famous mecha or anime, do not create a direct copy. The final design must be a unique and original creation.

Design Prompt: {{{designPrompt}}}
{{#if botName}}Suggested Bot Name: {{{botName}}}{{/if}}

Generate the following details for the Mecha:
1.  Bot Name: If a name is suggested, try to incorporate it or use it as inspiration. If not, create a cool, evocative Mecha name.
2.  Description: A detailed visual and functional description of the Mecha (around 100-150 words). Focus on HIGH-FIDELITY VISUALS and DIVERSE FORMS:
    *   **Silhouette & Form:** Describe its fundamental shape. Do NOT default to humanoid. Strongly consider non-humanoid forms based on the prompt. Is it **animalistic** (wolf-like, insectoid, equine, avian, serpentine), **vehicular** (tank-treads, jet-like, submarine-like, construction vehicle base), or more **abstract** (floating crystalline structures, shifting liquid metal, a core orb with articulated limbs)? Encourage surprising combinations (e.g., a vehicular base with animalistic limbs). Only if the prompt specifies 'humanoid' should you stick to a two-legged form.
    *   **Weapon Systems:** Think beyond just "guns." Describe unique, creative, and spectacular integrated or handheld weapons fit for an arena. Be specific. Instead of "gun," describe systems like **shoulder-mounted railguns, spinning cryo-blades, integrated forearm plasma knives, deployable explosive drone bays, seismic hammers, gravity manipulators, hard-light energy whips, sonic cannons, or offensive tractor beams.** If the prompt mentions a capability like "explosives expert," describe *how* (e.g., "cluster missile pods integrated into its chassis," "deployable sticky proximity mines"). The weaponry should be inventive and reflect the Mecha's personality.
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
    
    // 1. Generate Mecha Text Details
    const { output: textOutput } = await mechaBotDesignPrompt(input);
    if (!textOutput) {
      console.error('[MECHA GEN - AI FLOW] Failed to generate Mecha text details from prompt.');
      throw new Error('Failed to generate Mecha text details.');
    }
    const actualBotName = textOutput.botName || `Unit-${String(Date.now()).slice(-4) + String(Math.floor(Math.random()*900)+100)}`;
    console.log(`[MECHA GEN - AI FLOW] Generated text details for: ${actualBotName}`);

    let botImage: string | null = null;
    let actionVideoUrl: string | null = null; 
    
    // Generate a static image for all Mechas
    const imagePromptText = `A masterpiece, award-winning, hyper detailed, ultra-detailed, 8K resolution, insanely detailed, fantastic digital illustration of a Mecha named '${actualBotName}'. Key characteristics: "${textOutput.description}". Emphasize hyper-realistic metallic sheen, intricate mechanical details, and cinematic lighting. Style: Ghost in the Shell (GITS) Japanese animation aesthetic, cyberpunk, visually striking. Vertical portrait.`;

    try {
        console.log(`[MECHA IMAGE GEN - AI FLOW] Calling image generation model...`);
        const { media } = await ai.generate({
            model: googleAI.model('gemini-2.5-flash-image-preview'),
            prompt: [{ text: imagePromptText }],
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
            console.log(`[MECHA IMAGE GEN - AI FLOW] Image data URI received. Length: ${imageDataUri.length}`);

            if (adminStorage) {
                console.log(`[MECHA IMAGE GEN - AI FLOW] adminStorage is available. Attempting Firebase Storage upload.`);
                try {
                    const matches = imageDataUri.match(/^data:(image\/(.+));base64,(.*)$/);
                    if (!matches || matches.length !== 4) {
                        throw new Error("Could not parse image data URI.");
                    }
                    const [, mimeType, fileExtension, base64Data] = matches;
                    
                    const buffer = Buffer.from(base64Data, 'base64');
                    const uniqueFilenamePart = uuidv4();
                    const fileName = `mechas/${actualBotName.replace(/\s+/g, '_')}_${uniqueFilenamePart}.${fileExtension}`;
                    const file = adminStorage.bucket().file(fileName);

                    console.log(`[MECHA IMAGE GEN - AI FLOW] Uploading ${fileName} to Firebase Storage...`);
                    await file.save(buffer, { metadata: { contentType: mimeType } });
                    await file.makePublic();
                    botImage = file.publicUrl();
                    console.log(`[MECHA IMAGE GEN - AI FLOW] Image successfully uploaded to Firebase Storage: ${botImage}`);
                } catch (uploadError: any) {
                    console.error(`[MECHA IMAGE GEN - AI FLOW] Firebase Storage upload FAILED:`, uploadError);
                    botImage = null; // Set to null on upload failure
                }
            } else {
                 console.warn(`[MECHA IMAGE GEN - AI FLOW] adminStorage not configured. Skipping Firebase Storage upload.`);
                 botImage = null; // Or keep the data URI if you want to handle it on the client
            }
        } else {
            console.warn(`[MECHA IMAGE GEN - AI FLOW] Image generation did NOT return a valid data URI.`);
            botImage = null;
        }
    } catch (error: any) {
        console.error(`[MECHA IMAGE GEN - AI FLOW] Error during image generation:`, error);
        botImage = null;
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
    
