
'use server';

import { generateMechaBot, type GenerateMechaBotInput } from '@/ai/flows/mecha-soul-bot-design';
import { generateCustomVoiceLines, type CustomVoiceLinesInput } from '@/ai/flows/custom-voice-lines';
import { generatePilotCharacter } from '@/ai/flows/pilot-generation-flow';
import { generatePilotVoiceLines as generatePilotAudio } from '@/ai/flows/pilot-voice-lines-flow'; 
import { generateAudioFromText, type TextToSpeechInput, type TextToSpeechOutput } from '@/ai/flows/elevenlabs-helpers';
import type { 
    GenerateMechaBotOutput, 
    CustomVoiceLinesOutput, 
    PilotGenerationInput, 
    PilotGenerationOutput, 
    PilotVoiceLinesInput, 
    PilotVoiceLinesOutput 
} from './types';


export async function generateMechaDesign(input: GenerateMechaBotInput): Promise<GenerateMechaBotOutput> {
  console.log('[ACTION] generateMechaDesign called with:', JSON.stringify(input));
  try {
    const result = await generateMechaBot(input);
    console.log('[ACTION] generateMechaDesign result:', JSON.stringify(result));
    return result;
  } catch (error) {
    console.error("Error in generateMechaDesign action:", error);
    if (error instanceof Error && error.message) {
      throw new Error(error.message);
    }
    throw new Error("Failed to generate Mecha design with AI. Please try again.");
  }
}

export async function generateVoiceLines(input: CustomVoiceLinesInput): Promise<CustomVoiceLinesOutput> {
  console.log('[ACTION] generateVoiceLines (Mecha) called with:', JSON.stringify(input));
  try {
    const result = await generateCustomVoiceLines(input);
    console.log('[ACTION] generateVoiceLines (Mecha) result obtained.'); // Avoid logging large data URI
    return result;
  } catch (error) {
    console.error("Error in generateVoiceLines action (Mecha):", error);
    if (error instanceof Error && error.message) {
      throw new Error(error.message);
    }
    throw new Error("Failed to generate Mecha voice lines with AI. Please try again.");
  }
}

export async function generatePilot(input: PilotGenerationInput): Promise<PilotGenerationOutput> {
  console.log('[ACTION] generatePilot called with:', JSON.stringify(input));
  try {
    const result = await generatePilotCharacter(input);
    console.log('[ACTION] generatePilot result:', JSON.stringify(result));
    return result;
  } catch (error) {
    console.error("Error in generatePilot action:", error);
    if (error instanceof Error && error.message) {
      throw new Error(error.message);
    }
    throw new Error("Failed to generate Pilot with AI. Please try again.");
  }
}

export async function generatePilotVoiceLines(input: PilotVoiceLinesInput): Promise<PilotVoiceLinesOutput> {
  console.log('[ACTION] generatePilotVoiceLines called with:', JSON.stringify(input));
  try {
    const result = await generatePilotAudio(input);
    console.log('[ACTION] generatePilotVoiceLines result obtained.'); // Avoid logging large data URI
    return result;
  } catch (error) {
    console.error("Error in generatePilotVoiceLines action:", error);
    if (error instanceof Error && error.message) {
      throw new Error(error.message);
    }
    throw new Error("Failed to generate Pilot voice lines with AI. Please try again.");
  }
}

export async function testElevenLabsTTS(input: TextToSpeechInput): Promise<TextToSpeechOutput> {
   console.log("[ACTION - ELEVENLABS TEST] Action called with input:", JSON.stringify(input));
  try {
    const result = await generateAudioFromText(input);
    console.log("[ACTION - ELEVENLABS TEST] Audio generation successful. Data URI length:", result.audioDataUri.length);
    return result;
  } catch (error) {
    console.error("Error in testElevenLabsTTS action:", error);
    if (error instanceof Error && error.message) {
      throw new Error(`ElevenLabs TTS failed: ${error.message}`);
    }
    throw new Error("Failed to generate audio via ElevenLabs. Please check API key and service status.");
  }
}
