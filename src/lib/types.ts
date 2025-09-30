
import type { Timestamp, FieldValue } from 'firebase/firestore';
import { z } from 'zod';

export type Species = 'Human' | 'Alien Humanoid' | 'AI Construct';
export const SpeciesEnumSchema = z.enum(['Human', 'Alien Humanoid', 'AI Construct']);

export type PilotSex = 'Male' | 'Female' | 'Non-binary' | 'Unspecified';
export const PilotSexEnumSchema = z.enum(['Male', 'Female', 'Non-binary', 'Unspecified']);

export type StatBoostType = 'Power' | 'Armor' | 'Speed' | 'SyncRate' | 'Luck' | 'None';
export const StatBoostTypeEnumSchema = z.enum(['Power', 'Armor', 'Speed', 'SyncRate', 'Luck', 'None']);

export type RevenueEventType = 'custom_forge' | 'random_forge' | 'custom_pilot' | 'random_pilot' | 'nft_mint' | 'pick_a_fight' | 'vsd_purchase' | 'scrap_mecha' | 'battle_animation' | 'p2p_trade_purchase' | 'p2p_trade_sale' | 'trade_fee' | 'daily_bounty_won_vsd' | 'daily_bounty_won_mecha' | 'daily_bounty_cost' | 'vsd_download' | 'battle_loss_deduction' | 'narrative_generation' | 'war_games_fee' | 'war_games_reward';

export type UserAccountStatus = 'active' | 'suspended';

export interface UserProfileData {
  uid: string;
  displayName?: string | null;
  email?: string | null;
  walletAddress?: string | null;
  vsdLiteBalance: number;
  createdAt: Timestamp | FieldValue | string;
  updatedAt: Timestamp | FieldValue | string;
  photoURL: string | null;
  status?: UserAccountStatus;
  revenueEvents?: RevenueEvent[];
  lastBountyClaim?: Timestamp | FieldValue | string;
}

export interface RevenueEvent {
    id: string;
    userId: string;
    eventType: RevenueEventType;
    amount: number;
    details: string; 
    createdAt: Timestamp | FieldValue | string;
    userDisplayName?: string;
    userEmail?: string;
}

export const PilotVoiceLinesOutputSchema = z.object({
  pilotNarrativeAudioUrl: z.string().url().describe("The public URL of the generated audio file in Firebase Storage."),
  commsEffectDescription: z.string().describe("Textual description of the suggested comms effect."),
});
export type PilotVoiceLinesOutput = z.infer<typeof PilotVoiceLinesOutputSchema>;

export interface Pilot {
  id: string;
  name: string;
  species: Species;
  sex: PilotSex;
  avatarUrl?: string | null;
  backstory?: string;
  pronouns?: string;
  pilotTrait: string;
  pilotNarrativeAudioUrl?: string;
  commsEffectDescription?: string;
  assignedMechaId?: string | null;
  lastPilotedTimestamp?: string | null;
  lastPilotedMechaId?: string | null;
  boostType?: StatBoostType;
  boostAmount?: number;
  createdAt?: Timestamp | FieldValue | string;
  updatedAt?: Timestamp | FieldValue | string;
  userId?: string | null;
  ownerInfo?: {
    displayName: string | null;
    photoURL: string | null;
  };
  isFavorite?: boolean;
}

export interface BattleRecord {
  id: string;
  opponentId?: string | null; // Added to link to opponent profiles
  opponentName: string;
  opponentImageUrl?: string;
  opponentMechaClass?: string;
  result: 'Victory' | 'Defeat' | 'Draw';
  date: string;
  mechaId: string;
  mechaName: string;
  details?: string;
}

export interface BattleReplay {
    replayId: string;
    playerMechaId: string;
    playerMechaName: string;
    playerMechaImageUrl?: string | null;
    opponentMechaId: string;
    opponentMechaName: string;
    opponentMechaImageUrl?: string | null;
    result: 'Victory' | 'Defeat' | 'Draw';
    battleTimestamp: FieldValue | string;
    videoUrl?: string | null;
    videoGenerationStatus: 'pending' | 'processing' | 'complete' | 'failed';
    userId: string;
    isArenaMatch?: boolean; // Flag to differentiate Arena matches
    videoGenerationRequested?: boolean; // To track if payment has been made
}

