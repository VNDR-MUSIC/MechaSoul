
'use server';

import { z } from 'zod';
import type { Timestamp, FieldValue } from 'firebase/firestore';
import type { TextToSpeechInput as GoogleTtsInput, TextToSpeechOutput as GoogleTtsOutput } from '@/ai/flows/google-tts-helpers';


export const SpeciesEnumSchema = z.enum(['Human', 'Alien Humanoid', 'AI Construct']);
export type Species = z.infer<typeof SpeciesEnumSchema>;

export const PilotSexEnumSchema = z.enum(['Male', 'Female', 'Non-binary', 'Unspecified']);
export type PilotSex = z.infer<typeof PilotSexEnumSchema>;

export const StatBoostTypeEnumSchema = z.enum(['Power', 'Armor', 'Speed', 'SyncRate', 'Luck', 'None']);
export type StatBoostType = z.infer<typeof StatBoostTypeEnumSchema>;

const RevenueEventTypeSchema = z.enum(['custom_forge', 'random_forge', 'custom_pilot', 'random_pilot', 'nft_mint', 'pick_a_fight']);
export type RevenueEventType = z.infer<typeof RevenueEventTypeSchema>;


export interface UserProfileData {
  uid: string;
  displayName?: string | null;
  email?: string | null;
  walletAddress?: string | null;
  vsdLiteBalance: number;
  createdAt: Timestamp | FieldValue | string;
  updatedAt: Timestamp | FieldValue | string;
  photoURL: string | null;
}

export interface RevenueEvent {
    id: string;
    userId: string;
    eventType: RevenueEventType;
    amount: number;
    details: string;
    createdAt: Timestamp | FieldValue | string;
}

export interface PilotVoiceLinesOutput {
  pilotNarrativeAudioUrl: string;
  commsEffectDescription: string;
}

export interface Pilot {
  id: string;
  name: string;
  species: Species;
  sex: PilotSex;
  avatarUrl?: string | null;
  backstory?: string;
  pronouns?: string;
  pilotTrait: string;
  voiceLines?: PilotVoiceLinesOutput;
  assignedMechaId?: string | null;
  lastPilotedTimestamp?: string | null;
  lastPilotedMechaId?: string | null;
  boostType?: StatBoostType;
  boostAmount?: number;
  createdAt?: Timestamp | FieldValue | string;
  updatedAt?: Timestamp | FieldValue | string;
  userId?: string | null;
}

export interface CustomVoiceLinesOutput {
  weaponSoundAudioUrl: string;
  weaponSoundVocalizationText: string;
}

