
import type { Mecha } from './types';

export const initialMockMechas: Mecha[] = [
  {
    id: 'mecha-001',
    name: 'Omega Sentinel',
    coreClass: 'Juggernaut',
    rarity: 'Legendary',
    description: 'A heavily armored guardian in a GITS anime style, capable of withstanding immense damage. Its primary weapon is a gauss cannon.',
    imageUrl: 'https://placehold.co/300x400.png', // data-ai-hint="mecha GITS" applied in MechaCard
    qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::mecha-001',
    stats: { power: 90, armor: 95, speed: 30, syncRate: 60, luck: 50 },
    minted: true,
    owner: '0x1234...AbCd'
  },
  {
    id: 'mecha-002',
    name: 'Stealth Striker',
    coreClass: 'Infiltrator',
    rarity: 'Epic',
    description: 'An agile assassin with GITS anime aesthetics, excelling in covert operations and swift takedowns. Uses energy daggers.',
    imageUrl: 'https://placehold.co/300x400.png', // data-ai-hint="mecha GITS" applied in MechaCard
    qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::mecha-002',
    stats: { power: 75, armor: 50, speed: 90, syncRate: 70, luck: 65 },
    minted: false,
  },
  {
    id: 'mecha-003',
    name: 'Sky Hunter',
    coreClass: 'Sniper',
    rarity: 'Rare',
    description: 'A long-range specialist with advanced targeting systems, rendered in GITS anime style. Prefers aerial combat.',
    imageUrl: 'https://placehold.co/300x400.png', // data-ai-hint="mecha GITS" applied in MechaCard
    qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::mecha-003',
    stats: { power: 80, armor: 40, speed: 70, syncRate: 75, luck: 55 },
  },
  {
    id: 'mecha-004',
    name: 'Ronin Ghost',
    coreClass: 'Aetherblade',
    rarity: 'Mythic',
    description: 'A spectral warrior with a GITS anime design, wielding an ethereal katana. Its movements are fluid and unpredictable.',
    imageUrl: 'https://placehold.co/300x400.png',
    qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::mecha-004',
    stats: { power: 88, armor: 60, speed: 85, syncRate: 90, luck: 70 },
  },
  {
    id: 'mecha-005',
    name: 'Cyber Titan',
    coreClass: 'Juggernaut',
    rarity: 'Legendary',
    description: 'A colossal mecha with heavy cybernetic enhancements, in a striking GITS anime style. Built for siege warfare.',
    imageUrl: 'https://placehold.co/300x400.png',
    qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::mecha-005',
    stats: { power: 95, armor: 100, speed: 25, syncRate: 55, luck: 45 },
  },
  {
    id: 'mecha-006',
    name: 'Phantom Razor',
    coreClass: 'Infiltrator',
    rarity: 'Epic',
    description: 'A sleek mecha designed for silent takedowns, with adaptive camouflage. GITS anime visual style.',
    imageUrl: 'https://placehold.co/300x400.png',
    qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::mecha-006',
    stats: { power: 70, armor: 45, speed: 92, syncRate: 78, luck: 60 },
  },
   {
    id: 'mecha-007',
    name: 'Valkyrie Zero',
    coreClass: 'Scout',
    rarity: 'Rare',
    description: 'A fast recon unit with advanced optics, styled in GITS anime fashion. Capable of short bursts of flight.',
    imageUrl: 'https://placehold.co/300x400.png',
    qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::mecha-007',
    stats: { power: 60, armor: 35, speed: 98, syncRate: 80, luck: 68 },
  },
  {
    id: 'mecha-008',
    name: 'Heavyarms Custom',
    coreClass: 'Artillery',
    rarity: 'Legendary',
    description: 'A walking arsenal bristling with cannons and missile pods, in a robust GITS anime style.',
    imageUrl: 'https://placehold.co/300x400.png',
    qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::mecha-008',
    stats: { power: 92, armor: 85, speed: 35, syncRate: 65, luck: 50 },
    minted: true,
    owner: '0x5678...EfGh'
  },
  {
    id: 'mecha-009',
    name: 'Oni Interceptor',
    coreClass: 'Oni',
    rarity: 'Oni',
    description: 'A demonic-looking mecha of immense power, styled with traditional Japanese Oni motifs blended with GITS anime tech.',
    imageUrl: 'https://placehold.co/300x400.png',
    qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::mecha-009',
    stats: { power: 100, armor: 90, speed: 75, syncRate: 95, luck: 75 },
    minted: true,
    owner: '0x9ABC...DeFg'
  }
];