export interface MechaStats {
  speed: number;
  power: number;
  armor: number;
  syncRate: number;
  luck: number;
}

export interface NftAttribute {
  trait_type: string;
  value: string | number;
  display_type?: 'number' | 'date' | 'boost_percentage' | 'boost_number';
}

export const CustomVoiceLinesOutputSchema = z.object({
  narrativeAudioUrl: z.string().url().describe('The public URL of the mecha narrative audio file in Firebase Storage.'),
  narrativeText: z.string().describe("The text that was synthesized for the narrative."),
  updatedStats: z.custom<MechaStats>().describe("The Mecha's new stats after applying the boost."),
});
export type CustomVoiceLinesOutput = z.infer<typeof CustomVoiceLinesOutputSchema>;

export interface Mecha {
  id: string;
  name: string;
  coreClass: string;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary' | 'Mythic' | 'Oni' | "Founder's Legacy";
  description: string;
  backstory?: string;
  designPhilosophy?: string;
  imageUrl: string | null;
  actionVideoUrl?: string | null;
  qrCodeUrl: string;
  stats: MechaStats;
  statBoost?: Partial<MechaStats>;
  minted?: boolean;
  owner?: string | null;
  walletAddress?: string | null;
  tokenId?: string | null;
  tokenURI?: string | null;
  contractAddress?: string | null;
  transactionHash?: string | null;
  isListed?: boolean;
  isPublic?: boolean;
  pilotIds: string[];
  pilots: Pilot[];
  battleHistory?: BattleRecord[];
  createdAt?: Timestamp | FieldValue | string;
  updatedAt?: Timestamp | FieldValue | string;
  userId?: string | null;
  marketValue: number;
  narrativeAudioUrl?: string | null;
  narrativeText?: string | null;
  status?: 'active' | 'suspended' | 'archived';
  forgeMethod?: 'custom' | 'random';
  isFavorite?: boolean;
  ownerInfo?: {
    displayName: string | null;
    photoURL: string | null;
  }
}

export interface MechaMetadata {
  name: string;
  description: string;
  image: string;
  external_url?: string;
  attributes: NftAttribute[];
}

export type SanitizedPilot = Omit<Pilot, 'avatarUrl' | 'pilotNarrativeAudioUrl' | 'commsEffectDescription' | 'assignedMechaId' | 'lastPilotedTimestamp' | 'lastPilotedMechaId' | 'createdAt' | 'updatedAt' | 'userId' | 'ownerInfo' | 'pilotTrait'>;
export type SanitizedMecha = Omit<Mecha, 'imageUrl' | 'qrCodeUrl' | 'pilots' | 'pilotIds' | 'createdAt' | 'updatedAt' | 'userId' | 'tokenId' | 'contractAddress' | 'transactionHash' | 'tokenURI' | 'statBoost' | 'owner' | 'walletAddress' | 'actionVideoUrl' | 'ownerInfo' | 'narrativeAudioUrl' | 'narrativeText'> & {
  pilots?: SanitizedPilot[];
  minted?: boolean;
};

export interface HangarData {
  mechas: SanitizedMecha[];
  pilots: SanitizedPilot[];
  exportTimestamp: string;
}

export interface LeaderboardEntry {
  rank: number;
  playerId: string;
  playerName: string;
  mechaName: string;
  topMecha?: Mecha | null;
  tier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Oni Class';
  points: number;
  playerAvatar?: string | null;
}

export type MarketplaceListingStatus = 'active' | 'sold' | 'cancelled' | 'suspended';


export interface MarketplaceListing {
    listingId: string;
    mechaId: string;
    sellerUid: string;
    sellerWallet: string;
    price: number;
    listedAt: Timestamp | FieldValue | string;
    status: MarketplaceListingStatus;
    mechaName: string;
    mechaImageUrl?: string | null;
    mechaRarity: Mecha['rarity'];
    mechaCoreClass: string;
    minted: boolean;
}

