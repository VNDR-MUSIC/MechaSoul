
'use server';
/**
 * @fileOverview Helper functions for ElevenLabs API interaction.
 */

import { ElevenLabsClient } from 'elevenlabs';
import { z } from 'genkit';

export const TextToSpeechInputSchema = z.object({
  text: z.string().describe('The text to synthesize.'),
  voiceId: z.string().optional().default('pNInz6obpgDQGcFmaJgB').describe('The ElevenLabs voice ID to use. Defaults to "Adam".'),
  // modelId: z.string().optional().default('eleven_multilingual_v2').describe('The ElevenLabs model ID.'),
});
export type TextToSpeechInput = z.infer<typeof TextToSpeechInputSchema>;

export const TextToSpeechOutputSchema = z.object({
  audioDataUri: z.string().url().describe('The base64 data URI of the generated audio.'),
  // error: z.string().optional().describe('Any error message if generation failed.'),
});
export type TextToSpeechOutput = z.infer<typeof TextToSpeechOutputSchema>;


export async function generateAudioFromText(input: TextToSpeechInput): Promise<TextToSpeechOutput> {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    console.error('ElevenLabs API key not found in environment variables.');
    throw new Error('ElevenLabs API key is not configured.');
  }

  const elevenlabs = new ElevenLabsClient({ apiKey });

  try {
    const audio = await elevenlabs.generate({
      voice: input.voiceId!, // Using the default from schema if not provided
      text: input.text,
      model_id: "eleven_multilingual_v2", // Or let user specify via input schema
      // voice_settings: { // Optional: adjust voice settings
      //   stability: 0.5,
      //   similarity_boost: 0.75
      // }
    });

    const chunks: Buffer[] = [];
    for await (const chunk of audio) {
      chunks.push(chunk);
    }
    const content = Buffer.concat(chunks);
    const audioDataUri = `data:audio/mpeg;base64,${content.toString('base64')}`;
    
    return { audioDataUri };

  } catch (error) {
    console.error('Error generating audio with ElevenLabs:', error);
    // In a real app, you might want to distinguish error types
    let errorMessage = 'Failed to generate audio with ElevenLabs.';
    if (error instanceof Error) {
        errorMessage = error.message;
    }
    // For simplicity in this Genkit context, we'll throw.
    // Consider how you want to propagate errors if the flow should continue.
    throw new Error(errorMessage);
  }
}
