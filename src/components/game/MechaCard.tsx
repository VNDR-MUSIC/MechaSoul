
'use client';

import Image from 'next/image';
import type { Mecha } from '@/lib/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Shield, Zap, Cpu, BarChartBig, UserCircle, QrCode, Fingerprint } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ImagePlaceholder } from './ImagePlaceholder';
import Link from 'next/link';
import React from 'react'; // Import React for React.memo

interface MechaCardProps {
  mecha: Mecha;
  onViewDetails?: (mecha: Mecha) => void;
  className?: string;
}

const rarityColors: Record<Mecha['rarity'], string> = {
  Common: 'bg-gray-500 hover:bg-gray-600',
  Rare: 'bg-blue-500 hover:bg-blue-600',
  Epic: 'bg-purple-500 hover:bg-purple-600',
  Legendary: 'bg-orange-500 hover:bg-orange-600',
  Mythic: 'bg-red-600 hover:bg-red-700',
  Oni: 'bg-black hover:bg-gray-900 text-red-400 border border-red-500',
  "Founder's Legacy": 'bg-gradient-to-br from-purple-700 via-indigo-600 to-purple-800 text-yellow-300 border-2 border-yellow-400 shadow-lg hover:from-purple-600 hover:to-purple-700',
};

const MechaCardComponent = ({ mecha, onViewDetails, className }: MechaCardProps) => {

  const holographicStyle = "relative overflow-hidden before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_2s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/10 before:to-transparent";
  const isRare = mecha.rarity === 'Rare';

  let aiHint = "mecha gits";
  const descriptionLower = mecha.description?.toLowerCase() || "";

  if (mecha.rarity === "Founder's Legacy") {
    if (mecha.id.includes("BRENTWOOD")) aiHint = "guardian mecha";
    else if (mecha.id.includes("TRENTON")) aiHint = "jet mecha";
    else if (mecha.id.includes("MAXWELL")) aiHint = "tank mecha";
    else aiHint = "founder legacy";
  } else if (mecha.coreClass) {
    const coreClassLower = mecha.coreClass.toLowerCase();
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
    else if (coreClassLower.includes("bipedal") || descriptionLower.includes("humanoid") || descriptionLower.includes("two legs")) aiHint = "bipedal mecha";
  } else {
    aiHint = `${mecha.rarity.toLowerCase()} mecha`;
  }
  aiHint = aiHint.split(' ').slice(0, 2).join(' ');

  const shouldUsePlaceholder = !mecha.imageUrl || mecha.imageUrl.includes('placehold.co');

  return (
    <Card
      className={cn(
        "bg-card/70 backdrop-blur-md shadow-xl hover:shadow-primary/30 transition-all duration-300 flex flex-col group",
        holographicStyle,
        isRare && "animate-pulse-border-rare",
        className
      )}
    >
      <CardHeader className="p-4">
        <div className="aspect-[3/4] relative rounded-md overflow-hidden mb-3 cursor-pointer">
          <Link href={`/battle?challengeMechaId=${mecha.id}`} title="Click image to challenge this Mecha in Battle Hub">
            {shouldUsePlaceholder ? (
              <ImagePlaceholder iconType="mecha" dataAiHint={aiHint} />
            ) : (
              <Image
                src={mecha.imageUrl!}
                alt={mecha.name}
                fill
                style={{objectFit:"cover"}}
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="transform group-hover:scale-105 transition-transform duration-300"
                data-ai-hint={aiHint}
              />
            )}
          </Link>
          <Badge
            className={cn(
              "absolute top-2 right-2 text-xs font-bold",
              rarityColors[mecha.rarity] || rarityColors.Common,
              mecha.rarity !== "Founder's Legacy" ? "text-white" : ""
            )}
          >
            {mecha.rarity}
          </Badge>
        </div>
        <CardTitle className="font-headline text-xl truncate text-primary group-hover:text-accent transition-colors">
          {mecha.name}
        </CardTitle>
        <p className="text-[0.65rem] font-mono text-red-400/80 flex items-center gap-1 mt-0.5" title="Serial Number">
          <Fingerprint size={11} />{mecha.id}
        </p>
        <CardDescription className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
          <Cpu size={14} /> {mecha.coreClass}
        </CardDescription>
         {mecha.pilot && (
          <p className="text-xs text-accent flex items-center gap-1 mt-1">
            <UserCircle size={12} /> Piloted by: {mecha.pilot.name}
          </p>
        )}
      </CardHeader>
      <CardContent className="p-4 pt-0 flex-grow">
        <p className="text-xs text-muted-foreground/80 line-clamp-3 mb-3">
          {mecha.description || "A formidable Mecha ready for battle."}
        </p>
        {mecha.stats && (
          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="flex items-center gap-1" title="Power"><Zap size={12} className="text-red-400"/> {mecha.stats.power}</div>
            <div className="flex items-center gap-1" title="Armor"><Shield size={12} className="text-blue-400"/> {mecha.stats.armor}</div>
            <div className="flex items-center gap-1" title="Speed"><BarChartBig size={12} className="text-green-400"/> {mecha.stats.speed}</div>
          </div>
        )}
      </CardContent>
      <CardFooter className="p-4 flex flex-col sm:flex-row justify-between items-center gap-2">
        {mecha.qrCodeUrl && !mecha.qrCodeUrl.includes('placehold.co') ? (
          <Link href={`/battle?challengeMechaId=${mecha.id}`} title="Click QR to challenge this Mecha in Battle Hub" className="cursor-pointer">
            <Image
              src={mecha.qrCodeUrl}
              alt="QR Code"
              width={48}
              height={48}
              className="rounded border border-border p-0.5 bg-white"
              data-ai-hint="qr code"
            />
          </Link>
        ) : (
           <ImagePlaceholder iconType="qr-code" className="w-12 h-12" aspectRatio="aspect-square" dataAiHint="qr code" />
        )}
        {onViewDetails && (
          <Button variant="outline" size="sm" onClick={() => onViewDetails(mecha)} className="border-primary text-primary hover:bg-primary hover:text-primary-foreground w-full sm:w-auto">
            View Details
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}

export const MechaCard = React.memo(MechaCardComponent);
