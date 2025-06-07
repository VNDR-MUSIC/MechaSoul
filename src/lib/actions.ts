
'use server';

import { generateMechaBot as genkitGenerateMechaBot, type GenerateMechaBotInput } from '@/ai/flows/mecha-soul-bot-design';
import { generateCustomVoiceLines as genkitGenerateCustomVoiceLines, type CustomVoiceLinesInput } from '@/ai/flows/custom-voice-lines';
import { generatePilotCharacter as genkitGeneratePilotCharacter } from '@/ai/flows/pilot-generation-flow';
import type { GenerateMechaBotOutput, CustomVoiceLinesOutput, PilotGenerationInput, PilotGenerationOutput } from './types';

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
    console.error("Error generating voice lines:", error);
    throw new Error("Failed to generate voice lines. Please try again.");
  }
}

export async function generatePilot(input: PilotGenerationInput): Promise<PilotGenerationOutput> {
  try {
    const result = await genkitGeneratePilotCharacter(input);
    // The Genkit flow is designed to return PilotGenerationOutput directly
    return result;
  } catch (error) {
    console.error("Error generating Pilot:", error);
    throw new Error("Failed to generate Pilot. Please try again.");
  }
}
