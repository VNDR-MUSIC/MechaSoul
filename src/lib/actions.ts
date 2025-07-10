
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
    Mecha,
    MechaStats,
    MechaMetadata,
    NftAttribute
} from './types';

// Placeholder for IPFS CID - in a real scenario this would come from an IPFS upload service
let lastUploadedImageCID: string | null = "bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi"; // Example IPFS CID

export async function generateMechaDesign(input: GenerateMechaBotInput): Promise<GenerateMechaBotOutput> {
  console.log('[ACTION] generateMechaDesign called with:', JSON.stringify(input));
  try {
    const result = await generateMechaBot(input);
    console.log('[ACTION] generateMechaDesign result:', JSON.stringify(result));
    
    // Simulate IPFS upload if an image was generated and available via a URL
    if (result.botImage && result.botImage.startsWith('https://storage.googleapis.com/')) {
        // In a real scenario, your "IPFS Uploader" Cloud Function would be triggered by this Firebase Storage upload.
        // For this simulation, we capture a simulated CID.
        const { ipfsCid } = await simulateIpfsUpload(result.botImage); // Simulate the IPFS upload part
        lastUploadedImageCID = ipfsCid; // Store this for metadata generation if needed immediately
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

// --- Simulated Blockchain Integration Actions ---

/**
 * Simulates the "IPFS Uploader" Cloud Function (Template C).
 * In a real scenario, this function would be triggered by a Firebase Storage event.
 * For simulation, we call it conceptually.
 */
async function simulateIpfsUpload(firebaseStorageUrl: string): Promise<{ ipfsCid: string }> {
    console.log(`[ACTION_SIM_IPFS] Simulating IPFS upload for URL: ${firebaseStorageUrl}`);
    await new Promise(resolve => setTimeout(resolve, 700)); // Simulate network delay
    const simulatedCid = `bafybeisimulatedcid${Math.random().toString(36).substring(2, 15)}`;
    console.log(`[ACTION_SIM_IPFS] Simulated IPFS Upload successful. CID: ${simulatedCid}`);
    return { ipfsCid: simulatedCid };
}

/**
 * Simulates the "Metadata Generator" Cloud Function (Template B).
 * Takes Mecha data and a (simulated) imageCID to produce NFT metadata.
 */
export async function generateNftMetadata(
  mechaData: Mecha,
  imageIpfsCid: string // This would come from the IPFS Uploader function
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
  if (mechaData.backstory) attributes.push({ trait_type: "Backstory Synopsis", value: mechaData.backstory.substring(0, 100) + (mechaData.backstory.length > 100 ? "..." : "") }); // Keep it short for attributes
  if (mechaData.designPhilosophy) attributes.push({ trait_type: "Design Philosophy Snippet", value: mechaData.designPhilosophy.substring(0,100) + (mechaData.designPhilosophy.length > 100 ? "..." : "") });

  const metadata: MechaMetadata = {
    name: mechaData.name,
    description: mechaData.description,
    image: `ipfs://${imageIpfsCid}`, // Use the provided image CID
    external_url: `https://your-mechasoul-app.com/mechas/${mechaData.id}`, // Replace with your actual app URL
    attributes: attributes,
  };
  
  // Simulate uploading this metadata JSON to IPFS
  await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay
  const metadataIpfsCid = `bafkreisimulatedmetadatacid${Math.random().toString(36).substring(2,10)}`;
  console.log(`[ACTION_SIM_META] Simulated Metadata JSON uploaded to IPFS. Metadata CID: ${metadataIpfsCid}`);
  
  // For the purpose of this simulation, we return the metadata object itself.
  // The `tokenURI` used in the mint call would be `ipfs://${metadataIpfsCid}`.
  // We'll also add this conceptual `metadataIpfsCid` to the returned object for the frontend to know.
  return { ...metadata, conceptualMetadataIpfsCid: metadataIpfsCid } as MechaMetadata & { conceptualMetadataIpfsCid: string };
}


/**
 * Simulates the "handleNftMinting" Cloud Function process, initiated by the frontend.
 * This server action orchestrates metadata generation, simulated IPFS upload for metadata,
 * and simulated smart contract minting.
 */
export async function initiateMechaMintingProcess(
  mechaData: Mecha,
  ownerWalletAddress: string
): Promise<{
  transactionHash: string;
  contractAddress: string;
  tokenId: string;
  tokenURI: string; // This will be the IPFS URI of the metadata JSON
  statBoost: Partial<MechaStats>;
}> {
  console.log(`[ACTION_SIM_MINT_FLOW] Initiating minting process for Mecha ID: ${mechaData.id} by Wallet: ${ownerWalletAddress}`);

  // 1. Simulate Image IPFS Upload (if not already an IPFS URL)
  let imageCid = lastUploadedImageCID; // Use previously stored CID if available from generateMechaDesign
  if (mechaData.imageUrl && mechaData.imageUrl.startsWith('https://storage.googleapis.com/') && !imageCid?.includes(mechaData.id.slice(-10))) { // Check if CID seems related
      const uploadResult = await simulateIpfsUpload(mechaData.imageUrl);
      imageCid = uploadResult.ipfsCid;
  } else if (!imageCid) {
      // Fallback if no image URL or previous CID (should ideally not happen if image generation is successful)
      console.warn("[ACTION_SIM_MINT_FLOW] No valid image CID for Mecha, using placeholder for metadata.");
      imageCid = "bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi"; // Default placeholder
  }
  
  // 2. Generate NFT Metadata (which also simulates uploading metadata JSON to IPFS)
  const metadataResult = await generateNftMetadata(mechaData, imageCid!) as MechaMetadata & { conceptualMetadataIpfsCid: string };
  const tokenURI = `ipfs://${metadataResult.conceptualMetadataIpfsCid}`;

  // 3. Simulate calling MechaNFT.mint() on Polygon
  console.log(`[ACTION_SIM_MINT_FLOW] Simulating call to MechaNFT.mint() with Owner: ${ownerWalletAddress}, TokenID: ${mechaData.id}, TokenURI: ${tokenURI}`);
  await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate blockchain transaction
  const transactionHash = `0xsim_tx_${Math.random().toString(36).substring(2, 15)}`;
  const contractAddress = "0xSimulatedMechaNFTContractPolygon"; // Placeholder
  const tokenId = mechaData.id; // Using Mecha ID as Token ID for simplicity

  console.log(`[ACTION_SIM_MINT_FLOW] Simulated Mint successful. TxHash: ${transactionHash}, TokenID: ${tokenId}`);

  // 4. Define Stat Boost
  const statBoost: Partial<MechaStats> = {
    power: 7, // Example boost
    armor: 7, // Example boost
  };

  return {
    transactionHash,
    contractAddress,
    tokenId,
    tokenURI,
    statBoost,
  };
}


/**
 * Simulates the "Blockchain Event Listener" Cloud Function (Template A) conceptually.
 * In a real system, this would be a separate Cloud Function triggered by on-chain events.
 * The frontend calls this after a *simulated* mint to log the conceptual processing.
 */
export async function processMintEvent(eventData: { tokenId: string; owner: string; tokenURI: string }): Promise<void> {
    console.log('[ACTION_SIM_EVENT] Conceptual: processMintEvent (simulated Cloud Function) called with:', eventData);
    // This function, if real, would:
    // 1. Fetch metadata from IPFS using eventData.tokenURI.
    // 2. Reconcile/update the Firestore document for `mechas/{eventData.tokenId}`
    //    with confirmed on-chain owner, tokenURI, and potentially apply/verify stat boosts.
    //    This step is crucial for ensuring Firestore reflects the blockchain state.
    console.log(`[ACTION_SIM_EVENT]   - Would fetch metadata from IPFS: ${eventData.tokenURI}`);
    console.log(`[ACTION_SIM_EVENT]   - Would update Firestore for mechas/${eventData.tokenId} with owner ${eventData.owner}`);
    console.log(`[ACTION_SIM_EVENT]   - Would calculate/verify statBoost (if not already done).`);
}


/**
 * Simulates the "verifyWalletAndIssueToken" Cloud Function (Template B from prompt, for auth).
 * A real implementation requires a backend to verify the signature and create a custom Firebase token.
 */
export async function getFirebaseCustomTokenForWallet(walletAddress: string, signature: string): Promise<string> {
    console.log(`[ACTION_SIM_AUTH] Simulating getFirebaseCustomTokenForWallet for address: ${walletAddress}`);
    // IMPORTANT: In a real app, your backend would:
    // 1. Define a standard message for users to sign (e.g., "Sign in to MechaSoul Forge: <nonce>").
    // 2. Verify the provided `signature` against the `walletAddress` and the known message + nonce.
    // 3. If valid, use the Firebase Admin SDK to create a custom token. This might involve
    //    checking if a Firebase user already exists for this wallet or creating one.
    //    A mapping between walletAddress and Firebase UID would be stored (e.g., in Firestore).
    if (!signature.startsWith("0xsimulatedsignature")) {
        // Basic check for our simulation
        throw new Error("Simulated signature verification failed.");
    }
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate backend processing
    const simulatedCustomToken = `simulated-firebase-custom-token-for-${walletAddress}-${Date.now()}`;
    console.log(`[ACTION_SIM_AUTH]   Returning simulated custom Firebase token.`);
    return simulatedCustomToken;
}

/**
 * Simulates the "syncVsdBalances" Cloud Function.
 * This is purely conceptual for the frontend. A real function would listen to Firestore
 * and interact with the VSDToken ERC-20 contract.
 */
export async function simulateSyncVsdBalanceToChain(userId: string, newVsdLiteBalance: number): Promise<void> {
    console.log(`[ACTION_SIM_VSD_SYNC] Conceptual: VSD Lite balance for user ${userId} changed to ${newVsdLiteBalance}.`);
    console.log(`[ACTION_SIM_VSD_SYNC]   - A real Cloud Function would now interact with the VSDToken ERC-20 contract.`);
    // Example: call VSDToken.transfer() or adjust allowances if VSD Lite is being "bridged" or "pegged".
    // This depends heavily on your VSD tokenomics design.
    await new Promise(resolve => setTimeout(resolve, 500)); // Simulate interaction
    console.log(`[ACTION_SIM_VSD_SYNC]   - Simulated on-chain VSD balance sync complete.`);
}

    