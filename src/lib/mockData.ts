
import type { Mecha, LeaderboardEntry, Pilot, BattleRecord, MarketplaceListing } from './types';
import { formatISO } from 'date-fns';
import { serverTimestamp } from 'firebase/firestore';

// This file is now primarily for the static Sentinel data. All other mock data has been removed.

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
