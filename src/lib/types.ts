

import { z } from 'zod';
import type { Timestamp, FieldValue } from 'firebase/firestore';
import type { TextToSpeechInput as GoogleTtsInput, TextToSpeechOutput as GoogleTtsOutput } from '@/ai/flows/google-tts-helpers';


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
  walletAddress?: string | null; // For linked Polygon wallet
  vsdLiteBalance: number; // Off-chain balance for in-game actions
  // Potentially: vsdOnChainBalance: string; // For real ERC-20 VSD, represented as string for BigNumber precision
  createdAt: Timestamp | FieldValue;
  updatedAt: Timestamp | FieldValue;
  photoURL?: string | null;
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
  imageUrl: string | null; // Firebase Storage URL or initial placeholder
  qrCodeUrl: string;
  stats: MechaStats; // Base stats
  statBoost?: Partial<MechaStats>; // The boost amount applied on minting (e.g., { power: 7, armor: 7 })

  // Blockchain specific fields (populated after minting)
  minted?: boolean;
  owner?: string | null; // Wallet address of NFT owner (legacy for mock data)
  walletAddress?: string | null; // Polygon wallet address of the NFT owner
  tokenId?: string | null; // The NFT's unique ID on the blockchain (can be same as `id`)
  tokenURI?: string | null; // IPFS URI for the metadata JSON
  contractAddress?: string | null; // Address of the MechaNFT smart contract
  transactionHash?: string | null; // Hash of the minting transaction
  isListed?: boolean; // New field to indicate if the Mecha is on the marketplace

  pilotId?: string | null;
  pilot?: Pilot | null;
  battleHistory?: BattleRecord[];
  createdAt?: Timestamp | FieldValue;
  updatedAt?: Timestamp | FieldValue;
  userId?: string | null; // Firebase UID of the creator/initial game owner
  marketValue: number; // Off-chain VSD Lite market value
  voiceLines?: CustomVoiceLinesOutput;
}

export interface MechaMetadata {
  name: string;
  description: string;
  image: string; // e.g., ipfs://<CID_of_image>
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

// For contract configuration storage (frontend conceptual type)
export interface ContractConfig {
  mechaNftContractAddress?: string;
  vsdTokenContractAddress?: string;
  marketplaceContractAddress?: string;
  // lastCheckedBlock?: number; // For event listeners, backend concern
}

// For marketplace listings (frontend conceptual type)
export interface MarketplaceListing {
  listingId: string; // Document ID
  mechaId: string;
  sellerUid: string;
  sellerWallet: string;
  price: number; // In VSD Lite
  listedAt: Timestamp | FieldValue;
  status: 'active' | 'sold' | 'cancelled';
  // Denormalized data for quick display
  mechaName: string;
  mechaImageUrl?: string | null;
  mechaRarity: Mecha['rarity'];
  mechaCoreClass: string;
}

export type TextToSpeechInput = GoogleTtsInput;
export type TextToSpeechOutput = GoogleTtsOutput;
