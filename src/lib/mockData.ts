
import type { Mecha, LeaderboardEntry, Pilot } from './types';

export const mockPilots: Pilot[] = [
  {
    id: 'pilot-001',
    name: 'Kaelen "Wraith" Vorr',
    species: 'Human',
    avatarUrl: 'https://placehold.co/100x100.png',
    backstory: 'A former corporate enforcer from Neo-Kyoto, Kaelen is a master of stealth and precision strikes. Haunted by a past betrayal, they seek redemption in the HyperForge arenas.',
    pronouns: 'They/Them',
    pilotTrait: 'Ghost Protocol: Enhances Mecha stealth capabilities and critical hit damage when attacking from concealed positions.',
  },
  {
    id: 'pilot-002',
    name: 'Commander Eva Rostova',
    species: 'Human',
    avatarUrl: 'https://placehold.co/100x100.png',
    backstory: 'A decorated veteran of the Outer Rim conflicts, Eva is a brilliant tactician and an inspiring leader. She pilots heavily armored Mechas, preferring direct engagement.',
    pronouns: 'She/Her',
    pilotTrait: 'Iron Resolve: Increases armor and damage resistance of any piloted Mecha, especially under heavy fire.',
  },
  {
    id: 'pilot-003',
    name: 'Xylar Nes',
    species: 'Alien Humanoid',
    avatarUrl: 'https://placehold.co/100x100.png',
    backstory: 'Hailing from the crystalline world of Xylos, Xylar possesses a unique connection to energy fields, allowing for enhanced Mecha synchronization. Their species is known for their calm demeanor and sharp intellect.',
    pronouns: 'He/Him',
    pilotTrait: 'Energy Attunement: Boosts Mecha energy weapon efficiency and slightly increases SyncRate for faster ability cooldowns.',
  },
   {
    id: 'pilot-004',
    name: 'Unit 734 (Callsign: "Oracle")',
    species: 'AI Construct',
    avatarUrl: 'https://placehold.co/100x100.png',
    backstory: 'A sentient AI that gained self-awareness during the Data Wars. Oracle pilots experimental Mechas, capable of processing combat data at incredible speeds and predicting enemy movements.',
    pronouns: 'It/Its',
    pilotTrait: 'Predictive Algorithm: Grants a higher chance to evade attacks and enhances the accuracy of complex weapon systems.',
  }
];

