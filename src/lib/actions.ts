
'use server';

import { generateMechaBot, type GenerateMechaBotInput } from '@/ai/flows/mecha-soul-bot-design';
import { generateCustomVoiceLines, type CustomVoiceLinesInput } from '@/ai/flows/custom-voice-lines';
import { generatePilotCharacter } from '@/ai/flows/pilot-generation-flow';
import { generatePilotVoiceLines as generatePilotAudio } from '@/ai/flows/pilot-voice-lines-flow';
import { generateAudioFromText, type TextToSpeechInput, type TextToSpeechOutput } from '@/ai/flows/google-tts-helpers';
import { askSymbi as askSymbiFlow } from '@/ai/flows/mecha-soul-chat-flow';
import { generateThemeVideo as generateVideoFlow, generateThemeImage as generateImageFlow } from '@/ai/flows/theme-generation-flow';
import { generateMechaVideo as generateMechaVideoFlow, type GenerateMechaVideoInput, type GenerateMechaVideoOutput } from '@/ai/flows/mecha-video-flow';

import type {
    GenerateMechaBotOutput,
    CustomVoiceLinesOutput,
    PilotGenerationInput,
    PilotGenerationOutput,
    PilotVoiceLinesInput,
    PilotVoiceLinesOutput,
    Mecha,
    MechaStats,
    MechaMetadata,
    NftAttribute,
    GenerateVideoInput,
    GenerateVideoOutput,
    GenerateImageInput,
    GenerateImageOutput
} from './types';

import { adminDb } from '@/ai/firebase-admin';
import type { FieldValue } from 'firebase-admin/firestore';


// Placeholder for IPFS CID - in a real scenario this would come from an IPFS upload service
let lastUploadedImageCID: string | null = "bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi"; // Example IPFS CID

export async function generateMechaDesign(input: GenerateMechaBotInput): Promise<GenerateMechaBotOutput> {
  console.log('[ACTION] generateMechaDesign called with:', JSON.stringify(input));
  try {
    const result = await generateMechaBot(input);
    console.log('[ACTION] generateMechaDesign result:', JSON.stringify(result));
    
    if (result.botImage && result.botImage.startsWith('https://storage.googleapis.com/')) {
        const { ipfsCid } = await simulateIpfsUpload(result.botImage);
        lastUploadedImageCID = ipfsCid;
        console.log(`[ACTION_SIM] Simulated IPFS CID for ${result.botImage}: ${ipfsCid}`);
    } else if (result.botImage && result.botImage.startsWith('data:image')) {
        console.log('[ACTION_SIM] Mecha image is a data URI, would need actual upload for real IPFS CID.');
        lastUploadedImageCID = `simulated-cid-for-data-uri-${input.botName || 'mecha'}`;
    }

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
    console.log('[ACTION] generateVoiceLines (Mecha) result obtained.');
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
    console.log('[ACTION] generatePilotVoiceLines result obtained.');
    return result;
  } catch (error) {
    console.error("Error in generatePilotVoiceLines action:", error);
    if (error instanceof Error && error.message) {
      throw new Error(error.message);
    }
    throw new Error("Failed to generate Pilot voice lines with AI. Please try again.");
  }
}

export async function testGoogleTTS(input: TextToSpeechInput): Promise<TextToSpeechOutput> {
   console.log("[ACTION - GOOGLE TTS TEST] Action called with input:", JSON.stringify(input));
  try {
    const result = await generateAudioFromText(input);
    console.log("[ACTION - GOOGLE TTS TEST] Audio generation successful. Data URI length:", result.audioDataUri.length);
    return result;
  } catch (error) {
    console.error("Error in testGoogleTTS action:", error);
    if (error instanceof Error && error.message) {
      throw new Error(`Google TTS failed: ${error.message}`);
    }
    throw new Error("Failed to generate audio via Google TTS. Please check model availability and API key.");
  }
}

export async function askSymbi(question: string): Promise<string> {
  console.log('[ACTION] askSymbi called with:', question);
  try {
    const result = await askSymbiFlow(question);
    return result;
  } catch (error) {
    console.error("Error in askSymbi action:", error);
    if (error instanceof Error && error.message) {
      throw new Error(error.message);
    }
    throw new Error("Symbi is currently unavailable. Please try again later.");
  }
}

export async function generateThemeVideo(input: GenerateVideoInput): Promise<GenerateVideoOutput> {
    return generateVideoFlow(input);
}
export async function generateThemeImage(input: GenerateImageInput): Promise<GenerateImageOutput> {
    return generateImageFlow(input);
}

export async function generateMechaVideo(input: GenerateMechaVideoInput): Promise<GenerateMechaVideoOutput> {
    return generateMechaVideoFlow(input);
}

// --- Simulated Blockchain Integration Actions ---

async function simulateIpfsUpload(firebaseStorageUrl: string): Promise<{ ipfsCid: string }> {
    console.log(`[ACTION_SIM_IPFS] Simulating IPFS upload for URL: ${firebaseStorageUrl}`);
    await new Promise(resolve => setTimeout(resolve, 700));
    const simulatedCid = `bafybeisimulatedcid${Math.random().toString(36).substring(2, 15)}`;
    console.log(`[ACTION_SIM_IPFS] Simulated IPFS Upload successful. CID: ${simulatedCid}`);
    return { ipfsCid: simulatedCid };
}