export interface BattleRecord {
  id: string;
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
    battleTimestamp: FieldValue;
    videoUrl?: string | null;
    videoGenerationStatus: 'pending' | 'processing' | 'complete' | 'failed';
    userId: string;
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

export interface Mecha {
  id: string;
  name: string;
  coreClass: string;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary' | 'Mythic' | 'Oni' | "Founder's Legacy";
  description: string;
  backstory?: string;
  designPhilosophy?: string;
  imageUrl: string | null;
  actionVideoUrl?: string | null; // New field for action video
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
  pilotId?: string | null;
  pilot?: Pilot | null;
  battleHistory?: BattleRecord[];
  createdAt?: Timestamp | FieldValue | string;
  updatedAt?: Timestamp | FieldValue | string;
  userId?: string | null;
  marketValue: number;
  voiceLines?: CustomVoiceLinesOutput;
}

export interface MechaMetadata {
  name: string;
  description: string;
  image: string;
  external_url?: string;
  attributes: NftAttribute[];
}

export type SanitizedPilot = Omit<Pilot, 'avatarUrl' | 'voiceLines' | 'assignedMechaId' | 'lastPilotedTimestamp' | 'lastPilotedMechaId' | 'createdAt' | 'updatedAt' | 'userId'>;
export type SanitizedMecha = Omit<Mecha, 'imageUrl' | 'qrCodeUrl' | 'voiceLines' | 'pilot' | 'pilotId' | 'createdAt' | 'updatedAt' | 'userId' | 'tokenId' | 'contractAddress' | 'transactionHash' | 'tokenURI' | 'statBoost' | 'owner' | 'walletAddress'> & {
  pilot?: SanitizedPilot;
  minted?: boolean;
};

export interface HangarData {
  mechas: SanitizedMecha[];
  pilots: SanitizedPilot[];
  exportTimestamp: string;
}

export interface LeaderboardEntry {
  rank: number;
  playerName: string;
  mechaName: string;
  tier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Oni Class';
  points: number;
  playerAvatar?: string | null;
}

export interface GenerateMechaBotInput {
  designPrompt: string;
  botName?: string;
}

export interface GenerateMechaBotOutput {
  botImage: string | null;
  botName: string;
  description: string;
  backstory: string;
  designPhilosophy: string;
}

export interface CustomVoiceLinesInput {
  mechaDescription: string;
  mechaName?: string;
}

export interface PilotGenerationInput {
  pilotDescription?: string;
  pilotNameSuggestion?: string;
  speciesPreference: Species | 'Any';
  sexPreference?: PilotSex | 'Any';
}

export type PilotGenerationOutput = Omit<Pilot, 'id' | 'voiceLines' | 'assignedMechaId' | 'lastPilotedTimestamp' | 'lastPilotedMechaId' | 'createdAt' | 'updatedAt' | 'userId'> & {
  avatarUrl?: string | null;
  boostType?: StatBoostType;
  boostAmount?: number;
};

export interface PilotVoiceLinesInput {
  pilotName: string;
  pilotSpecies: Species;
  pilotSex: PilotSex;
  pilotDescription: string;
}

export interface OrderBookEntry {
  price: number;
  size: number;
  total?: number;
  type: 'bid' | 'ask';
}

export interface TradeEntry {
  id: string;
  price: number;
  size: number;
  time: string;
  side: 'buy' | 'sell';
}

export interface OpenOrderEntry {
  id: string;
  pair: string;
  side: 'buy' | 'sell';
  type: 'limit' | 'market';
  price: number;
  amount: number;
  filledAmount: number;
  status: 'open' | 'partially_filled' | 'filled' | 'cancelled';
  createdAt: string;
}

export interface AssetBalance {
  asset: string;
  total: number;
  available: number;
  iconUrl?: string | null;
  aiHint?: string;
}

export interface AssetPair {
  baseAsset: string;
  quoteAsset: string;
  symbol: string;
  lastPrice?: number;
  priceChangePercent?: number;
  high24h?: number;
  low24h?: number;
  volume24hBase?: number;
  volume24hQuote?: number;
  baseAssetIconUrl?: string | null;
  quoteAssetIconUrl?: string | null;
  baseAssetAiHint?: string;
  quoteAssetAiHint?: string;
}

export interface ContractConfig {
  mechaNftContractAddress?: string;
  vsdTokenContractAddress?: string;
  marketplaceContractAddress?: string;
}

export interface MarketplaceListing {
  listingId: string;
  mechaId: string;
  sellerUid: string;
  sellerWallet: string;
  price: number;
  listedAt: Timestamp | FieldValue;
  status: 'active' | 'sold' | 'cancelled';
  mechaName: string;
  mechaImageUrl?: string | null;
  mechaRarity: Mecha['rarity'];
  mechaCoreClass: string;
}

export type TextToSpeechInput = GoogleTtsInput;
export type TextToSpeechOutput = GoogleTtsOutput;

export interface GameConfig {
    isBountyEnabled: boolean;
    bountyCost: number;
    bountyWinChance: number; // e.g., 0.1 for 10%
    bountyVsdWinChance: number; // e.g., 0.7 for 70% of non-mecha wins are VSD
    isPromoActive: boolean;
    promoMessage: string;
}

export interface ThemeSettings {
  backgroundVideoUrl: string;
  chatbotVideoUrl: string;
}

export interface GenerateVideoInput {
  prompt: string;
}
export interface GenerateVideoOutput {
  videoUrl: string;
}

export interface GenerateImageInput {
  prompt: string;
}
export interface GenerateImageOutput {
  imageUrl: string;
}
