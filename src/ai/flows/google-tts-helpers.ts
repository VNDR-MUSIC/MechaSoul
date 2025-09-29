
'use server';

/**
 * @fileOverview A reusable helper for Google's Text-to-Speech functionality in Genkit.
 * @exports generateAndUploadAudio - An async function to convert text to a WAV audio file, upload it to Firebase Storage, and return the public URL.
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/googleai';
import wav from 'wav';
import { z } from 'zod';
import { adminStorage } from '@/ai/firebase-admin';
import { v4 as uuidv4 } from 'uuid';
import { TextToSpeechInputSchema } from '@/lib/types';


const UploadAudioOutputSchema = z.object({
  publicUrl: z.string().url().describe("The public HTTPS URL of the uploaded audio file in Firebase Storage."),
});


/**
 * Converts raw PCM audio buffer to a WAV buffer.
 * @param pcmData The raw PCM audio data as a Buffer.
 * @param channels The number of audio channels (default: 1).
 * @param rate The sample rate (default: 24000).
 * @param sampleWidth The sample width in bytes (default: 2).
 * @returns A promise that resolves to the WAV audio data as a Buffer.
 */
async function toWavBuffer(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    let bufs: any[] = [];
    writer.on('error', reject);
    writer.on('data', (d) => bufs.push(d));
    writer.on('end', () => resolve(Buffer.concat(bufs)));

    writer.write(pcmData);
    writer.end();
  });
}

/**
 * Generates audio from text, converts it to WAV, and uploads to Firebase Storage.
 * @param input An object containing the text to synthesize and an optional voice name.
 * @param destinationPath The desired path and filename in Firebase Storage (e.g., 'pilot_audio/some_pilot.wav').
 * @returns A promise that resolves to an object containing the public URL of the audio file.
 */
export async function generateAndUploadAudio(
  input: z.infer<typeof TextToSpeechInputSchema>,
  destinationPath: string
): Promise<z.infer<typeof UploadAudioOutputSchema>> {
  if (!adminStorage) {
    throw new Error("Firebase Admin Storage is not configured. Cannot upload audio.");
  }
  
  try {
    const { media } = await ai.generate({
      model: googleAI.model('gemini-2.5-flash-preview-tts'),
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: input.voice || 'Algenib' },
          },
        },
      },
      prompt: input.text,
    });

    if (!media) {
      throw new Error('No media returned from Google TTS model.');
    }
    
    // Convert PCM data URI to a WAV buffer
    const pcmBuffer = Buffer.from(media.url.substring(media.url.indexOf(',') + 1), 'base64');
    const wavBuffer = await toWavBuffer(pcmBuffer);

    // Upload WAV buffer to Firebase Storage
    const bucket = adminStorage.bucket();
    const file = bucket.file(destinationPath);
    const writeStream = file.createWriteStream({
      metadata: { contentType: 'audio/wav' },
    });

    return new Promise((resolve, reject) => {
        writeStream.on('error', (e) => reject(new Error(`Firebase Storage upload failed: ${(e as Error).message}`)));
        writeStream.on('finish', async () => {
            try {
                await file.makePublic();
                resolve({ publicUrl: file.publicUrl() });
            } catch (e) {
                reject(new Error(`Failed to make audio public: ${(e as Error).message}`));
            }
        });
        writeStream.end(wavBuffer);
    });

  } catch (error) {
    console.error('Error generating or uploading audio:', error);
    throw new Error(error instanceof Error ? error.message : 'Failed to process audio due to an unknown error.');
  }
}
