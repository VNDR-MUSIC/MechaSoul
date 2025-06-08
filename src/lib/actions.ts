
'use server';

import { generateMechaBot as genkitGenerateMechaBot, type GenerateMechaBotInput } from '@/ai/flows/mecha-soul-bot-design';
import { generateCustomVoiceLines as genkitGenerateCustomVoiceLines, type CustomVoiceLinesInput } from '@/ai/flows/custom-voice-lines';
import { generatePilotCharacter as genkitGeneratePilotCharacter } from '@/ai/flows/pilot-generation-flow';
import { generatePilotVoiceLines as genkitGeneratePilotVoiceLines, type PilotVoiceLinesInput as PilotVoiceInputType } from '@/ai/flows/pilot-voice-lines-flow';
import { generateAudioFromText as genkitGenerateAudioFromText, type TextToSpeechInput, type TextToSpeechOutput } from '@/ai/flows/elevenlabs-helpers';
import type { GenerateMechaBotOutput, CustomVoiceLinesOutput, PilotGenerationInput, PilotGenerationOutput, PilotVoiceLinesOutput } from './types';

export async function generateMechaDesign(input: GenerateMechaBotInput): Promise<GenerateMechaBotOutput> {
  try {
    const result = await genkitGenerateMechaBot(input);
    return result;
  } catch (error) {
    console.error("Error generating Mecha design:", error);
    throw new Error("Failed to generate Mecha design. Please try again.");
  }
}

export async function generateVoiceLines(input: CustomVoiceLinesInput): Promise<CustomVoiceLinesOutput> {
  try {
    const result = await genkitGenerateCustomVoiceLines(input);
    return result;
  } catch (error) {
    console.error("Error generating mecha voice lines:", error);
    throw new Error("Failed to generate Mecha voice lines. Please try again.");
  }
}

export async function generatePilot(input: PilotGenerationInput): Promise<PilotGenerationOutput> {
  try {
    const result = await genkitGeneratePilotCharacter(input);
    return result;
  } catch (error) {
    console.error("Error generating Pilot:", error);
    throw new Error("Failed to generate Pilot. Please try again.");
  }
}

export async function generatePilotVoiceLines(input: PilotVoiceInputType): Promise<PilotVoiceLinesOutput> {
  try {
    const result = await genkitGeneratePilotVoiceLines(input);
    return result;
  } catch (error) {
    console.error("Error generating pilot voice lines:", error);
    throw new Error("Failed to generate Pilot voice lines. Please try again.");
  }
}

export async function testElevenLabsTTS(input: TextToSpeechInput): Promise<TextToSpeechOutput> {
  try {
    const result = await genkitGenerateAudioFromText(input);
    return result;
  } catch (error) {
    console.error("Error directly testing ElevenLabs TTS:", error);
    // Ensure the error message is propagated
    if (error instanceof Error) {
      throw new Error(`ElevenLabs TTS Error: ${error.message}`);
    }
    throw new Error("Failed to synthesize audio with ElevenLabs. Please try again.");
  }
}
