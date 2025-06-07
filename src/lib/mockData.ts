
import type { Mecha, LeaderboardEntry, Pilot, BattleRecord } from './types';
import { formatISO } from 'date-fns';

const generateMockBattleRecords = (mechaId: string, mechaName: string): BattleRecord[] => {
  const opponents = [
    { name: 'ShadowFang', class: 'Infiltrator', image: 'https://placehold.co/80x100/3730A3/E0E7FF?text=SF' },
    { name: 'Goliath MKII', class: 'Juggernaut', image: 'https://placehold.co/80x100/7C2D12/FECACA?text=GM' },
    { name: 'Thunderbolt', class: 'Sniper', image: 'https://placehold.co/80x100/065F46/D1FAE5?text=TB' },
  ];
  const results: BattleRecord['result'][] = ['Victory', 'Defeat', 'Draw'];
  const records: BattleRecord[] = [];

  for (let i = 0; i < 2 + Math.floor(Math.random() * 3); i++) { // 2 to 4 records
    const opponent = opponents[Math.floor(Math.random() * opponents.length)];
    records.push({
      id: `br-${mechaId}-${crypto.randomUUID()}`,
      opponentName: opponent.name,
      opponentMechaClass: opponent.class,
      opponentImageUrl: opponent.image,
      result: results[Math.floor(Math.random() * results.length)],
      date: formatISO(new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000)), // Within last 30 days
      mechaId: mechaId,
      mechaName: mechaName,
      details: `Engaged in fierce simulated combat.`
    });
  }
  return records.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};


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
    },
    battleHistory: generateMockBattleRecords('legacy-brentwood', 'The Brentwood Apex'),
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
    },
    battleHistory: generateMockBattleRecords('legacy-trenton', 'The Trenton Vanguard'),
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
    },
    battleHistory: generateMockBattleRecords('legacy-maxwell', 'The Maxwell Lumina'),
  },
  {
    id: 'mock-001',
    name: 'Ronin Specter',
    coreClass: 'Blade Dancer',
    rarity: "Epic",
    description: 'A swift and deadly Mecha, specializing in close-quarters combat with high-frequency blades. Its movements are poetic yet lethal.',
    backstory: 'Once a guardian of a forgotten data-shrine, it now wanders the net, a digital ronin seeking worthy adversaries.',
    designPhilosophy: 'The fusion of martial artistry and cutting-edge technology, a dance of death and precision.',
    imageUrl: 'https://placehold.co/400x600.png',
    qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::mock-001',
    stats: { power: 85, armor: 60, speed: 95, syncRate: 80, luck: 70 },
    battleHistory: generateMockBattleRecords('mock-001', 'Ronin Specter'),
    pilot: mockPilots[0],
  },
  {
    id: 'mock-002',
    name: 'Titan Breaker',
    coreClass: 'Juggernaut',
    rarity: "Legendary",
    description: 'A colossal Mecha built for absorbing and dealing immense damage. Slow but incredibly resilient, with powerful siege weaponry.',
    backstory: 'Constructed in the deep earth forges of a volcanic planet, the Titan Breaker was designed to withstand planetary bombardments.',
    designPhilosophy: 'The embodiment of unyielding strength and overwhelming firepower, an unbreakable fortress.',
    imageUrl: 'https://placehold.co/400x600.png',
    qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::mock-002',
    stats: { power: 95, armor: 120, speed: 40, syncRate: 70, luck: 60 },
    battleHistory: generateMockBattleRecords('mock-002', 'Titan Breaker'),
    pilot: mockPilots[1],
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
