
import type { Mecha, LeaderboardEntry, Pilot, BattleRecord, MarketplaceListing } from './types';
import { formatISO } from 'date-fns';
import { serverTimestamp } from 'firebase/firestore';

const generateMockBattleRecords = (mechaId: string, mechaName: string): BattleRecord[] => {
  const opponents = [
    { name: 'ShadowFang', class: 'Infiltrator', image: 'https://placehold.co/80x100/3730A3/E0E7FF?text=SF' }, // This one isn't directly displayed, so keeping for now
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
      date: formatISO(new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000)), 
      mechaId: mechaId,
      mechaName: mechaName,
      details: `Engaged in fierce simulated combat.`
    });
  }
  return records.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};


export const mockPilots: Pilot[] = [];

export const initialMockMechas: Mecha[] = [];

export const mockLeaderboardData: LeaderboardEntry[] = [];

export const mockSentinels: Mecha[] = [
  {
    id: 'SENTINEL-ALPHA-001',
    name: 'Alpha Sentinel "Warden"',
    coreClass: 'Juggernaut Prime',
    rarity: 'Epic',
    description: 'A heavily armored sentinel unit designed for front-line defense. Its formidable presence can turn the tide of any battle.',
    backstory: 'Part of the first wave of HyperForge defensive constructs, Warden units are known for their unwavering resolve.',
    designPhilosophy: 'Strength through resilience. Defense above all.',
    imageUrl: 'https://storage.googleapis.com/vsd-public-bucket/warden.png',
    qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::SENTINEL-ALPHA-001`,
    stats: { power: 75, armor: 90, speed: 40, syncRate: 60, luck: 50 },
    marketValue: 150,
    battleHistory: [],
    minted: true,
  },
  {
    id: 'SENTINEL-BETA-007',
    name: 'Beta Sentinel "Striker"',
    coreClass: 'Interceptor Blade',
    rarity: 'Rare',
    description: 'A fast and agile sentinel specializing in swift attacks and flanking maneuvers. Equipped with high-frequency blades.',
    backstory: 'Developed for rapid response and surgical strikes, Striker units excel in chaotic engagements.',
    designPhilosophy: 'Precision in chaos. Speed is the ultimate weapon.',
    imageUrl: 'https://storage.googleapis.com/vsd-public-bucket/striker.png',
    qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::SENTINEL-BETA-007`,
    stats: { power: 65, armor: 55, speed: 85, syncRate: 70, luck: 60 },
    marketValue: 90,
    battleHistory: [],
    minted: true,
  },
  {
    id: 'SENTINEL-GAMMA-013',
    name: 'Gamma Sentinel "Oracle"',
    coreClass: 'Tactical Support',
    rarity: 'Rare',
    description: 'A support unit focusing on battlefield analysis and providing tactical advantages to allied units. Features advanced sensor suites.',
    backstory: 'Oracle units are the eyes and ears of any major HyperForge operation, processing vast amounts of data.',
    designPhilosophy: 'Information is power. Victory through superior intelligence.',
    imageUrl: 'https://storage.googleapis.com/vsd-public-bucket/oracle.png',
    qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::SENTINEL-GAMMA-013`,
    stats: { power: 40, armor: 50, speed: 60, syncRate: 90, luck: 70 },
    marketValue: 85,
    battleHistory: [],
    minted: true,
  }
];

export const mockMarketplaceListings: MarketplaceListing[] = [
  {
    listingId: 'listing-mock-001',
    mechaId: 'mecha-mock-001',
    sellerUid: 'platform-owned',
    sellerWallet: '0xPlatformWalletAddress',
    price: 135,
    listedAt: serverTimestamp(),
    status: 'active',
    mechaName: 'Ronin Vindicator',
    mechaImageUrl: 'https://storage.googleapis.com/vsd-public-bucket/striker.png',
    mechaRarity: 'Epic',
    mechaCoreClass: 'Aetherblade',
    minted: true,
  },
  {
    listingId: 'listing-mock-002',
    mechaId: 'mecha-mock-002',
    sellerUid: 'platform-owned',
    sellerWallet: '0xPlatformWalletAddress',
    price: 85,
    listedAt: serverTimestamp(),
    status: 'active',
    mechaName: 'Scrapheap Grunt',
    mechaImageUrl: 'https://storage.googleapis.com/vsd-public-bucket/oracle.png',
    mechaRarity: 'Common',
    mechaCoreClass: 'Versatile Frame',
    minted: false,
  },
  {
    listingId: 'listing-mock-003',
    mechaId: 'mecha-mock-003',
    sellerUid: 'platform-owned',
    sellerWallet: '0xPlatformWalletAddress',
    price: 220,
    listedAt: serverTimestamp(),
    status: 'active',
    mechaName: 'Aegis Guardian',
    mechaImageUrl: 'https://storage.googleapis.com/vsd-public-bucket/warden.png',
    mechaRarity: 'Legendary',
    mechaCoreClass: 'Juggernaut',
    minted: true,
  },
  {
    listingId: 'listing-mock-004',
    mechaId: 'mecha-mock-004',
    sellerUid: 'platform-owned',
    sellerWallet: '0xPlatformWalletAddress',
    price: 95,
    listedAt: serverTimestamp(),
    status: 'active',
    mechaName: 'Hornet Interceptor',
    mechaImageUrl: 'https://storage.googleapis.com/vsd-public-bucket/striker.png',
    mechaRarity: 'Rare',
    mechaCoreClass: 'Scout',
    minted: true,
  },
];
    