export async function generateNftMetadata(
  mechaData: Mecha,
  imageIpfsCid: string
): Promise<MechaMetadata> {
  console.log(`[ACTION_SIM_META] Generating NFT Metadata for Mecha ID: ${mechaData.id} with Image CID: ${imageIpfsCid}`);
  
  const attributes: NftAttribute[] = [
    { trait_type: "Serial Number", value: mechaData.id },
    { trait_type: "Core Class", value: mechaData.coreClass },
    { trait_type: "Rarity", value: mechaData.rarity },
    { trait_type: "Power", value: mechaData.stats.power, display_type: "number" },
    { trait_type: "Armor", value: mechaData.stats.armor, display_type: "number" },
    { trait_type: "Speed", value: mechaData.stats.speed, display_type: "number" },
    { trait_type: "SyncRate", value: mechaData.stats.syncRate, display_type: "number" },
    { trait_type: "Luck", value: mechaData.stats.luck, display_type: "number" },
  ];
  if (mechaData.backstory) attributes.push({ trait_type: "Backstory Synopsis", value: mechaData.backstory.substring(0, 100) + (mechaData.backstory.length > 100 ? "..." : "") });
  if (mechaData.designPhilosophy) attributes.push({ trait_type: "Design Philosophy Snippet", value: mechaData.designPhilosophy.substring(0,100) + (mechaData.designPhilosophy.length > 100 ? "..." : "") });

  const metadata: MechaMetadata = {
    name: mechaData.name,
    description: mechaData.description,
    image: `ipfs://${imageIpfsCid}`,
    external_url: `https://your-mechasoul-app.com/mechas/${mechaData.id}`,
    attributes: attributes,
  };
  
  await new Promise(resolve => setTimeout(resolve, 500));
  const metadataIpfsCid = `bafkreisimulatedmetadatacid${Math.random().toString(36).substring(2,10)}`;
  console.log(`[ACTION_SIM_META] Simulated Metadata JSON uploaded to IPFS. Metadata CID: ${metadataIpfsCid}`);
  
  return { ...metadata, conceptualMetadataIpfsCid: metadataIpfsCid } as MechaMetadata & { conceptualMetadataIpfsCid: string };
}

export async function initiateMechaMintingProcess(
  mechaData: Mecha,
  ownerWalletAddress: string
): Promise<{
  transactionHash: string;
  contractAddress: string;
  tokenId: string;
  tokenURI: string;
  statBoost: Partial<MechaStats>;
}> {
  console.log(`[ACTION_SIM_MINT_FLOW] Initiating minting process for Mecha ID: ${mechaData.id} by Wallet: ${ownerWalletAddress}`);

  let imageCid = lastUploadedImageCID;
  if (mechaData.imageUrl && mechaData.imageUrl.startsWith('https://storage.googleapis.com/') && !imageCid?.includes(mechaData.id.slice(-10))) {
      const uploadResult = await simulateIpfsUpload(mechaData.imageUrl);
      imageCid = uploadResult.ipfsCid;
  } else if (!imageCid) {
      console.warn("[ACTION_SIM_MINT_FLOW] No valid image CID for Mecha, using placeholder for metadata.");
      imageCid = "bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi";
  }
  
  const metadataResult = await generateNftMetadata(mechaData, imageCid!) as MechaMetadata & { conceptualMetadataIpfsCid: string };
  const tokenURI = `ipfs://${metadataResult.conceptualMetadataIpfsCid}`;

  console.log(`[ACTION_SIM_MINT_FLOW] Simulating call to MechaNFT.mint() with Owner: ${ownerWalletAddress}, TokenID: ${mechaData.id}, TokenURI: ${tokenURI}`);
  await new Promise(resolve => setTimeout(resolve, 1500));
  const transactionHash = `0xsim_tx_${Math.random().toString(36).substring(2, 15)}`;
  const contractAddress = "0xSimulatedMechaNFTContractPolygon";
  const tokenId = mechaData.id;

  console.log(`[ACTION_SIM_MINT_FLOW] Simulated Mint successful. TxHash: ${transactionHash}, TokenID: ${tokenId}`);

  const statBoost: Partial<MechaStats> = {
    power: 7,
    armor: 7,
  };

  return {
    transactionHash,
    contractAddress,
    tokenId,
    tokenURI,
    statBoost,
  };
}

export async function processMintEvent(eventData: { tokenId: string; owner: string; tokenURI: string }): Promise<void> {
    console.log('[ACTION_SIM_EVENT] Conceptual: processMintEvent (simulated Cloud Function) called with:', eventData);
    console.log(`[ACTION_SIM_EVENT]   - Would fetch metadata from IPFS: ${eventData.tokenURI}`);
    console.log(`[ACTION_SIM_EVENT]   - Would update Firestore for mechas/${eventData.tokenId} with owner ${eventData.owner}`);
    console.log(`[ACTION_SIM_EVENT]   - Would calculate/verify statBoost (if not already done).`);
}

export async function simulateSyncVsdBalanceToChain(userId: string, newVsdLiteBalance: number): Promise<void> {
    console.log(`[ACTION_SIM_VSD_SYNC] Conceptual: VSD Lite balance for user ${userId} changed to ${newVsdLiteBalance}.`);
    console.log(`[ACTION_SIM_VSD_SYNC]   - A real Cloud Function would now interact with the VSDToken ERC-20 contract.`);
    await new Promise(resolve => setTimeout(resolve, 500));
    console.log(`[ACTION_SIM_VSD_SYNC]   - Simulated on-chain VSD balance sync complete.`);
}

export async function getGameConfig() {
    if (!adminDb) {
        throw new Error('Database not initialized');
    }
    const docRef = adminDb.collection('mechasoulv1p_db_game_config').doc('main');
    const docSnap = await docRef.get();
    if (docSnap.exists) {
        return docSnap.data();
    }
    // Return default config if not found
    return {
        isBountyEnabled: false,
        bountyCost: 10,
        bountyWinChance: 0.1,
        bountyVsdWinChance: 0.7,
        promoMessage: '',
        isPromoActive: false,
    };
}
