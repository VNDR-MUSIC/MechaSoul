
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
    PilotVoiceLinesOutput,
    Mecha, // Added Mecha for metadata
    MechaMetadata, // Added for metadata structure
    NftAttribute
} from './types';

// Placeholder for IPFS CID - in a real scenario this would come from an IPFS upload service
let lastUploadedImageCID: string | null = "bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi"; // Example IPFS CID

export async function generateMechaDesign(input: GenerateMechaBotInput): Promise<GenerateMechaBotOutput> {
  console.log('[ACTION] generateMechaDesign called with:', JSON.stringify(input));
  try {
    const result = await generateMechaBot(input);
    console.log('[ACTION] generateMechaDesign result:', JSON.stringify(result));
    // Simulate IPFS upload if an image was generated
    if (result.botImage && !result.botImage.startsWith('data:')) { // Assuming botImage is a URL from Firebase Storage
        // In a real scenario, you'd download this image and upload to IPFS
        // For simulation, we'll just use a placeholder or assume it's already on IPFS if it's not a data URI.
        console.log(`[ACTION] Mecha image (${result.botImage}) would be uploaded to IPFS here.`);
        // For this simulation, if it's a real URL, let's pretend it's an IPFS URL for metadata
        if(result.botImage.startsWith('https://storage.googleapis.com/')) {
            lastUploadedImageCID = `simulated-cid-for-${input.botName || 'mecha'}`; // Simulate a CID
        }
    } else if (result.botImage && result.botImage.startsWith('data:image')) {
        console.log('[ACTION] Mecha image is a data URI, would need conversion and IPFS upload for real NFT.');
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

// --- Placeholder Actions for Blockchain Integration ---

// Simulates B. Metadata Generator Cloud Function
export async function generateNftMetadata(mechaData: Mecha): Promise<MechaMetadata> {
  console.log('[ACTION_SIM] generateNftMetadata called for Mecha ID:', mechaData.id);
  // In a real scenario, 'lastUploadedImageCID' would come from the IPFS Uploader function result
  // or be derived from mechaData.imageUrl if it's already an IPFS link.
  const imageCid = mechaData.imageUrl?.startsWith('ipfs://')
    ? mechaData.imageUrl
    : lastUploadedImageCID
      ? `ipfs://${lastUploadedImageCID}`
      : `ipfs://YOUR_DEFAULT_IMAGE_CID_HERE`; // Fallback if no image CID available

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
  if (mechaData.backstory) attributes.push({ trait_type: "Backstory", value: mechaData.backstory });
  if (mechaData.designPhilosophy) attributes.push({ trait_type: "Design Philosophy", value: mechaData.designPhilosophy });

  const metadata: MechaMetadata = {
    name: mechaData.name,
    description: mechaData.description,
    image: imageCid,
    external_url: `https://your-mechasoul-app.com/mechas/${mechaData.id}`, // Replace with your actual app URL
    attributes: attributes,
  };
  console.log('[ACTION_SIM] Generated NFT Metadata:', JSON.stringify(metadata));
  return metadata;
}

// Simulates C. IPFS Uploader (called conceptually when an image is finalized in storage)
// For now, this is just a conceptual placeholder.
// A real implementation would be a Firebase Storage Cloud Function trigger.
export async function uploadImageToIpfs(firebaseStorageUrl: string): Promise<{ ipfsCid: string }> {
    console.log(`[ACTION_SIM] uploadImageToIpfs called for URL: ${firebaseStorageUrl}`);
    // Simulate IPFS upload delay and CID generation
    await new Promise(resolve => setTimeout(resolve, 1000));
    const simulatedCid = `bafybeisimulatedcid${Math.random().toString(36).substring(2, 15)}`;
    lastUploadedImageCID = simulatedCid; // Store for metadata generation
    console.log(`[ACTION_SIM] Simulated IPFS Upload successful. CID: ${simulatedCid}`);
    return { ipfsCid: simulatedCid };
}

// Simulates interacting with a smart contract to mint.
// In reality, this would involve sending a transaction to the Polygon network.
export async function simulateMintOnPolygon(
    ownerWalletAddress: string,
    tokenId: string,
    tokenURI: string // IPFS URI of the metadata JSON
  ): Promise<{ transactionHash: string; contractAddress: string }> {
  console.log(`[ACTION_SIM] simulateMintOnPolygon called for:
    Owner: ${ownerWalletAddress}
    Token ID: ${tokenId}
    Token URI: ${tokenURI}`);

  // Simulate blockchain transaction delay
  await new Promise(resolve => setTimeout(resolve, 2500));

  const simulatedTxHash = `0x${[...Array(64)].map(() => Math.floor(Math.random() * 16).toString(16)).join('')}`;
  const simulatedContractAddress = "0xPolygonMechaNFTContractAddressSimulated"; // Placeholder

  console.log(`[ACTION_SIM] Simulated Mint successful. TxHash: ${simulatedTxHash}`);
  return {
    transactionHash: simulatedTxHash,
    contractAddress: simulatedContractAddress,
  };
}

// Simulates A. Blockchain Event Listener processing (conceptually)
// This would be triggered by an actual Cloud Function listening to on-chain events.
// For the frontend, we can call this after a simulated mint.
export async function processMintEvent(eventData: { tokenId: string; owner: string; tokenURI: string }): Promise<void> {
    console.log('[ACTION_SIM] processMintEvent called with:', eventData);
    // 1. Fetch metadata from IPFS (simulated)
    console.log(`[ACTION_SIM]   Simulating fetching metadata from IPFS URI: ${eventData.tokenURI}`);
    // 2. Write to Firestore mechas/{tokenId} (This would be done by the actual Cloud Function)
    //    - The frontend already saves Mecha data when it's initially created.
    //    - This function in a real scenario would update Firestore with the on-chain confirmed owner, tokenId, etc.
    //    - For simulation, we assume the frontend NftMintControls already updated Firestore.
    // 3. Calculate statBoost (off-chain) - This is already handled in NftMintControls simulation.
    console.log(`[ACTION_SIM]   Mecha data for tokenId ${eventData.tokenId} would be reconciled/updated in Firestore by the real Cloud Function.`);
}


// Simulates linking wallet to Firebase (Step 2 of WALLET-FIREBASE AUTH FLOW)
// A real implementation requires a backend to verify the signature and create a custom Firebase token.
export async function getFirebaseCustomTokenForWallet(walletAddress: string, signature: string): Promise<string> {
    console.log(`[ACTION_SIM] getFirebaseCustomTokenForWallet called for address: ${walletAddress} with signature (length: ${signature.length})`);
    // IMPORTANT: In a real app, your backend would:
    // 1. Verify the signature against the walletAddress and a known message.
    // 2. If valid, use the Firebase Admin SDK to create a custom token for the user (creating a Firebase user if one doesn't exist for this wallet).
    await new Promise(resolve => setTimeout(resolve, 1000));
    const simulatedCustomToken = `simulated-firebase-custom-token-for-${walletAddress}`;
    console.log(`[ACTION_SIM]   Returning simulated custom token.`);
    return simulatedCustomToken;
}


    