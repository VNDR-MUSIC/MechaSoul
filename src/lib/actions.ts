

'use server';

import '@/ai/firebase-admin'; // Ensure Firebase Admin is initialized
import { adminDb } from '@/ai/firebase-admin';
import { generateMechaBot } from '@/ai/flows/mecha-soul-bot-design';
import { generatePilotCharacter } from '@/ai/flows/pilot-generation-flow';
import { generatePilotVoiceLines as generatePilotAudio } from '@/ai/flows/pilot-voice-lines-flow';
import { generateThemeVideo as generateVideoFlow, generateThemeImage as generateImageFlow } from '@/ai/flows/theme-generation-flow';
import { generateMechaNarrative as generateMechaAudio } from '@/ai/flows/custom-voice-lines';
import { generateBattleAnimation as generateBattleAnimationFlow } from '@/ai/flows/battle-animation-flow';
import { generateImageToVideo as generateImageToVideoFlow } from '@/ai/flows/image-to-video-flow';


import type {
    GenerateMechaBotInput,
    GenerateMechaBotOutput,
    PilotGenerationInput,
    PilotGenerationOutput,
    PilotVoiceLinesInput,
    PilotVoiceLinesOutput,
    CustomVoiceLinesInput,
    CustomVoiceLinesOutput,
    Mecha,
    MechaStats,
    MechaMetadata,
    NftAttribute,
    GenerateVideoInput,
    GenerateVideoOutput,
    BattleAnimationInput,
    BattleAnimationOutput,
    GenerateImageInput,
    GenerateImageOutput,
    GenerateImageToVideoInput,
    GenerateImageToVideoOutput,
    TextToSpeechInput,
    TextToSpeechOutput,
    AskSymbiInput,
    AskSymbiOutput,
    DailyBountyResult,
    DownloadAssetInput,
    DownloadAssetOutput
} from './types';

import { FieldValue } from 'firebase-admin/firestore';
import { logRevenueEvent } from './revenue-actions';
import { v4 as uuidv4 } from 'uuid';

const DOWNLOAD_ASSET_COST = 1; // VSD Lite
const CUSTOM_FORGE_COST = 7;
const RANDOM_FORGE_COST = 3;
const CUSTOM_PILOT_COST = 3;
const RANDOM_PILOT_COST = 1;

const MECHA_COLLECTION_NAME = 'mechasoulv1p_db_mechas';
const PILOT_COLLECTION_NAME = 'mechasoulv1p_db_pilots';

// Placeholder for IPFS CID - in a real scenario this would come from an IPFS upload service
let lastUploadedImageCID: string | null = "bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi"; // Example IPFS CID


// --- Helper Functions ---

const getInitialMarketValueByRarity = (rarity: Mecha['rarity']): number => {
  switch (rarity) {
    case 'Common': return 50;
    case 'Rare': return 75;
    case 'Epic': return 120;
    case 'Legendary': return 200;
    case 'Mythic': return 300;
    case 'Oni': return 500;
    case "Founder's Legacy": return 250;
    default: return 50;
  }
};

const determineRarityFromAI = (description: string, designPhilosophy: string): Mecha['rarity'] => {
    const descLower = description?.toLowerCase() || "";
    const philosophyLower = designPhilosophy?.toLowerCase() || "";
    if (!descLower && !philosophyLower) return 'Common';
    if (descLower.includes("oni") || philosophyLower.includes("oni")) return 'Oni';
    if (descLower.includes("prototype") || descLower.includes("experimental") || philosophyLower.includes("unstable power") || descLower.includes("mythic")) return 'Mythic';
    if (descLower.includes("legendary") || descLower.includes("ancient tech") || philosophyLower.includes("unparalleled")) return 'Legendary';
    if (descLower.includes("advanced alloy") || descLower.includes("elite unit") || philosophyLower.includes("superior design") || descLower.includes("epic")) return 'Epic';
    if (descLower.includes("reinforced plating") || descLower.includes("veteran") || philosophyLower.includes("reliable") || descLower.includes("rare")) return 'Rare';
    return 'Common';
};

