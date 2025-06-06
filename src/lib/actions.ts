'use server';

import { generateMechaBot as genkitGenerateMechaBot, type GenerateMechaBotInput } from '@/ai/flows/mecha-soul-bot-design';
import { generateCustomVoiceLines as genkitGenerateCustomVoiceLines, type CustomVoiceLinesInput } from '@/ai/flows/custom-voice-lines';
import type { GenerateMechaBotOutput, CustomVoiceLinesOutput } from './types';

export async function generateMechaDesign(input: GenerateMechaBotInput): Promise<GenerateMechaBotOutput> {
  try {
    // The genkit flow already returns the correct output structure.
    // If it didn't, we'd map it here.
    const result = await genkitGenerateMechaBot(input);
    return result;
  } catch (error) {
    console.error("Error generating Mecha design:", error);
    throw new Error("Failed to generate Mecha design. Please try again.");
  }
}

export async function generateVoiceLines(input: CustomVoiceLinesInput): Promise<CustomVoiceLinesOutput> {
  try {
    // The genkit flow already returns the correct output structure.
    const result = await genkitGenerateCustomVoiceLines(input);
    return result;
  } catch (error) {
    console.error("Error generating voice lines:", error);
    throw new Error("Failed to generate voice lines. Please try again.");
  }
}
