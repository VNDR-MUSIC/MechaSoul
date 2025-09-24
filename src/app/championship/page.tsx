
import { PageTitle } from '@/components/game/PageTitle';
import { Leaderboard } from '@/components/game/Leaderboard';
import { Trophy, ShieldCheck, BarChart } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { getLeaderboardData } from './actions';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const championshipInfo = [
  {
    icon: <Trophy className="h-8 w-8 text-yellow-400" />,
    title: "Forge Wars Champion",
    description: "Every 6 months, the top player is crowned Forge Champion, receiving an exclusive engraved Metal Mecha Card and eternal glory.",
    tooltip: "The ultimate prize for the #1 ranked player at the end of a season."
  },
  {
    icon: <ShieldCheck className="h-8 w-8 text-blue-400" />,
    title: "Tiered Ranking System",
    description: "Battle your way from Bronze to the coveted Oni Class. Each tier unlocks new bragging rights and potential rewards.",
    tooltip: "Your tier is determined by your total Mecha market value. Higher tiers signify a more valuable collection."
  },
  {
    icon: <BarChart className="h-8 w-8 text-green-400" />,
    title: "Live Leaderboard",
    description: "Track your progress and scout your rivals on the global leaderboard, updated in real-time with every ranked battle.",
    tooltip: "The leaderboard ranking is based on the cumulative market value of all Mechas owned by a player."
  }
];

export default async function ChampionshipPage() {
  const leaderboardEntries = await getLeaderboardData();

  return (
    <div className="space-y-10">
      <PageTitle 
        title="Championship Board" 
        subtitle="Witness the legends of the HyperForge Protocol. Track rankings and aim for the top."
        icon={<Trophy size={36} />}
      />

      <TooltipProvider>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
          {championshipInfo.map(info => (
            <Tooltip key={info.title}>
              <TooltipTrigger asChild>
                <Card className="bg-card/70 backdrop-blur-md cursor-help">
                  <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-2">
                    {info.icon}
                    <CardTitle className="font-headline text-xl">{info.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-sm text-muted-foreground">{info.description}</CardDescription>
                  </CardContent>
                </Card>
              </TooltipTrigger>
              <TooltipContent>
                <p>{info.tooltip}</p>
              </TooltipContent>
            </Tooltip>
          ))}
        </div>
      </TooltipProvider>
      
      <Leaderboard entries={leaderboardEntries} />

      <Card className="mt-12 bg-card/70 backdrop-blur-md">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Path to Glory</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            The Championship is a testament to skill, strategy, and dedication. Forge powerful Mechas, battle to increase their market value, and climb the ladder. Special events and tournaments offer additional opportunities to earn exclusive rewards. Only the most formidable pilots will reach the Oni Class and contend for the title of Forge Champion.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
