
'use server';

import { generateMechaBot as nonAiGenerateMechaBot, type GenerateMechaBotInput } from '@/ai/flows/mecha-soul-bot-design';
import { generateCustomVoiceLines as nonAiGenerateCustomVoiceLines, type CustomVoiceLinesInput } from '@/ai/flows/custom-voice-lines';
import { generatePilotCharacter as nonAiGeneratePilotCharacter } from '@/ai/flows/pilot-generation-flow';
import { generatePilotVoiceLines as nonAiGeneratePilotVoiceLines, type PilotVoiceLinesInput as PilotVoiceInputType } from '@/ai/flows/pilot-voice-lines-flow';
// TextToSpeechInput and Output are still imported for testElevenLabsTTS, though it will be disabled.
import type { TextToSpeechInput, TextToSpeechOutput } from '@/ai/flows/elevenlabs-helpers';
import type { GenerateMechaBotOutput, CustomVoiceLinesOutput, PilotGenerationInput, PilotGenerationOutput, PilotVoiceLinesOutput } from './types';

// AI IS DISABLED - These functions now call non-AI placeholder generators.

export async function generateMechaDesign(input: GenerateMechaBotInput): Promise<GenerateMechaBotOutput> {
  try {
    // Calls the modified, non-AI version from the flows directory
    const result = await nonAiGenerateMechaBot(input);
    return result;
  } catch (error) {
    console.error("Error in generateMechaDesign action (NON-AI):", error);
    if (error instanceof Error && error.message) {
      throw new Error(error.message);
    }
    throw new Error("Failed to 'generate' Mecha design (NON-AI). Please try again.");
  }
}

export async function generateVoiceLines(input: CustomVoiceLinesInput): Promise<CustomVoiceLinesOutput> {
  try {
    // Calls the modified, non-AI version
    const result = await nonAiGenerateCustomVoiceLines(input);
    return result;
  } catch (error) {
    console.error("Error in generateVoiceLines action (Mecha - NON-AI):", error);
    if (error instanceof Error && error.message) {
      throw new Error(error.message);
    }
    throw new Error("Failed to 'generate' Mecha voice lines (NON-AI). Please try again.");
  }
}

export async function generatePilot(input: PilotGenerationInput): Promise<PilotGenerationOutput> {
  try {
    // Calls the modified, non-AI version
    const result = await nonAiGeneratePilotCharacter(input);
    return result;
  } catch (error) {
    console.error("Error in generatePilot action (NON-AI):", error);
    if (error instanceof Error && error.message) {
      throw new Error(error.message);
    }
    throw new Error("Failed to 'generate' Pilot (NON-AI). Please try again.");
  }
}

export async function generatePilotVoiceLines(input: PilotVoiceInputType): Promise<PilotVoiceLinesOutput> {
  try {
    // Calls the modified, non-AI version
    const result = await nonAiGeneratePilotVoiceLines(input);
    return result;
  } catch (error) {
    console.error("Error in generatePilotVoiceLines action (NON-AI):", error);
    if (error instanceof Error && error.message) {
      throw new Error(error.message);
    }
    throw new Error("Failed to 'generate' Pilot voice lines (NON-AI). Please try again.");
  }
}

export async function testElevenLabsTTS(input: TextToSpeechInput): Promise<TextToSpeechOutput> {
  console.warn("testElevenLabsTTS action called, but AI integration (including ElevenLabs) is currently disabled.");
  // Return an error or a clearly marked placeholder.
  // Throwing an error makes it clear the feature is off.
  throw new Error("ElevenLabs TTS feature is currently disabled as AI integration has been removed.");
  /*
  // Or, return placeholder:
  return {
    audioDataUri: '', // Empty string to signify no audio
    // error: "ElevenLabs TTS feature is currently disabled." // Optional error field if your type supports it
  };
  */
}
