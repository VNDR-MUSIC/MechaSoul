import { PageTitle } from '@/components/game/PageTitle';
import { Leaderboard } from '@/components/game/Leaderboard';
import type { LeaderboardEntry } from '@/lib/types';
import { Trophy, ShieldCheck, BarChart } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

const mockLeaderboardData: LeaderboardEntry[] = [
  { rank: 1, playerName: 'HyperionX', mechaName: 'Nova Prime', tier: 'Oni Class', points: 10500, playerAvatar: 'https://placehold.co/40x40/FF5722/FFFFFF.png?text=HX' },
  { rank: 2, playerName: 'ShadowFang', mechaName: 'Nightshade', tier: 'Oni Class', points: 9800, playerAvatar: 'https://placehold.co/40x40/673AB7/FFFFFF.png?text=SF' },
  { rank: 3, playerName: 'Ironclad', mechaName: 'Goliath MKII', tier: 'Platinum', points: 9250, playerAvatar: 'https://placehold.co/40x40/4CAF50/FFFFFF.png?text=IC' },
  { rank: 4, playerName: 'VoltStriker', mechaName: 'Thunderbolt', tier: 'Platinum', points: 8700, playerAvatar: 'https://placehold.co/40x40/FFC107/000000.png?text=VS' },
  { rank: 5, playerName: 'Aetheria', mechaName: 'Celestia', tier: 'Gold', points: 7500, playerAvatar: 'https://placehold.co/40x40/03A9F4/FFFFFF.png?text=AE' },
  { rank: 6, playerName: 'RoninBlade', mechaName: 'Kensei', tier: 'Gold', points: 7100 },
  { rank: 7, playerName: 'CryoFreeze', mechaName: 'Subzero', tier: 'Silver', points: 6300 },
  { rank: 8, playerName: 'PyroStorm', mechaName: 'Inferno', tier: 'Silver', points: 5800, playerAvatar: 'https://placehold.co/40x40/E91E63/FFFFFF.png?text=PS' },
  { rank: 9, playerName: 'TankBuster', mechaName: 'Wrecker', tier: 'Bronze', points: 4500 },
  { rank: 10, playerName: 'NewbieBot', mechaName: 'Rusty', tier: 'Bronze', points: 3200 },
];

const championshipInfo = [
  {
    icon: <Trophy className="h-8 w-8 text-yellow-400" />,
    title: "Forge Wars Champion",
    description: "Every 6 months, the top player is crowned Forge Champion, receiving an exclusive engraved Metal Mecha Card and eternal glory.",
  },
  {
    icon: <ShieldCheck className="h-8 w-8 text-blue-400" />,
    title: "Tiered Ranking System",
    description: "Battle your way from Bronze to the coveted Oni Class. Each tier unlocks new bragging rights and potential rewards.",
  },
  {
    icon: <BarChart className="h-8 w-8 text-green-400" />,
    title: "Live Leaderboard",
    description: "Track your progress and scout your rivals on the global leaderboard, updated in real-time with every ranked battle.",
  }
];

export default function ChampionshipPage() {
  return (
    <div className="space-y-10">
      <PageTitle 
        title="Championship Board" 
        subtitle="Witness the legends of the HyperForge Protocol. Track rankings and aim for the top."
        icon={<Trophy size={36} />}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
        {championshipInfo.map(info => (
          <Card key={info.title} className="bg-card/70 backdrop-blur-md">
            <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-2">
              {info.icon}
              <CardTitle className="font-headline text-xl">{info.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-sm text-muted-foreground">{info.description}</CardDescription>
            </CardContent>
          </Card>
        ))}
      </div>
      
      <Leaderboard entries={mockLeaderboardData} />

      <Card className="mt-12 bg-card/70 backdrop-blur-md">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Path to Glory</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            The Championship is a testament to skill, strategy, and dedication. Forge powerful Mechas, master their abilities, and engage in ranked battles to climb the ladder. Special events and tournaments offer additional opportunities to earn points and exclusive rewards. Only the most formidable pilots will reach the Oni Class and contend for the title of Forge Champion.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
