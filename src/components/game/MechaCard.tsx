

'use client';

import Image from 'next/image';
import type { Mecha } from '@/lib/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Shield, Zap, Cpu, BarChartBig, UserCircle, QrCode, Fingerprint, Eye, Trash2, DollarSign, Swords, Sparkles, Dices, Download, Users } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ImagePlaceholder } from './ImagePlaceholder';
import Link from 'next/link';
import React from 'react';
import { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { useIsMobile } from '@/hooks/use-mobile';


interface MechaCardProps {
  mecha: Mecha;
  onViewDetails?: (mecha: Mecha) => void;
  onScrap?: (mecha: Mecha) => void;
  onSell?: (mecha: Mecha) => void;
  onChallenge?: (mecha: Mecha) => void;
  className?: string;
}

const rarityColors: Record<Mecha['rarity'], string> = {
  Common: 'bg-gray-500 hover:bg-gray-600',
  Rare: 'bg-blue-500 hover:bg-blue-600',
  Epic: 'bg-purple-500 hover:bg-purple-600',
  Legendary: 'bg-orange-500 hover:bg-orange-600',
  Mythic: 'bg-red-600 hover:bg-red-700',
  Oni: 'bg-black hover:bg-gray-900 text-red-400 border border-red-500',
  "Founder's Legacy": 'bg-gradient-to-br from-yellow-400 via-amber-500 to-yellow-600 text-background border-2 border-yellow-200/50 shadow-lg hover:from-yellow-500 hover:to-yellow-700',
};

const rarityLegend = [
    { name: "Founder's Legacy", description: "Unique, one-of-a-kind Mechas piloted by the game's creators." },
    { name: 'Oni', description: "The most powerful and fearsome class, possessing demonic power." },
    { name: 'Mythic', description: "Experimental and legendary Mechas with unstable but immense power." },
    { name: 'Legendary', description: "Mechas of historical significance, built with ancient or unparalleled technology." },
    { name: 'Epic', description: "Elite units with superior design and advanced alloys." },
    { name: 'Rare', description: "Veteran units with reinforced plating and reliable performance." },
    { name: 'Common', description: "Standard-issue, mass-produced Mecha frames." },
];

const mechaClassLegend = [
    { name: "Juggernaut", description: "Heavy armor, tank-like, frontline defense." },
    { name: "Scout", description: "Fast, agile, built for reconnaissance." },
    { name: "Aetherblade", description: "Swift close-combat specialist with energy blades." },
    { name: "Sniper", description: "Long-range precision marksman." },
    { name: "Infiltrator", description: "Stealth-based unit for sabotage and espionage." },
    { name: "Artillery", description: "Long-range bombardment with heavy weapons." },
    { name: "Support", description: "Provides repairs, shields, and buffs to allies." },
    { name: "Versatile Frame", description: "A balanced, all-rounder unit." },
    { name: "Royal Vanguard", description: "Founder's Legacy defensive champion." },
    { name: "Celestial Striker", description: "Founder's Legacy aerial superiority fighter." },
    { name: "Apex Juggernaut", "description": "Founder's Legacy ultimate siege unit." },
];

const RarityTooltip = () => (
    <TooltipContent className="p-4 bg-background border-primary/50 shadow-lg max-w-xs">
        <h4 className="font-headline text-lg text-primary mb-2">Mecha Rarity Legend</h4>
        <div className="space-y-1.5">
            {rarityLegend.map(r => (
                <div key={r.name} className="text-xs">
                    <span className="font-bold text-foreground">{r.name}:</span>
                    <span className="text-muted-foreground ml-1">{r.description}</span>
                </div>
            ))}
        </div>
    </TooltipContent>
);


const MechaClassTooltip = () => (
    <TooltipContent className="p-4 bg-background border-primary/50 shadow-lg max-w-xs">
        <h4 className="font-headline text-lg text-primary mb-2">Mecha Class Legend</h4>
        <div className="space-y-1.5">
            {mechaClassLegend.map(c => (
                <div key={c.name} className="text-xs">
                    <span className="font-bold text-foreground">{c.name}:</span>
                    <span className="text-muted-foreground ml-1">{c.description}</span>
                </div>
            ))}
        </div>
    </TooltipContent>
);


const MechaCardComponent = ({ mecha, onViewDetails, onScrap, onSell, onChallenge, className }: MechaCardProps) => {

  const holographicStyle = "relative overflow-hidden before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_2s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/10 before:to-transparent";
  const isRareOrHigher = ['Rare', 'Epic', 'Legendary', 'Mythic', 'Oni', "Founder's Legacy"].includes(mecha.rarity);
  const isFounders = mecha.rarity === "Founder's Legacy";
  const isMobile = useIsMobile();


  let aiHint = "mecha gits";
  const descriptionLower = mecha.description?.toLowerCase() || "";
  const coreClassLower = mecha.coreClass?.toLowerCase() || "";

  if (mecha.rarity === "Founder's Legacy") {
    if (mecha.id.includes("BRENTWOOD")) aiHint = "guardian mecha";
    else if (mecha.id.includes("TRENTON")) aiHint = "jet mecha";
    else if (mecha.id.includes("MAXWELL")) aiHint = "tank mecha";
    else aiHint = "founder legacy";
  } else if (coreClassLower) {
    const firstWordOfCoreClass = coreClassLower.split(' ')[0];

    if (descriptionLower.includes("sponsor") || descriptionLower.includes("decal")) aiHint = "sponsored mecha";
    else if (descriptionLower.includes("battle-worn") || descriptionLower.includes("scratched")) aiHint = "worn mecha";
    else if (firstWordOfCoreClass) {
        aiHint = `${mecha.rarity.toLowerCase()} ${firstWordOfCoreClass}`;
    } else {
        aiHint = `${mecha.rarity.toLowerCase()} mecha`;
    }

    if (coreClassLower.includes("tank") || descriptionLower.includes("tank")) aiHint = "mecha tank";
    else if (coreClassLower.includes("jet") || descriptionLower.includes("jet") || coreClassLower.includes("sky") || coreClassLower.includes("aerial")) aiHint = "mecha jet";
    else if (coreClassLower.includes("drone") || descriptionLower.includes("tiny")) aiHint = "mecha drone";
    else if (coreClassLower.includes("quadruped") || descriptionLower.includes("four-legged")) aiHint = "quadruped mecha";
    else if (coreClassLower.includes("bipedal") || descriptionLower.includes("humanoid") || coreClassLower.includes("two legs")) aiHint = "bipedal mecha";
  } else {
    aiHint = `${mecha.rarity.toLowerCase()} mecha`;
  }
  aiHint = aiHint.split(' ').slice(0, 2).join(' ');

  const shouldUsePlaceholder = !mecha.imageUrl || mecha.imageUrl.includes('placehold.co');

  const handleViewDetails = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent link navigation if onViewDetails is provided
    if (onViewDetails) {
      onViewDetails(mecha);
    }
  };

  const handleScrap = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (onScrap) {
      onScrap(mecha);
    }
  };
  
  const handleSell = (e: React.MouseEvent) => {
      e.stopPropagation();
      e.preventDefault();
      if(onSell) {
          onSell(mecha);
      }
  }

  const handleChallenge = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if(onChallenge) {
        onChallenge(mecha);
    }
  }

  const ForgeMark = mecha.forgeMethod === 'custom' ? Sparkles : Dices;

  return (
     <TooltipProvider>
    <Card
      className={cn(
        "bg-card/70 backdrop-blur-md shadow-xl hover:shadow-primary/30 transition-all duration-300 flex flex-col group border-2 border-transparent break-inside-avoid",
        isFounders && "animate-pulse-border-founders",
        isRareOrHigher && !isFounders && "animate-pulse-border-rare",
        holographicStyle,
        className
      )}
    >
      <CardHeader className="p-4">
        <div className="aspect-[3/4] relative rounded-md overflow-hidden mb-3 block">
          <Link href={`/battle?challengeMechaId=${mecha.id}`} title={`Challenge ${mecha.name} in the Battle Hub`}>
            {shouldUsePlaceholder ? (
              <ImagePlaceholder iconType="mecha" dataAiHint={aiHint} />
            ) : (
              <Image
                src={mecha.imageUrl!}
                alt={mecha.name}
                fill
                style={{objectFit:"cover"}}
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="transform group-hover:scale-105 transition-transform duration-300 pointer-events-none"
                data-ai-hint={aiHint}
              />
            )}
             <div className="absolute bottom-1 right-1 bg-black/60 text-white/80 text-[0.6rem] px-1.5 py-0.5 rounded-sm flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <Swords size={10} /> To Battle Hub
            </div>
          </Link>
          <Tooltip>
            <TooltipTrigger asChild>
                <Badge
                    className={cn(
                    "absolute top-2 right-2 text-xs font-bold cursor-help shadow-lg",
                    rarityColors[mecha.rarity] || rarityColors.Common,
                    )}
                >
                    {mecha.rarity}
                </Badge>
            </TooltipTrigger>
            <RarityTooltip />
          </Tooltip>
          
          {mecha.forgeMethod && (
            <Tooltip>
                <TooltipTrigger asChild>
                     <div className="absolute top-2 left-2 bg-black/50 p-1 rounded-full text-white/80 cursor-help">
                        <ForgeMark size={14} className={mecha.forgeMethod === 'custom' ? 'text-accent' : 'text-primary'} />
                    </div>
                </TooltipTrigger>
                <TooltipContent>
                    <p>{mecha.forgeMethod === 'custom' ? 'Custom Forged' : 'Random Generation'}</p>
                </TooltipContent>
            </Tooltip>
          )}

           {onScrap && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className={cn("absolute bottom-1 left-1 h-7 w-7 text-muted-foreground/60 hover:text-destructive hover:bg-destructive/10 transition-opacity", isMobile ? "opacity-100" : "md:opacity-0 group-hover:opacity-100")}
                  onClick={handleScrap}
                >
                  <Trash2 size={16} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Scrap Mecha for 30% of its value.</p>
              </TooltipContent>
            </Tooltip>
          )}
        </div>
        <CardTitle className="font-headline text-2xl font-bold truncate text-white text-glow-white-extreme group-hover:text-accent transition-colors">
          <Link href={`/mechas/${mecha.id}`} onClick={onViewDetails ? handleViewDetails : undefined}>{mecha.name}</Link>
        </CardTitle>
        <Tooltip>
            <TooltipTrigger asChild>
                <p className="text-[0.65rem] font-mono text-red-400/80 flex items-center gap-1 mt-0.5 cursor-help" >
                <Fingerprint size={11} />{mecha.id}
                </p>
            </TooltipTrigger>
            <TooltipContent><p>Unique Serial Number</p></TooltipContent>
        </Tooltip>
        <Tooltip>
            <TooltipTrigger asChild>
                <Badge variant="secondary" className="cursor-help mt-1 text-xs">
                    <Cpu size={14} className="mr-1.5" />
                    {mecha.coreClass}
                </Badge>
            </TooltipTrigger>
            <MechaClassTooltip />
        </Tooltip>
      </CardHeader>
      <CardContent className="p-4 pt-0 flex-grow">
        <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground">
            <Tooltip>
              <TooltipTrigger asChild><div className="flex items-center gap-1 cursor-help"><Zap size={12} className="text-red-400"/> {mecha.stats.power}</div></TooltipTrigger>
              <TooltipContent><p>Power</p></TooltipContent>
            </Tooltip>
             <Tooltip>
              <TooltipTrigger asChild><div className="flex items-center gap-1 cursor-help"><Shield size={12} className="text-blue-400"/> {mecha.stats.armor}</div></TooltipTrigger>
              <TooltipContent><p>Armor</p></TooltipContent>
            </Tooltip>
             <Tooltip>
              <TooltipTrigger asChild><div className="flex items-center gap-1 cursor-help"><BarChartBig size={12} className="text-green-400"/> {mecha.stats.speed}</div></TooltipTrigger>
              <TooltipContent><p>Speed</p></TooltipContent>
            </Tooltip>
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-2 flex flex-col gap-2">
        {mecha.ownerInfo?.displayName && mecha.userId && (
            <div className="w-full text-left mt-auto pt-2 border-t border-border/30">
                <p className="text-xs text-muted-foreground mb-1">Owner</p>
                <Link href={`/profile/${mecha.userId}`} className="flex items-center gap-2 group/owner">
                    <Avatar className="h-6 w-6">
                        <AvatarImage src={mecha.ownerInfo.photoURL || undefined} alt={mecha.ownerInfo.displayName || 'owner'} className="pointer-events-none" />
                        <AvatarFallback className="text-xs"><Users size={12}/></AvatarFallback>
                    </Avatar>
                    <span className="text-xs font-medium text-foreground truncate group-hover/owner:underline">{mecha.ownerInfo.displayName}</span>
                </Link>
            </div>
        )}
        <div className="w-full flex flex-col gap-2 mt-2">
            {onChallenge && (
                <Button onClick={handleChallenge} variant="outline" size="sm" className="w-full bg-primary/10 border-primary/50 text-primary hover:bg-primary/20">
                    <Swords className="mr-2 h-4 w-4"/> Challenge
                </Button>
            )}
            {onSell && (
                <Button onClick={handleSell} variant="default" size="sm" className="w-full bg-green-600 hover:bg-green-700">
                    <DollarSign className="mr-2 h-4 w-4" /> Sell
                </Button>
            )}
            <Button asChild variant="outline" size="sm" className="border-primary text-primary hover:bg-primary hover:text-primary-foreground w-full">
                <Link href={`/mechas/${mecha.id}`} onClick={onViewDetails ? handleViewDetails : undefined}>
                    <Eye className="mr-2 h-4 w-4" /> View Details
                </Link>
            </Button>
        </div>
      </CardFooter>
    </Card>
    </TooltipProvider>
  );
}

export const MechaCard = React.memo(MechaCardComponent);
