
import type { Mecha, LeaderboardEntry, Pilot, BattleRecord, MarketplaceListing } from './types';
import { formatISO } from 'date-fns';
import { serverTimestamp } from 'firebase/firestore';

// This file is now primarily for the static Sentinel data. All other mock data has been removed.

export const mockSentinels: Mecha[] = [
  {
    id: 'LEGACY-BRENTWOOD-001',
    name: "Brentwood's Aegis Prime",
    coreClass: 'Royal Vanguard',
    rarity: "Founder's Legacy",
    description: "A colossal, heavily-armored sentinel, Brentwood's Aegis Prime stands as an unbreachable fortress. Its gleaming white and cobalt blue chassis is adorned with gold trim, signifying its champion status. Towering in height, it features an advanced energy shield system capable of absorbing massive amounts of damage, and its primary weapon is a particle projection cannon integrated into its right arm. Its silhouette is broad and imposing, designed for ultimate defense and steadfast protection – the final bastion of the HyperForge Arena.",
    backstory: "The first of the Johnson brothers' masterpieces, Aegis Prime is piloted by the eldest, Brentwood. It embodies his quiet strength, unwavering resolve, and protective nature. This Mecha is the ultimate defender, a testament to Brentwood's dedication to fair play and the integrity of the Tournament.",
    designPhilosophy: "To stand as an unyielding bulwark against all challengers, a beacon of tactical superiority and the ultimate test of a contender's might. Its design prioritizes defense and resilience above all else.",
    imageUrl: 'https://storage.googleapis.com/vsd-public-bucket/warden.png',
    qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::LEGACY-BRENTWOOD-001`,
    stats: { power: 85, armor: 100, speed: 60, syncRate: 90, luck: 70 },
    marketValue: 350,
    battleHistory: [],
    pilotIds: [],
    pilots: [],
    minted: true,
  },
  {
    id: 'LEGACY-TRENTON-002',
    name: "Trenton's Sky Emperor",
    coreClass: 'Celestial Striker',
    rarity: "Founder's Legacy",
    description: "Sleek and hyper-aerodynamic, Trenton's Sky Emperor resembles a formidable fighter jet fused with an agile humanoid form, a god of the digital skies. Its primary colors are crimson red and gunmetal grey, with glowing orange energy conduits tracing its frame. It boasts large, variable-geometry wings for hypersonic flight and impossible maneuverability, and is armed with twin plasma cannons and razor-sharp energy blades. Its silhouette is sharp and aggressive, built for speed and absolute aerial dominance.",
    backstory: "Piloted by the ambitious Trenton Johnson, the Sky Emperor is a marvel of speed and precision. It reflects Trenton's bold vision, sharp intellect, and love for high-octane competition. This Mecha is designed to outmaneuver and overwhelm, a symbol of Trenton's relentless pursuit of excellence.",
    designPhilosophy: "To rule the skies with unparalleled speed and surgical striking power. Its design emphasizes agility, aerial combat prowess, and rapid, decisive engagement – a true challenge for aspiring aces.",
    imageUrl: 'https://storage.googleapis.com/vsd-public-bucket/striker.png',
    qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::LEGACY-TRENTON-002`,
    stats: { power: 90, armor: 75, speed: 100, syncRate: 85, luck: 65 },
    marketValue: 350,
    battleHistory: [],
    pilotIds: [],
    pilots: [],
    minted: true,
  },
  {
    id: 'LEGACY-MAXWELL-003',
    name: "Maxwell's World Breaker",
    coreClass: 'Apex Juggernaut',
    rarity: "Founder's Legacy",
    description: "Maxwell's World Breaker is a massive, quadrupedal Mecha built like an unstoppable siege engine, a force of nature barely contained. Its chassis is a rugged, earth-toned olive drab and metallic bronze, heavily armored and capable of traversing any terrain. It features a devastating shoulder-mounted railgun, seismic shockwave emitters, and multiple missile pods, designed for overwhelming firepower and battlefield reshaping capabilities. Its silhouette is low-slung and wide, emphasizing stability and raw, untamed destructive power.",
    backstory: "The youngest Johnson, Maxwell, pilots the World Breaker, a Mecha that mirrors his immense creative power, boundless energy, and unyielding determination. It's a symbol of raw potential and the ability to overcome any obstacle through sheer force of will and ingenuity. Few can withstand its onslaught.",
    designPhilosophy: "To be an unstoppable force of nature, capable of altering the very ground it walks upon and delivering overwhelming offensive might. A true test of endurance and power for any challenger.",
    imageUrl: 'https://storage.googleapis.com/vsd-public-bucket/oracle.png',
    qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::LEGACY-MAXWELL-003`,
    stats: { power: 100, armor: 95, speed: 50, syncRate: 80, luck: 75 },
    marketValue: 350,
    battleHistory: [],
    pilotIds: [],
    pilots: [],
    minted: true,
  }
];