const assignCoreClassFromAI = (description: string): string => {
    const descLower = description?.toLowerCase() || "";
    if (!descLower) return 'Versatile Frame';
    if (descLower.includes("heavy armor") || descLower.includes("tank") || descLower.includes("fortress")) return 'Juggernaut';
    if (descLower.includes("fast") || descLower.includes("agile") || descLower.includes("scout")) return 'Scout';
    if (descLower.includes("energy blade") || descLower.includes("swift strikes") || descLower.includes("close combat")) return 'Aetherblade';
    if (descLower.includes("long range") || descLower.includes("sniper") || descLower.includes("precision rifle")) return 'Sniper';
    if (descLower.includes("stealth") || descLower.includes("cloak") || descLower.includes("infiltrator")) return 'Infiltrator';
    if (descLower.includes("artillery") || descLower.includes("bombardment") || descLower.includes("missiles")) return 'Artillery';
    if (descLower.includes("support") || descLower.includes("repair") || descLower.includes("shielding allies")) return 'Support';
    return 'Versatile Frame';
};

const getRandomRarity = (): Mecha['rarity'] => {
  const rand = Math.random();
  if (rand < 0.005) return 'Oni';      // 0.5% chance
  if (rand < 0.015) return 'Mythic';    // 1% chance (0.5 + 1.0)
  if (rand < 0.035) return 'Legendary'; // 2% chance (1.5 + 2.0)
  if (rand < 0.115) return 'Epic';      // 8% chance (3.5 + 8)
  if (rand < 0.365) return 'Rare';      // 25% chance (11.5 + 25)
  return 'Common';                      // 63.5% chance
};


// --- Main Actions ---