export type P2PTradeStatus = 'pending' | 'completed' | 'rejected' | 'cancelled' | 'suspended';

export type P2PAsset = Pick<Mecha, 'id' | 'name' | 'imageUrl' | 'rarity' | 'coreClass' | 'marketValue'>;


export interface P2PTrade {
  id: string;
  initiatorId: string;
  receiverId: string;
  offeredVsd: number;
  offeredMechas: P2PAsset[];
  requestedVsd: number;
  requestedMechas: P2PAsset[];
  status: P2PTradeStatus;
  createdAt: Timestamp | FieldValue | string;
  note?: string;
  // Add user info for display
  initiatorInfo?: {
    displayName: string | null;
    photoURL: string | null;
  },
  receiverInfo?: {
    displayName: string | null;
    photoURL: string | null;
  }
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  link: string;
  isRead: boolean;
  createdAt: Timestamp | FieldValue | string;
}

export interface AssetPair {
  baseAsset: string; // e.g., 'MECHA'
  quoteAsset: string; // e.g., 'VSD'
  symbol: string; // e.g., 'MECHA/VSD'
  lastPrice?: number;
  priceChangePercent?: number;
  high24h?: number;
  low24h?: number;
  volume24hBase?: number;
  baseAssetIconUrl?: string | null;
  quoteAssetIconUrl?: string | null;
  baseAssetAiHint?: string;
  quoteAssetAiHint?: string;
}

export interface AssetBalance {
    asset: string;
    total: number;
    available: number;
    iconUrl?: string | null;
    aiHint?: string;
}

export interface OrderBookEntry {
  price: number;
  size: number;
  total: number;
}

export interface TradeEntry {
  id: string;
  price: number;
  size: number;
  time: string; // ISO string
  side: 'buy' | 'sell';
}

export interface OpenOrderEntry {
  id: string;
  pair: string;
  type: 'limit' | 'market';
  side: 'buy' | 'sell';
  price: number;
  amount: number;
  filledAmount: number;
  status: 'open' | 'partially_filled';
  createdAt: string; // ISO string
}


export interface ChatMessage {
    id: string;
    role: 'user' | 'model';
    content: string;
    createdAt: Timestamp | Date;
}

export interface GameConfig {
  isBountyEnabled: boolean;
  bountyCost: number;
  bountyWinChance: number;
  bountyVsdWinChance: number;
  promoMessage: string;
  isPromoActive: boolean;
  lastBountyClaim?: string;
}

export interface EconomyStats {
    totalVsdInCirculation: number;
    totalVsdCreated: number;
    totalVsdBurned: number;
}

export interface ThemeSettings {
  backgroundVideoUrl: string;
  chatbotVideoUrl: string | null;
  menuVideoUrl?: string | null;
  pageSpecificVideos: Record<string, string>;
}


// AI Flow Schemas and Types

export const GenerateMechaBotInputSchema = z.object({
  designPrompt: z.string().describe('A detailed description of the desired Mecha Soul Bot design.'),
  botName: z.string().optional().describe('The name of the Mecha Soul Bot.'),
  rarity: z.string().optional().describe('The target rarity for the Mecha design.'),
});
export type GenerateMechaBotInput = z.infer<typeof GenerateMechaBotInputSchema>;

export const GenerateMechaBotOutputSchema = z.object({
  botImage: z.string().url().nullable().describe('A public HTTPS URL to an image of the Mecha Soul Bot. This could be a data URI if not uploaded, or null.'),
  actionVideoUrl: z.string().url().nullable().optional().describe('A public HTTPS URL to a short action video of the Mecha, if generated.'),
  botName: z.string().describe('The name of the Mecha Soul Bot (can be the input name or a generated one).'),
  description: z.string().describe('A detailed description of the Mecha generated by AI, including visual and functional aspects. Aim for visual diversity, potentially including sponsor decals or battle wear.'),
  backstory: z.string().describe('A compelling backstory for the Mecha generated by AI.'),
  designPhilosophy: z.string().describe('The design philosophy behind the Mecha generated by AI. Higher rarity should imply more unique philosophy and premium appearance.'),
});
export type GenerateMechaBotOutput = z.infer<typeof GenerateMechaBotOutputSchema>;


