
import { z } from 'zod';
import type { Timestamp, FieldValue } from 'firebase/firestore';

export const SpeciesEnum = z.enum(['Human', 'Alien Humanoid', 'AI Construct']);
export type Species = z.infer<typeof SpeciesEnum>;

export const PilotSexEnum = z.enum(['Male', 'Female', 'Non-binary', 'Unspecified']);
export type PilotSex = z.infer<typeof PilotSexEnum>;

export const StatBoostTypeEnum = z.enum(['Power', 'Armor', 'Speed', 'SyncRate', 'Luck', 'None']);
export type StatBoostType = z.infer<typeof StatBoostTypeEnum>;

export interface UserProfileData {
  uid: string;
  displayName?: string | null;
  email?: string | null;
  vsdLiteBalance: number;
  createdAt: Timestamp | FieldValue;
  updatedAt: Timestamp | FieldValue;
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
  createdAt?: Timestamp | FieldValue;
  updatedAt?: Timestamp | FieldValue;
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
  mechaName: string;
  mechaId: string;
  details?: string;
}

export interface MechaStats {
  speed: number;
  power: number;
  armor: number;
  syncRate: number;
  luck: number;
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
  qrCodeUrl: string;
  stats: MechaStats;
  marketValue: number;
  voiceLines?: CustomVoiceLinesOutput;
  minted?: boolean;
  owner?: string; // Could be user UID or wallet address in a real scenario
  pilotId?: string | null;
  pilot?: Pilot | null;
  battleHistory?: BattleRecord[];
  createdAt?: Timestamp | FieldValue;
  updatedAt?: Timestamp | FieldValue;
  userId?: string | null;
  // Simulated on-chain data
  tokenId?: string | null;
  contractAddress?: string | null;
  transactionHash?: string | null;
}

export type SanitizedPilot = Omit<Pilot, 'avatarUrl' | 'voiceLines' | 'assignedMechaId' | 'lastPilotedTimestamp' | 'lastPilotedMechaId' | 'createdAt' | 'updatedAt' | 'userId'>;
export type SanitizedMecha = Omit<Mecha, 'imageUrl' | 'qrCodeUrl' | 'voiceLines' | 'pilot' | 'pilotId' | 'createdAt' | 'updatedAt' | 'userId' | 'tokenId' | 'contractAddress' | 'transactionHash'> & {
  pilot?: SanitizedPilot;
  minted?: boolean; // Keep minted status for export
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
  size: number; // For asks, this will represent "1" unit
  total?: number; // For asks, this will be cumulative count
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

export type { TextToSpeechInput, TextToSpeechOutput } from '@/ai/flows/elevenlabs-helpers';