export const initialMockMechas: Mecha[] = [
  {
    id: 'legacy-brentwood',
    name: 'The Brentwood Apex',
    coreClass: 'Apex Commander',
    rarity: "Founder's Legacy",
    description: 'A Mecha of unparalleled strategic insight and commanding presence, The Brentwood Apex is forged from cosmic alloys. Its systems hum with ancient knowledge, capable of outthinking any adversary and leading its allies to certain victory. Its armor shimmers with ethereal light, a beacon of hope and power.',
    backstory: 'Commissioned as a tribute to strategic mastery, the Apex was the first of its kind, built to embody visionary leadership and unwavering resolve on the battlefield of life.',
    designPhilosophy: 'To combine ultimate tactical processing with an inspiring presence, a leader amongst machines.',
    imageUrl: 'https://placehold.co/400x600.png',
    qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::legacy-brentwood',
    stats: { power: 150, armor: 140, speed: 120, syncRate: 145, luck: 130 },
    minted: true,
    owner: "Preston Johnson's Legacy",
    pilot: {
      id: 'legacy-pilot-brentwood',
      name: 'Brentwood "The Strategist" Johnson',
      species: 'Human',
      avatarUrl: 'https://placehold.co/100x100.png',
      backstory: 'Possessing a mind that sees battles unfold like intricate symphonies, Brentwood is a master planner. His insights turn tides and forge victories from the slimmest of odds.',
      pronouns: 'He/Him',
      pilotTrait: 'Apex Command: All allied Mechas within operational vicinity receive a bonus to SyncRate and tactical awareness.',
    }
  },
  {
    id: 'legacy-trenton',
    name: 'The Trenton Vanguard',
    coreClass: 'Chrono Striker',
    rarity: "Founder's Legacy",
    description: 'The Trenton Vanguard moves like a phantom, manipulating temporal fields to outmaneuver foes. Its sleek, obsidian frame is adorned with circuits that pulse with captured chronitons, allowing it to deliver devastating strikes from impossible angles. A master of hit-and-run tactics and unparalleled innovation.',
    backstory: 'Forged in a secret temporal laboratory, the Vanguard represents the pinnacle of innovative combat design, a testament to relentless pursuit of technological advancement.',
    designPhilosophy: 'To embody speed and precision, striking from unexpected vectors and always staying one step ahead through innovation.',
    imageUrl: 'https://placehold.co/400x600.png',
    qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::legacy-trenton',
    stats: { power: 140, armor: 120, speed: 150, syncRate: 140, luck: 135 },
    minted: true,
    owner: "Preston Johnson's Legacy",
    pilot: {
      id: 'legacy-pilot-trenton',
      name: 'Trenton "The Innovator" Johnson',
      species: 'Human',
      avatarUrl: 'https://placehold.co/100x100.png',
      backstory: 'An inventive genius, Trenton constantly pushes the boundaries of Mecha technology. His unorthodox modifications and creative combat solutions often catch opponents off-guard.',
      pronouns: 'He/Him',
      pilotTrait: 'Adaptive Engineering: The piloted Mecha can temporarily overcharge one random stat significantly during combat.',
    }
  },
  {
    id: 'legacy-maxwell',
    name: 'The Maxwell Lumina',
    coreClass: 'Celestial Guardian',
    rarity: "Founder's Legacy",
    description: 'Radiating an aura of unyielding resolve, The Maxwell Lumina stands as a bastion against the encroaching darkness. Its crystalline armor refracts light into dazzling displays of power, inspiring allies and demoralizing enemies. It wields a shield that can absorb any blow and a spear that pierces the veil of reality. A true leader on the battlefield.',
    backstory: 'Born from a desire to protect and lead, the Lumina was crafted to be a symbol of courage and unwavering spirit, its light a guide in the darkest of times.',
    designPhilosophy: 'To be an unbreakable shield and an inspiring beacon, representing steadfast leadership and indomitable will.',
    imageUrl: 'https://placehold.co/400x600.png',
    qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::legacy-maxwell',
    stats: { power: 130, armor: 150, speed: 125, syncRate: 135, luck: 140 },
    minted: true,
    owner: "Preston Johnson's Legacy",
    pilot: {
      id: 'legacy-pilot-maxwell',
      name: 'Maxwell "The Beacon" Johnson',
      species: 'Human',
      avatarUrl: 'https://placehold.co/100x100.png',
      backstory: 'A natural leader whose courage and charisma inspire unwavering loyalty. Maxwell and his Mecha serve as a symbol of hope, always at the forefront of the most challenging engagements.',
      pronouns: 'He/Him',
      pilotTrait: 'Guardian Aura: Provides a defensive buff to nearby allied Mechas and increases their resistance to status effects.',
    }
  }
];


export const mockLeaderboardData: LeaderboardEntry[] = [
  { rank: 1, playerName: 'HyperionX', mechaName: 'Nova Prime', tier: 'Oni Class', points: 10500, playerAvatar: 'https://placehold.co/40x40.png' },
  { rank: 2, playerName: 'ShadowFang', mechaName: 'Nightshade', tier: 'Oni Class', points: 9800, playerAvatar: 'https://placehold.co/40x40.png' },
  { rank: 3, playerName: 'Ironclad', mechaName: 'Goliath MKII', tier: 'Platinum', points: 9250, playerAvatar: 'https://placehold.co/40x40.png' },
  { rank: 4, playerName: 'VoltStriker', mechaName: 'Thunderbolt', tier: 'Platinum', points: 8700, playerAvatar: 'https://placehold.co/40x40.png' },
  { rank: 5, playerName: 'Aetheria', mechaName: 'Celestia', tier: 'Gold', points: 7500, playerAvatar: 'https://placehold.co/40x40.png' },
  { rank: 6, playerName: 'RoninBlade', mechaName: 'Kensei', tier: 'Gold', points: 7100 },
  { rank: 7, playerName: 'CryoFreeze', mechaName: 'Subzero', tier: 'Silver', points: 6300 },
  { rank: 8, playerName: 'PyroStorm', mechaName: 'Inferno', tier: 'Silver', points: 5800, playerAvatar: 'https://placehold.co/40x40.png' },
  { rank: 9, playerName: 'TankBuster', mechaName: 'Wrecker', tier: 'Bronze', points: 4500 },
  { rank: 10, playerName: 'NewbieBot', mechaName: 'Rusty', tier: 'Bronze', points: 3200 },
];