export const PilotGenerationInputSchema = z.object({
  pilotDescription: z.string().optional().describe('A detailed description or persona for the pilot.'),
  pilotNameSuggestion: z.string().optional().describe('A suggested name for the pilot.'),
  speciesPreference: z.enum(['Human', 'Alien Humanoid', 'AI Construct', 'Any']).default('Any').describe('Preferred species for the pilot. "Any" allows AI choice.'),
  sexPreference: z.enum([...PilotSexEnumSchema.options, 'Any']).default('Any').optional().describe('Preferred sex/gender for the pilot. "Any" allows AI choice.'),
});
export type PilotGenerationInput = z.infer<typeof PilotGenerationInputSchema>;

export const PilotGenerationOutputSchema = z.object({
  name: z.string().describe('The full name of the pilot.'),
  species: SpeciesEnumSchema.describe('The species of the pilot (Human, Alien Humanoid, or AI Construct).'),
  sex: PilotSexEnumSchema.describe('The sex/gender of the pilot (Male, Female, Non-binary, or Unspecified).'),
  avatarUrl: z.string().url().nullable().optional().describe('A public HTTPS URL to a portrait image of the Pilot. This could be a data URI if not uploaded, or null.'),
  backstory: z.string().optional().describe('A brief backstory or biographical information for the pilot.'),
  pronouns: z.string().optional().describe('The pronouns the pilot uses (e.g., She/Her, They/Them, It/Its for AI Constructs if fitting).'),
  pilotTrait: z.string().describe('A key trait or specialization of the pilot (e.g., "Calm Strategist", "Reckless Daredevil", "Cybernetic Savant", "Boosts Mecha Power slightly"). This trait should hint at potential stat boosts.'),
  boostType: StatBoostTypeEnumSchema.optional().default('None').describe("The primary Mecha stat this pilot boosts (Power, Armor, Speed, SyncRate, Luck). If 'None' or unspecified, no direct stat boost is implied from this field, rely on trait description only."),
  boostAmount: z.number().int().min(0).max(20).optional().default(0).describe("The amount of the stat boost, if any (e.g., 5, 10, 15). Applies to the boostType. Keep boosts balanced, typically 5-10 for noticeable effects, max 20 for very specialized pilots."),
});
export type PilotGenerationOutput = z.infer<typeof PilotGenerationOutputSchema>;


export const PilotVoiceLinesInputSchema = z.object({
  pilotName: z.string().describe('The name of the pilot.'),
  pilotSpecies: SpeciesEnumSchema.describe('The species of the pilot.'),
  pilotSex: PilotSexEnumSchema.describe("The sex/gender of the pilot, used for voice selection."),
  pilotDescription: z.string().describe('A brief description or backstory of the pilot to inspire the narrative.'),
});
export type PilotVoiceLinesInput = z.infer<typeof PilotVoiceLinesInputSchema>;


export const TextToSpeechInputSchema = z.object({
  text: z.string().describe('The text to synthesize.'),
  voice: z.string().optional().describe('The Google prebuilt voice name to use.'),
});
export type TextToSpeechInput = z.infer<typeof TextToSpeechInputSchema>;

export const TextToSpeechOutputSchema = z.object({
  audioDataUri: z.string().url().describe('The base64 data URI of the generated audio in WAV format.'),
});
export type TextToSpeechOutput = z.infer<typeof TextToSpeechOutputSchema>;


export const GenerateVideoInputSchema = z.object({
  prompt: z.string().describe('A descriptive prompt for the video generation model.'),
});
export type GenerateVideoInput = z.infer<typeof GenerateVideoInputSchema>;

export const GenerateVideoOutputSchema = z.object({
  videoUrl: z.string().url().describe('Public URL of the generated video in Firebase Storage.'),
});
export type GenerateVideoOutput = z.infer<typeof GenerateVideoOutputSchema>;

