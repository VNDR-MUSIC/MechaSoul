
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
  walletAddress?: string | null; // Added for wallet linking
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

// Reflecting NFT attributes more directly
export interface NftAttribute {
  trait_type: string;
  value: string | number;
  display_type?: 'number' | 'date' | 'boost_percentage' | 'boost_number';
}

export interface Mecha {
  id: string; // Will also serve as tokenId for simplicity in simulation
  name: string;
  coreClass: string;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary' | 'Mythic' | 'Oni' | "Founder's Legacy";
  description: string;
  backstory?: string;
  designPhilosophy?: string;
  imageUrl: string | null; // This would be the IPFS URL (e.g., ipfs://<CID>)
  qrCodeUrl: string; // Remains for in-game sharing
  stats: MechaStats;
  statBoost?: MechaStats; // To store the off-chain calculated stat boost for minted Mechas
  marketValue: number; // VSD Lite market value, separate from on-chain trading
  voiceLines?: CustomVoiceLinesOutput;

  // Blockchain specific fields
  minted?: boolean;
  ownerUid?: string | null; // Firebase UID of the owner
  walletAddress?: string | null; // Polygon address of the owner
  tokenId?: string | null; // Should be unique, derived from `id` or assigned by contract
  tokenURI?: string | null; // IPFS URI for the metadata JSON
  contractAddress?: string | null; // Address of the deployed MechaNFT contract
  transactionHash?: string | null; // Hash of the minting transaction

  pilotId?: string | null;
  pilot?: Pilot | null;
  battleHistory?: BattleRecord[];
  createdAt?: Timestamp | FieldValue;
  updatedAt?: Timestamp | FieldValue;
  userId?: string | null; // Firebase UID of the creator/initial owner
}

// For NFT metadata generation
export interface MechaMetadata {
  name: string;
  description: string;
  image: string; // e.g., ipfs://<CID_of_image>
  external_url?: string; // Link to Mecha profile page on your app
  attributes: NftAttribute[];
}


export type SanitizedPilot = Omit<Pilot, 'avatarUrl' | 'voiceLines' | 'assignedMechaId' | 'lastPilotedTimestamp' | 'lastPilotedMechaId' | 'createdAt' | 'updatedAt' | 'userId'>;
export type SanitizedMecha = Omit<Mecha, 'imageUrl' | 'qrCodeUrl' | 'voiceLines' | 'pilot' | 'pilotId' | 'createdAt' | 'updatedAt' | 'userId' | 'tokenId' | 'contractAddress' | 'transactionHash' | 'tokenURI' | 'statBoost' | 'ownerUid' | 'walletAddress'> & {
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
  botImage: string | null; // This is the Firebase Storage URL initially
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

// For contract configuration storage
export interface ContractConfig {
  mechaNftAddress?: string;
  vsdTokenAddress?: string;
  marketplaceAddress?: string;
  lastCheckedBlock?: number; // For event listeners
}

// For marketplace listings
export interface MarketplaceListing {
  listingId: string; // e.g., mechaNftAddress-tokenId
  nftContractAddress: string;
  tokenId: string;
  sellerWalletAddress: string;
  priceInVSD: number; // Assuming VSD is used
  mechaData?: Mecha; // Denormalized Mecha data for quick display
  listedAt: Timestamp | FieldValue;
  status: 'active' | 'sold' | 'cancelled';
}


export type { TextToSpeechInput, TextToSpeechOutput } from '@/ai/flows/elevenlabs-helpers';


    