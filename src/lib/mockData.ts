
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


export const mockPilots: Pilot[] = [];

export const initialMockMechas: Mecha[] = [];


export const mockLeaderboardData: LeaderboardEntry[] = [];
