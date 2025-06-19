
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { Mecha, MechaStats, Pilot, StatBoostType } from './types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function calculateBoostedStats(baseStats: MechaStats, pilot?: Pilot | null): MechaStats {
  if (!pilot || !pilot.boostType || pilot.boostType === 'None' || !pilot.boostAmount || pilot.boostAmount === 0) {
    return { ...baseStats };
  }

  const boostedStats = { ...baseStats };
  const boostKey = pilot.boostType.toLowerCase() as keyof MechaStats;

  if (boostKey in boostedStats) {
    boostedStats[boostKey] = (boostedStats[boostKey] || 0) + (pilot.boostAmount || 0);
  }

  return boostedStats;
}

export function getStatBoostText(pilot: Pilot): string {
  if (pilot.boostType && pilot.boostType !== 'None' && pilot.boostAmount) {
    return `+${pilot.boostAmount} ${pilot.boostType}`;
  }
  return "No direct stat boost";
}

export function isPilotOnCooldown(pilot: Pilot, targetMechaId: string): { onCooldown: boolean, cooldownEnds?: Date } {
  if (!pilot.lastPilotedTimestamp || !pilot.lastPilotedMechaId) {
    return { onCooldown: false };
  }

  // Pilot can be reassigned to the SAME Mecha without cooldown
  if (pilot.lastPilotedMechaId === targetMechaId) {
    return { onCooldown: false };
  }

  const lastPilotedDate = new Date(pilot.lastPilotedTimestamp);
  const cooldownPeriod = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
  const now = new Date();
  const cooldownEndsTime = new Date(lastPilotedDate.getTime() + cooldownPeriod);

  if (now < cooldownEndsTime) {
    return { onCooldown: true, cooldownEnds: cooldownEndsTime };
  }

  return { onCooldown: false };
}
