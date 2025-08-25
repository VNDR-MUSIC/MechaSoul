

'use server';

/**
 * @fileOverview A reusable helper for Google's Text-to-Speech functionality in Genkit.
 * @exports generateAudioFromText - An async function to convert text to a WAV audio data URI.
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/googleai';
import wav from 'wav';
import { z } from 'zod';
import { TextToSpeechInputSchema, TextToSpeechOutputSchema } from '@/lib/types';

/**
 * Converts raw PCM audio buffer to a Base64 encoded WAV string.
 * @param pcmData The raw PCM audio data as a Buffer.
 * @param channels The number of audio channels (default: 1).
 * @param rate The sample rate (default: 24000).
 * @param sampleWidth The sample width in bytes (default: 2).
 * @returns A promise that resolves to the Base64 encoded WAV string.
 */
async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    let bufs: any[] = [];
    writer.on('error', reject);
    writer.on('data', (d) => bufs.push(d));
    writer.on('end', () => resolve(Buffer.concat(bufs).toString('base64')));

    writer.write(pcmData);
    writer.end();
  });
}

/**
 * Generates audio from text using the Google TTS model and returns it as a data URI.
 * @param input An object containing the text to synthesize and an optional voice name.
 * @returns A promise that resolves to an object containing the audio data URI.
 */
export async function generateAudioFromText(
  input: z.infer<typeof TextToSpeechInputSchema>
): Promise<z.infer<typeof TextToSpeechOutputSchema>> {
  try {
    const { media } = await ai.generate({
      model: googleAI.model('gemini-2.5-flash-preview-tts'),
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            // Use the provided voice or a default.
            prebuiltVoiceConfig: { voiceName: input.voice || 'Algenib' },
          },
        },
      },
      prompt: input.text,
    });
    if (!media) {
      throw new Error('No media returned from Google TTS model.');
    }
    const audioBuffer = Buffer.from(media.url.substring(media.url.indexOf(',') + 1), 'base64');
    const wavBase64 = await toWav(audioBuffer);
    
    return { audioDataUri: `data:audio/wav;base64,${wavBase64}` };
  } catch (error) {
    console.error('Error generating audio with Google TTS:', error);
    // Throw a more specific error to be caught by the calling flow.
    throw new Error(error instanceof Error ? error.message : 'Failed to generate audio due to an unknown error.');
  }
}

    