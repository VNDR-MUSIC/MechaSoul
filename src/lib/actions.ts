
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
    console.error("Error in generateMechaDesign action:", error);
    if (error instanceof Error) {
      throw new Error(`Mecha Design Error: ${error.message}`);
    }
    throw new Error("An unexpected error occurred while generating Mecha design.");
  }
}

export async function generateVoiceLines(input: CustomVoiceLinesInput): Promise<CustomVoiceLinesOutput> {
  try {
    const result = await genkitGenerateCustomVoiceLines(input);
    return result;
  } catch (error) {
    console.error("Error in generateVoiceLines action (Mecha):", error);
    if (error instanceof Error) {
      throw new Error(`Mecha Voice Generation Error: ${error.message}`);
    }
    throw new Error("An unexpected error occurred while generating Mecha voice lines.");
  }
}

export async function generatePilot(input: PilotGenerationInput): Promise<PilotGenerationOutput> {
  try {
    const result = await genkitGeneratePilotCharacter(input);
    return result;
  } catch (error) {
    console.error("Error in generatePilot action:", error);
    if (error instanceof Error) {
      throw new Error(`Pilot Generation Error: ${error.message}`);
    }
    throw new Error("An unexpected error occurred while generating Pilot.");
  }
}

export async function generatePilotVoiceLines(input: PilotVoiceInputType): Promise<PilotVoiceLinesOutput> {
  try {
    const result = await genkitGeneratePilotVoiceLines(input);
    return result;
  } catch (error) {
    console.error("Error in generatePilotVoiceLines action:", error);
    if (error instanceof Error) {
      throw new Error(`Pilot Voice Generation Error: ${error.message}`);
    }
    throw new Error("An unexpected error occurred while generating Pilot voice lines.");
  }
}

export async function testElevenLabsTTS(input: TextToSpeechInput): Promise<TextToSpeechOutput> {
  try {
    const result = await genkitGenerateAudioFromText(input);
    return result;
  } catch (error) {
    console.error("Error in testElevenLabsTTS action:", error);
    if (error instanceof Error) {
      // The genkitGenerateAudioFromText helper already formats this well
      throw new Error(error.message);
    }
    throw new Error("An unexpected error occurred during ElevenLabs TTS test.");
  }
}