export async function generateMechaDesign(input: GenerateMechaBotInput, userId: string, forgeMethod: 'custom' | 'random'): Promise<Mecha> {
  console.log('[ACTION] generateMechaDesign called with:', JSON.stringify(input));
  if (!adminDb) throw new Error('Database not initialized');
  
  try {
    const rarity = forgeMethod === 'random' ? getRandomRarity() : 'Rare'; // Custom forge defaults to at least Rare
    const finalInput = { ...input, rarity };

    const result = await generateMechaBot(finalInput);
    console.log('[ACTION] generateMechaDesign AI result:', JSON.stringify(result));

    if (!result.description) {
      throw new Error("AI failed to generate a description, which is required for Mecha creation.");
    }
    
    const mechaId = `mecha-${uuidv4()}`;
    const coreClass = assignCoreClassFromAI(result.description);
    const marketValue = getInitialMarketValueByRarity(finalInput.rarity as Mecha['rarity']);

    const newMechaData: Omit<Mecha, 'createdAt' | 'updatedAt'> = {
      id: mechaId,
      name: result.botName,
      coreClass: coreClass,
      rarity: finalInput.rarity as Mecha['rarity'], // Use the pre-determined rarity
      description: result.description,
      backstory: result.backstory,
      designPhilosophy: result.designPhilosophy,
      imageUrl: result.botImage,
      actionVideoUrl: result.actionVideoUrl,
      qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::${mechaId}`,
      stats: { power: 50, armor: 50, speed: 50, syncRate: 50, luck: 50 },
      marketValue: marketValue,
      battleHistory: [],
      userId: userId,
      pilotIds: [],
      pilots: [],
      forgeMethod: forgeMethod,
    };
    
    const mechaToSave = { ...newMechaData, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() };
    await adminDb.collection(MECHA_COLLECTION_NAME).doc(mechaId).set(mechaToSave);

    await logRevenueEvent({
      userId: userId,
      eventType: forgeMethod === 'custom' ? 'custom_forge' : 'random_forge',
      amount: forgeMethod === 'custom' ? CUSTOM_FORGE_COST : RANDOM_FORGE_COST,
      details: `Mecha: ${newMechaData.name} (${newMechaData.id})`,
    });

    return newMechaData as Mecha;
  } catch (error) {
    console.error("Error in generateMechaDesign action:", error);
    if (error instanceof Error && error.message) {
      throw new Error(error.message);
    }
    throw new Error("Failed to generate Mecha design with AI. Please try again.");
  }
}

export async function generatePilot(input: PilotGenerationInput, userId: string, forgeMethod: 'custom' | 'random'): Promise<Pilot> {
  console.log('[ACTION] generatePilot called with:', JSON.stringify(input));
  if (!adminDb) throw new Error('Database not initialized');

  try {
    const result = await generatePilotCharacter(input);
    console.log('[ACTION] generatePilot AI result:', JSON.stringify(result));
    
    if (!result.name || !result.species || !result.sex || !result.pilotTrait) {
        throw new Error("AI failed to generate one or more required pilot attributes.");
    }
    
    const pilotId = `pilot-${uuidv4()}`;
    const newPilotData: Omit<Pilot, 'createdAt' | 'updatedAt'> = {
      id: pilotId,
      name: result.name,
      species: result.species,
      sex: result.sex,
      avatarUrl: result.avatarUrl,
      backstory: result.backstory,
      pronouns: result.pronouns,
      pilotTrait: result.pilotTrait,
      boostType: result.boostType || 'None',
      boostAmount: result.boostAmount || 0,
      assignedMechaId: null,
      lastPilotedTimestamp: null,
      lastPilotedMechaId: null,
      userId: userId, // Ensure userId is included
    };

    const pilotToSave = { ...newPilotData, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() };
    await adminDb.collection(PILOT_COLLECTION_NAME).doc(pilotId).set(pilotToSave);
    
    await logRevenueEvent({
        userId: userId,
        eventType: forgeMethod === 'custom' ? 'custom_pilot' : 'random_pilot',
        amount: forgeMethod === 'custom' ? CUSTOM_PILOT_COST : RANDOM_PILOT_COST,
        details: `Pilot: ${newPilotData.name} (${newPilotData.id})`,
    });

    return newPilotData as Pilot;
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
    return {
        pilotNarrativeAudioUrl: result.pilotNarrativeAudioUrl,
        commsEffectDescription: result.commsEffectDescription,
    };
  } catch (error) {
    console.error("Error in generatePilotVoiceLines action:", error);
    if (error instanceof Error && error.message) {
      throw new Error(error.message);
    }
    throw new Error("Failed to generate Pilot voice lines with AI. Please try again.");
  }
}

export async function generateMechaNarrative(input: CustomVoiceLinesInput): Promise<CustomVoiceLinesOutput> {
    console.log('[ACTION] generateMechaNarrative (for Mecha) called with:', JSON.stringify(input));
    return generateMechaAudio(input);
}

export async function generateThemeVideo(input: GenerateVideoInput): Promise<GenerateVideoOutput> {
    return generateVideoFlow(input);
}
export async function generateThemeImage(input: GenerateImageInput): Promise<GenerateImageOutput> {
    return generateImageFlow(input);
}

export async function createBattleAnimation(input: BattleAnimationInput): Promise<BattleAnimationOutput> {
    console.log('[ACTION] createBattleAnimation called with:', input);
    return generateBattleAnimationFlow(input);
}

export async function generateImageToVideo(input: GenerateImageToVideoInput): Promise<GenerateImageToVideoOutput> {
    console.log('[ACTION] generateImageToVideo called with:', input);
    return generateImageToVideoFlow(input);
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


const randomPromptThemes = [
  "A nimble scout Mecha, built for speed and reconnaissance, GITS anime style.",
  "A heavily armored siege Mecha, designed to break enemy lines, GITS anime style.",
  "An elegant sniper Mecha, with advanced optics and energy camouflage, GITS anime style.",
  "A versatile all-rounder Mecha, balanced for various combat scenarios, GITS anime style.",
  "A mysterious, alien-tech inspired Mecha with bio-luminescent parts, GITS anime style."
];

export async function claimDailyBounty(userId: string, bountyCost: number): Promise<DailyBountyResult> {
    if (!adminDb) {
        throw new Error('Database not initialized');
    }

    const userProfileRef = adminDb.collection('mechasoulv1p_db_user_profiles').doc(userId);
    const configRef = adminDb.collection('mechasoulv1p_db_game_config').doc('main');

    try {
        return await adminDb.runTransaction(async (transaction) => {
            const [userDoc, configDoc] = await Promise.all([
                transaction.get(userProfileRef),
                transaction.get(configRef)
            ]);

            if (!userDoc.exists) throw new Error("User profile not found.");

            const userData = userDoc.data()!;
            const configData = configDoc.exists ? configDoc.data()! : await getGameConfig(); // fallback

            if (!configData.isBountyEnabled) throw new Error("The Daily Bounty is currently disabled.");

            const lastClaim = userData.lastBountyClaim ? (userData.lastBountyClaim as Timestamp).toDate() : null;
            const now = new Date();
            if (lastClaim && now.getFullYear() === lastClaim.getFullYear() && now.getMonth() === lastClaim.getMonth() && now.getDate() === lastClaim.getDate()) {
                throw new Error("Daily bounty has already been claimed today.");
            }

            if ((userData.vsdLiteBalance || 0) < bountyCost) throw new Error("Insufficient VSD Lite balance.");

            // Deduct cost and update claim timestamp
            transaction.update(userProfileRef, { 
                vsdLiteBalance: FieldValue.increment(-bountyCost),
                lastBountyClaim: FieldValue.serverTimestamp()
            });

            // Determine prize
            if (Math.random() < configData.bountyWinChance) {
                // User wins a Mecha
                const randomTheme = randomPromptThemes[Math.floor(Math.random() * randomPromptThemes.length)];
                const result = await generateMechaBot({ designPrompt: `Generate a random Mecha based on the theme: "${randomTheme}". Surprise me.`, rarity: getRandomRarity() });

                const mechaId = `mecha-${uuidv4()}`;
                const rarity = determineRarityFromAI(result.description, result.designPhilosophy);
                const newMecha: Mecha = {
                    id: mechaId,
                    name: result.botName,
                    coreClass: assignCoreClassFromAI(result.description),
                    rarity: rarity,
                    description: result.description,
                    backstory: result.backstory,
                    designPhilosophy: result.designPhilosophy,
                    imageUrl: result.botImage,
                    qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::${mechaId}`,
                    stats: { power: 40, armor: 40, speed: 40, syncRate: 40, luck: 40 },
                    marketValue: getInitialMarketValueByRarity(rarity),
                    userId: userId,
                    createdAt: FieldValue.serverTimestamp() as any,
                    updatedAt: FieldValue.serverTimestamp() as any,
                    forgeMethod: 'random',
                    pilotIds: [],
                    pilots: []
                };

                transaction.set(adminDb.collection('mechasoulv1p_db_mechas').doc(mechaId), newMecha);
                await logRevenueEvent({ userId, eventType: 'daily_bounty_won_mecha', amount: 0, details: `Won Mecha: ${newMecha.name}` });
                return { success: true, result: { type: 'mecha', value: newMecha } };
            } else {
                // User wins VSD
                const vsdWinAmount = Math.floor(Math.random() * 40) + 10; // 10-50 VSD
                transaction.update(userProfileRef, { vsdLiteBalance: FieldValue.increment(vsdWinAmount) });
                await logRevenueEvent({ userId, eventType: 'daily_bounty_won_vsd', amount: vsdWinAmount, details: 'Won VSD from daily bounty' });
                return { success: true, result: { type: 'vsd', value: vsdWinAmount } };
            }
        });
    } catch (error) {
        console.error("Error in claimDailyBounty:", error);
        return { success: false, error: (error as Error).message };
    }
}

export async function processAssetDownload(input: DownloadAssetInput): Promise<DownloadAssetOutput> {
  if (!adminDb) {
    throw new Error('Database not initialized');
  }

  const userProfileRef = adminDb.collection('mechasoulv1p_db_user_profiles').doc(input.userId);

  try {
    // This action doesn't need a transaction if we trust the client-side check,
    // but a transaction is safer to prevent race conditions.
    // For simplicity here, we'll just update directly after checking.
    const userDoc = await userProfileRef.get();
    if (!userDoc.exists) throw new Error('User profile not found.');
    
    const userData = userDoc.data()!;
    if ((userData.vsdLiteBalance || 0) < DOWNLOAD_ASSET_COST) {
        throw new Error('Insufficient VSD Lite to download.');
    }
    
    // The cost is deducted on the client-side *before* this server action is called
    // So this server action is purely for logging the event for now.
    await logRevenueEvent({
      userId: input.userId,
      eventType: 'vsd_download',
      amount: DOWNLOAD_ASSET_COST,
      details: `Downloaded ${input.assetType} ID: ${input.assetId}`,
    });

    return { success: true };
  } catch (error) {
    console.error(`Error processing download for asset ${input.assetId}:`, error);
    return { success: false, error: (error as Error).message };
  }
}


