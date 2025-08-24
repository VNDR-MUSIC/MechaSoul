
'use server';
/**
 * @fileOverview Helper functions for Google Text-to-Speech API interaction via Genkit.
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/googleai';
import { type TextToSpeechInput, type TextToSpeechOutput, TextToSpeechInputSchema } from '@/lib/types';
import wav from 'wav';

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
    writer.on('data', function (d) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}

export async function generateAudioFromText(input: TextToSpeechInput): Promise<TextToSpeechOutput> {
  try {
    const { media } = await ai.generate({
      model: googleAI.model('gemini-2.5-flash-preview-tts'),
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: input.voice! },
          },
        },
      },
      prompt: input.text,
    });
    if (!media) {
      throw new Error('No media returned from Google TTS model.');
    }
    const audioBuffer = Buffer.from(
      media.url.substring(media.url.indexOf(',') + 1),
      'base64'
    );
    const wavBase64 = await toWav(audioBuffer);
    
    return { audioDataUri: `data:audio/wav;base64,${wavBase64}` };

  } catch (error) {
    console.error('Error generating audio with Google TTS:', error);
    let errorMessage = 'Failed to generate audio with Google TTS.';
    if (error instanceof Error) {
        errorMessage = error.message;
    }
    throw new Error(errorMessage);
  }
}
