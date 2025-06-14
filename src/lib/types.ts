
import { z } from 'zod';

export const SpeciesEnum = z.enum(['Human', 'Alien Humanoid', 'AI Construct']);
export type Species = z.infer<typeof SpeciesEnum>;

export const PilotSexEnum = z.enum(['Male', 'Female', 'Non-binary', 'Unspecified']);
export type PilotSex = z.infer<typeof PilotSexEnum>;

export interface PilotVoiceLinesOutput {
  pilotNarrativeAudioUrl: string; 
  commsEffectDescription: string; 
}

export interface Pilot {
  id: string;
  name: string;
  species: Species;
  sex: PilotSex; 
  avatarUrl?: string | null; // Can be null
  backstory?: string;
  pronouns?: string; 
  pilotTrait: string;
  voiceLines?: PilotVoiceLinesOutput; 
}

export interface CustomVoiceLinesOutput {
  battleCryAudioUrl: string;        
  weaponSoundAudioUrl: string;      
  weaponSoundVocalizationText: string; 
  voiceLineOnHitAudioUrl: string;   
  voiceLineOnMissAudioUrl: string;  
  voiceLineOnDefendAudioUrl: string;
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

export interface Mecha {
  id: string;
  name: string;
  coreClass: string;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary' | 'Mythic' | 'Oni' | "Founder's Legacy";
  description: string;
  backstory?: string;
  designPhilosophy?: string;
  imageUrl: string | null; // Can be null
  qrCodeUrl: string; 
  stats?: {
    speed: number;
    power: number;
    armor: number;
    syncRate: number;
    luck: number;
  };
  marketValue: number;
  voiceLines?: CustomVoiceLinesOutput; 
  minted?: boolean;
  owner?: string;
  pilot?: Pilot; 
  battleHistory?: BattleRecord[];
}

// For QR Export - sanitized versions
export type SanitizedPilot = Omit<Pilot, 'avatarUrl' | 'voiceLines'>;
export type SanitizedMecha = Omit<Mecha, 'imageUrl' | 'qrCodeUrl' | 'voiceLines' | 'pilot'> & {
  pilot?: SanitizedPilot; 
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
  playerAvatar?: string | null; // Can be null
}

// Input for mecha-soul-bot-design.ts flow
export interface GenerateMechaBotInput {
  designPrompt: string;
  botName?: string;
}

// Output from mecha-soul-bot-design.ts flow - AI is ONLINE
export interface GenerateMechaBotOutput {
  botImage: string | null; // Can be null
  botName: string;
  description: string;
  backstory: string;
  designPhilosophy: string;
}

// Input for custom-voice-lines.ts (for Mechas)
export interface CustomVoiceLinesInput {
  mechaDescription: string;
  mechaName?: string;
  battleCrySuggestion?: string;
}


// Input for pilot-generation-flow.ts
export interface PilotGenerationInput {
  pilotDescription?: string;
  pilotNameSuggestion?: string;
  speciesPreference: Species | 'Any';
  sexPreference?: PilotSex | 'Any'; 
}

// Output from pilot-generation-flow.ts - AI is ONLINE
export type PilotGenerationOutput = Omit<Pilot, 'id' | 'voiceLines'> & {
  avatarUrl?: string | null; // Ensure avatarUrl can be null here too
};


// Input for pilot-voice-lines-flow.ts
export interface PilotVoiceLinesInput {
  pilotName: string;
  pilotSpecies: Species;
  pilotSex: PilotSex; 
  pilotDescription: string;
}


// Types for Exchange/Order Page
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
  iconUrl?: string | null; // Can be null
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
  baseAssetIconUrl?: string | null; // Can be null
  quoteAssetIconUrl?: string | null; // Can be null
  baseAssetAiHint?: string; 
  quoteAssetAiHint?: string; 
}

export type { TextToSpeechInput, TextToSpeechOutput } from '@/ai/flows/elevenlabs-helpers';
