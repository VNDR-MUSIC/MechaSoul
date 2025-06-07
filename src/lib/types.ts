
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
  species: 'Human' | 'Alien Humanoid' | 'AI Construct';
  avatarUrl?: string; 
  backstory?: string;
  pronouns?: string; 
  pilotTrait: string; 
  voiceLines?: PilotVoiceLinesOutput;
}

export interface CustomVoiceLinesOutput {
  battleCryAudioUrl: string;        // Data URI for audio
  weaponSoundDescription: string; // Textual description for SFX
  voiceLineOnHitAudioUrl: string;   // Data URI for audio
  voiceLineOnMissAudioUrl: string;  // Data URI for audio
  voiceLineOnDefendAudioUrl: string;// Data URI for audio
}

export interface Mecha {
  id: string;
  name: string;
  coreClass: string;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary' | 'Mythic' | 'Oni' | "Founder's Legacy";
  description: string;
  imageUrl: string; 
  qrCodeUrl: string; 
  stats?: {
    speed: number;
    power: number;
    armor: number;
    syncRate: number;
    luck: number;
  };
  voiceLines?: CustomVoiceLinesOutput;
  minted?: boolean;
  owner?: string; 
  pilot?: Pilot; 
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

// Output from mecha-soul-bot-design.ts
export interface GenerateMechaBotOutput {
  botImage: string; // data URI
  botDescription: string;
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
  speciesPreference?: 'Human' | 'Alien Humanoid' | 'AI Construct' | 'Any';
}

// Output from pilot-generation-flow.ts
export type PilotGenerationOutput = Omit<Pilot, 'id' | 'voiceLines'>;


// Input for pilot-voice-lines-flow.ts
export interface PilotVoiceLinesInput {
  pilotName: string;
  pilotSpecies: 'Human' | 'Alien Humanoid' | 'AI Construct';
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
}

// Helper type for ElevenLabs TTS
export interface TextToSpeechOutput {
    audioDataUri: string; // Will store base64 audio data URI
}
