
import { z } from 'zod';

export const SpeciesEnum = z.enum(['Human', 'Alien Humanoid', 'AI Construct']);
export type Species = z.infer<typeof SpeciesEnum>;

export interface PilotVoiceLinesOutput {
  signaturePhraseAudioUrl: string; // Data URI for audio
  selectionQuoteAudioUrl: string;   // Data URI for audio
  damageQuoteAudioUrl: string;      // Data URI for audio
  victoryQuoteAudioUrl: string;     // Data URI for audio
  commsEffectDescription: string; // Textual description for SFX
}

export interface Pilot {
  id: string;
  name: string;
  species: Species;
  avatarUrl?: string; // Will be omitted in QR export
  backstory?: string;
  pronouns?: string;
  pilotTrait: string;
  voiceLines?: PilotVoiceLinesOutput; // Will be omitted in QR export
}

export interface CustomVoiceLinesOutput {
  battleCryAudioUrl: string;        // Data URI for audio
  weaponSoundDescription: string; // Textual description for SFX
  voiceLineOnHitAudioUrl: string;   // Data URI for audio
  voiceLineOnMissAudioUrl: string;  // Data URI for audio
  voiceLineOnDefendAudioUrl: string;// Data URI for audio
}

export interface BattleRecord {
  id: string;
  opponentName: string;
  opponentImageUrl?: string;
  opponentMechaClass?: string;
  result: 'Victory' | 'Defeat' | 'Draw';
  date: string; // ISO string
  mechaName: string; // Name of the Mecha this record belongs to
  mechaId: string;   // ID of the Mecha this record belongs to
  details?: string; // e.g., "Scanned Opponent Challenge" or "HyperForge Sentinel"
}

export interface Mecha {
  id: string;
  name: string;
  coreClass: string;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary' | 'Mythic' | 'Oni' | "Founder's Legacy";
  description: string;
  backstory?: string;
  designPhilosophy?: string;
  imageUrl: string; // Will be omitted in QR export
  qrCodeUrl: string; // Will be omitted in QR export
  stats?: {
    speed: number;
    power: number;
    armor: number;
    syncRate: number;
    luck: number;
  };
  marketValue: number;
  voiceLines?: CustomVoiceLinesOutput; // Will be omitted in QR export
  minted?: boolean;
  owner?: string;
  pilot?: Pilot; // Pilot data within Mecha will also be sanitized for QR
  battleHistory?: BattleRecord[];
}

// For QR Export - sanitized versions
export type SanitizedPilot = Omit<Pilot, 'avatarUrl' | 'voiceLines'>;
export type SanitizedMecha = Omit<Mecha, 'imageUrl' | 'qrCodeUrl' | 'voiceLines' | 'pilot'> & {
  pilot?: SanitizedPilot; // Ensure pilot within Mecha is also sanitized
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
  playerAvatar?: string;
}

// Input for mecha-soul-bot-design.ts
export type { GenerateMechaBotInput } from '@/ai/flows/mecha-soul-bot-design';

// Output from mecha-soul-bot-design.ts flow
export interface GenerateMechaBotOutput {
  botImage: string; // data URI
  botName: string;
  description: string;
  backstory: string;
  designPhilosophy: string;
}

// Input for custom-voice-lines.ts (for Mechas)
export interface CustomVoiceLinesInput {
  mechaDescription: string;
  battleCrySuggestion?: string;
}


// Input for pilot-generation-flow.ts
export interface PilotGenerationInput {
  pilotDescription?: string;
  pilotNameSuggestion?: string;
  speciesPreference?: Species | 'Any';
}

// Output from pilot-generation-flow.ts
export type PilotGenerationOutput = Omit<Pilot, 'id' | 'voiceLines'>;


// Input for pilot-voice-lines-flow.ts
export interface PilotVoiceLinesInput {
  pilotName: string;
  pilotSpecies: Species;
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
  iconUrl?: string;
  aiHint?: string; // Added for dynamic images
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
  baseAssetIconUrl?: string;
  quoteAssetIconUrl?: string;
  baseAssetAiHint?: string; // Added for dynamic images
  quoteAssetAiHint?: string; // Added for dynamic images
}

// Helper type for ElevenLabs TTS
export interface TextToSpeechOutput {
    audioDataUri: string; // Will store base64 audio data URI
}
