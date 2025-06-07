
import type { Mecha } from './types';

export const initialMockMechas: Mecha[] = [
  {
    id: 'mecha-001',
    name: 'Omega Sentinel',
    coreClass: 'Juggernaut',
    rarity: 'Legendary',
    description: 'A heavily armored guardian capable of withstanding immense damage. Its primary weapon is a gauss cannon.',
    imageUrl: 'https://placehold.co/300x400.png',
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
    description: 'An agile assassin excelling in covert operations and swift takedowns. Uses energy daggers.',
    imageUrl: 'https://placehold.co/300x400.png',
    qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::mecha-002',
    stats: { power: 75, armor: 50, speed: 90, syncRate: 70, luck: 65 },
    minted: false,
  },
  {
    id: 'mecha-003',
    name: 'Sky Hunter',
    coreClass: 'Sniper',
    rarity: 'Rare',
    description: 'A long-range specialist with advanced targeting systems. Prefers aerial combat.',
    imageUrl: 'https://placehold.co/300x400.png',
    qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::mecha-003',
    stats: { power: 80, armor: 40, speed: 70, syncRate: 75, luck: 55 },
  },
];