export const BattleAnimationInputSchema = z.object({
    playerMechaName: z.string(),
    playerMechaImageUrl: z.string().url(),
    opponentMechaName: z.string(),
    opponentMechaImageUrl: z.string().url(),
    battleResult: z.enum(['Victory', 'Defeat', 'Draw']),
});
export type BattleAnimationInput = z.infer<typeof BattleAnimationInputSchema>;

export const BattleAnimationOutputSchema = z.object({
  videoUrl: z.string().url().describe('Public URL of the generated battle animation in Firebase Storage.'),
});
export type BattleAnimationOutput = z.infer<typeof BattleAnimationOutputSchema>;

export const GenerateImageToVideoInputSchema = z.object({
  imageUrl: z.string().url().describe('Public URL of the source image.'),
  prompt: z.string().describe('A descriptive prompt for the video generation model.'),
});
export type GenerateImageToVideoInput = z.infer<typeof GenerateImageToVideoInputSchema>;

export const GenerateImageToVideoOutputSchema = z.object({
  videoUrl: z.string().url().describe('Public URL of the generated video in Firebase Storage.'),
});
export type GenerateImageToVideoOutput = z.infer<typeof GenerateImageToVideoOutputSchema>;

export const GenerateImageInputSchema = z.object({
  prompt: z.string().describe('A descriptive prompt for the image generation model.'),
});
export type GenerateImageInput = z.infer<typeof GenerateImageInputSchema>;

export const GenerateImageOutputSchema = z.object({
  imageUrl: z.string().url().describe('Public URL of the generated image in Firebase Storage.'),
});
export type GenerateImageOutput = z.infer<typeof GenerateImageOutputSchema>;

export const CustomVoiceLinesInputSchema = z.object({
  mechaId: z.string().describe("The document ID of the Mecha in Firestore."),
  mechaDescription: z.string().describe('A detailed description of the Mecha to inspire its narrative.'),
  mechaName: z.string().optional().describe('The name of the Mecha.'),
});
export type CustomVoiceLinesInput = z.infer<typeof CustomVoiceLinesInputSchema>;

export const AskSymbiInputSchema = z.object({
  userId: z.string(),
  message: z.string(),
  history: z.array(z.object({
      role: z.enum(['user', 'model']),
      content: z.string(),
  })).optional(),
});
export type AskSymbiInput = z.infer<typeof AskSymbiInputSchema>;

export const AskSymbiOutputSchema = z.object({
  response: z.string(),
});
export type AskSymbiOutput = z.infer<typeof AskSymbiOutputSchema>;


export interface DailyBountyResult {
    success: boolean;
    error?: string;
    result: {
        type: 'vsd' | 'mecha';
        value: number | Mecha;
    }
}

// Arena Battle Flow Schemas
export const ArenaBattleInputSchema = z.object({
    replayId: z.string().describe("The ID of the Firestore document in the battle_replays collection."),
    playerMechaName: z.string(),
    playerMechaImageUrl: z.string().url(),
    opponentMechaName: z.string(),
    opponentMechaImageUrl: z.string().url(),
    winnerName: z.string(),
});
export type ArenaBattleInput = z.infer<typeof ArenaBattleInputSchema>;

export const ArenaBattleOutputSchema = z.object({
  videoUrl: z.string().url().describe('Public URL of the generated battle animation.'),
});
export type ArenaBattleOutput = z.infer<typeof ArenaBattleOutputSchema>;

export type AssetType = 'Mecha' | 'Pilot';

export const DownloadAssetInputSchema = z.object({
  assetId: z.string(),
  assetType: z.enum(['Mecha', 'Pilot']),
  userId: z.string(),
});
export type DownloadAssetInput = z.infer<typeof DownloadAssetInputSchema>;

export const DownloadAssetOutputSchema = z.object({
  success: z.boolean(),
  error: z.string().optional(),
});
export type DownloadAssetOutput = z.infer<typeof DownloadAssetOutputSchema>;
