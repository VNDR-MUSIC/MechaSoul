
export interface Pilot {
  id: string;
  name: string;
  species: 'Human' | 'Alien Humanoid' | 'AI Construct';
  avatarUrl?: string; // URL or base64 data URI
  backstory?: string;
  pronouns?: string; // e.g., "She/Her", "They/Them"
  voiceLines?: PilotVoiceLinesOutput; // Added
}

export interface Mecha {
  id: string;
  name: string;
  coreClass: string;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary' | 'Mythic' | 'Oni' | "Founder's Legacy";
  description: string;
  imageUrl: string; // URL or base64 data URI
  qrCodeUrl: string; // URL or base64 data URI for QR code
  stats?: {
    speed: number;
    power: number;
    armor: number;
    syncRate: number;
    luck: number;
  };
  voiceLines?: CustomVoiceLinesOutput; // This was MechaVoiceLinesOutput, assuming CustomVoiceLinesOutput is the correct one
  minted?: boolean;
  owner?: string; // Wallet address
  pilot?: Pilot; // Optional pilot information
}

export interface LeaderboardEntry {
  rank: number;
  playerName: string;
  mechaName: string;
  tier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Oni Class';
  points: number;
  playerAvatar?: string; // URL to avatar image
}

// Input for mecha-soul-bot-design.ts
export type { GenerateMechaBotInput } from '@/ai/flows/mecha-soul-bot-design';

// Output from mecha-soul-bot-design.ts
export interface GenerateMechaBotOutput {
  botImage: string; // data URI
  botDescription: string;
}

// Input for custom-voice-lines.ts (for Mechas)
export type { CustomVoiceLinesInput } from '@/ai/flows/custom-voice-lines';

// Output from custom-voice-lines.ts (for Mechas)
export interface CustomVoiceLinesOutput {
  battleCry: string;
  weaponSound: string;
  voiceLineOnHit: string;
  voiceLineOnMiss: string;
  voiceLineOnDefend: string;
}

// Input for pilot-generation-flow.ts
export interface PilotGenerationInput {
  pilotDescription?: string;
  pilotNameSuggestion?: string;
  speciesPreference?: 'Human' | 'Alien Humanoid' | 'AI Construct' | 'Any';
}

// Output from pilot-generation-flow.ts (matches the Pilot type, minus ID which is client-generated)
export type PilotGenerationOutput = Omit<Pilot, 'id' | 'voiceLines'>;


// Input for pilot-voice-lines-flow.ts
export interface PilotVoiceLinesInput {
  pilotName: string;
  pilotSpecies: 'Human' | 'Alien Humanoid' | 'AI Construct';
  pilotDescription: string; // A brief description or backstory to inform voice style
}

// Output from pilot-voice-lines-flow.ts
export interface PilotVoiceLinesOutput {
  signaturePhrase: string;
  selectionQuote: string;
  damageQuote: string;
  victoryQuote: string;
  commsEffectDescription: string;
}


// Types for Exchange/Order Page
export interface OrderBookEntry {
  price: number;
  size: number;
  total?: number; // Cumulative size
  type: 'bid' | 'ask';
}

export interface TradeEntry {
  id: string;
  price: number;
  size: number;
  time: string; // ISO string or formatted
  side: 'buy' | 'sell';
}

export interface OpenOrderEntry {
  id: string;
  pair: string; // e.g., "MECHA/VSD"
  side: 'buy' | 'sell';
  type: 'limit' | 'market';
  price: number;
  amount: number;
  filledAmount: number;
  status: 'open' | 'partially_filled' | 'filled' | 'cancelled';
  createdAt: string;
}

export interface AssetBalance {
  asset: string; // e.g., "VSD", "MECHA"
  total: number;
  available: number;
  iconUrl?: string; // Optional URL for asset icon
}

export interface AssetPair {
  baseAsset: string; // e.g., "MECHA"
  quoteAsset: string; // e.g., "VSD"
  symbol: string; // e.g., "MECHA/VSD"
  lastPrice?: number;
  priceChangePercent?: number; // 24h change (e.g., 2.5 for +2.5%, -1.0 for -1.0%)
  high24h?: number;
  low24h?: number;
  volume24hBase?: number; // Volume in base asset
  volume24hQuote?: number; // Volume in quote asset
}
