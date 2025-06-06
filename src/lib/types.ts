export interface Mecha {
  id: string;
  name: string;
  coreClass: string;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary' | 'Mythic' | 'Oni';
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
  voiceLines?: {
    battleCry: string;
    weaponSound: string;
    onHit: string;
    onMiss: string;
    onDefend: string;
  };
  minted?: boolean;
  owner?: string; // Wallet address
}

export interface LeaderboardEntry {
  rank: number;
  playerName: string;
  mechaName: string;
  tier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Oni Class';
  points: number;
  playerAvatar?: string; // URL to avatar image
}

// Output from mecha-soul-bot-design.ts
export interface GenerateMechaBotOutput {
  botImage: string; // data URI
  botDescription: string;
}

// Output from custom-voice-lines.ts
export interface CustomVoiceLinesOutput {
  battleCry: string;
  weaponSound: string;
  voiceLineOnHit: string;
  voiceLineOnMiss: string;
  voiceLineOnDefend: string;
}
