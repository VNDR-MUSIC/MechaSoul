
'use client';

import Image from 'next/image';
import type { Pilot, Mecha } from '@/lib/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UserCircle, Sparkles, Users2, Brain, Binary, Eye, VenetianMask, UserSquare2, Link2, Users, Dices } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ImagePlaceholder } from './ImagePlaceholder';
import React from 'react';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';


interface PilotCardProps {
  pilot: Pilot;
  assignedMecha?: Mecha;
  onViewDetails?: (pilot: Pilot) => void;
  className?: string;
}

const speciesIcon = (species: Pilot['species']) => {
  switch(species) {
    case 'Human': return <Users2 size={14} className="text-blue-400" />;
    case 'Alien Humanoid': return <Brain size={14} className="text-green-400" />;
    case 'AI Construct': return <Binary size={14} className="text-purple-400" />;
    default: return <UserCircle size={14} />;
  }
};

const sexIcon = (sex?: Pilot['sex']) => { // Made sex optional for robustness
  switch(sex) {
    case 'Male': return <UserSquare2 size={12} className="text-sky-400" />;
    case 'Female': return <UserSquare2 size={12} className="text-pink-400" />;
    case 'Non-binary': return <VenetianMask size={12} className="text-teal-400" />;
    case 'Unspecified': return <UserCircle size={12} className="text-gray-400" />;
    default: return <UserCircle size={12} />;
  }
}

const PilotCardComponent = ({ pilot, assignedMecha, onViewDetails, className }: PilotCardProps) => {
  
  const holographicStyle = "relative overflow-hidden before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_2s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/10 before:to-transparent";
  
  const pilotSpeciesHint = (pilot.species || 'unknown').toLowerCase().split(' ')[0];
  const pilotSexHint = (pilot.sex || 'unknown').toLowerCase();
  const aiHint = `${pilotSpeciesHint} ${pilotSexHint} pilot GITS anime`;

  const shouldUsePlaceholder = !pilot.avatarUrl || pilot.avatarUrl.includes('placehold.co');
  const assignedMechaPlaceholder = !assignedMecha?.imageUrl || assignedMecha.imageUrl.includes('placehold.co');
  const ForgeMark = (pilot as any).forgeMethod === 'custom' ? Sparkles : Dices;


  return (
    <TooltipProvider>
    <Card className={cn("bg-card/70 backdrop-blur-md shadow-xl hover:shadow-accent/30 transition-all duration-300 flex flex-col group break-inside-avoid", holographicStyle, className)}>
      <CardHeader className="p-3">
        <div className="aspect-[3/4] relative rounded-md overflow-hidden mb-2">
          {shouldUsePlaceholder ? (
            <ImagePlaceholder iconType="pilot" dataAiHint={aiHint} />
          ) : (
            <Image
              src={pilot.avatarUrl!} // Checked it's not falsy
              alt={pilot.name}
              fill
              style={{objectFit:"cover"}}
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="transform group-hover:scale-105 transition-transform duration-300 pointer-events-none"
              data-ai-hint={aiHint}
            />
          )}
           {(pilot as any).forgeMethod && (
            <Tooltip>
                <TooltipTrigger asChild>
                     <div className="absolute top-2 left-2 bg-black/50 p-1 rounded-full text-white/80 cursor-help">
                        <ForgeMark size={14} className={(pilot as any).forgeMethod === 'custom' ? 'text-accent' : 'text-primary'} />
                    </div>
                </TooltipTrigger>
                <TooltipContent>
                    <p>{(pilot as any).forgeMethod === 'custom' ? 'Custom Design' : 'Random Recruitment'}</p>
                </TooltipContent>
            </Tooltip>
          )}
        </div>
        <CardTitle className="font-headline text-lg truncate text-accent group-hover:text-primary transition-colors">
          {pilot.name}
        </CardTitle>
        <CardDescription className="text-xs text-muted-foreground flex items-center gap-1.5 flex-wrap">
          <span className="flex items-center gap-1">{speciesIcon(pilot.species)} {pilot.species}</span>
          <span className="flex items-center gap-1">{sexIcon(pilot.sex)} {pilot.sex || 'N/A'}</span>
        </CardDescription>
      </CardHeader>
      <CardContent className="p-3 pt-0 flex-grow">
        <p className="text-xs text-muted-foreground/90 italic line-clamp-2">
          Trait: {pilot.pilotTrait}
        </p>
      </CardContent>
      <CardFooter className="p-3 pt-1 flex flex-col items-start gap-2 mt-auto">
        {pilot.ownerInfo?.displayName && pilot.userId && (
            <div className="w-full text-left pt-2 border-t border-border/30">
                <p className="text-xs text-muted-foreground mb-1">Owner</p>
                <Link href={`/profile/${pilot.userId}`} className="flex items-center gap-2 group/owner">
                    <Avatar className="h-6 w-6">
                        <AvatarImage src={pilot.ownerInfo.photoURL || undefined} alt={pilot.ownerInfo.displayName || 'owner'} className="pointer-events-none" />
                        <AvatarFallback className="text-xs"><Users size={12}/></AvatarFallback>
                    </Avatar>
                    <span className="text-xs font-medium text-foreground truncate group-hover/owner:underline">{pilot.ownerInfo.displayName}</span>
                </Link>
            </div>
        )}
        {assignedMecha && (
          <div className="w-full p-2 rounded-md bg-primary/10 border border-primary/30 text-xs">
              <div className="flex items-center gap-2">
                <div className="relative h-8 w-8 rounded-sm overflow-hidden flex-shrink-0 border">
                    {assignedMechaPlaceholder ? (
                        <ImagePlaceholder iconType='mecha' className="w-full h-full" aspectRatio="aspect-square" data-ai-hint="mecha icon" />
                    ) : (
                        <Image src={assignedMecha.imageUrl!} alt={assignedMecha.name} fill style={{objectFit:"cover"}} sizes="32px" className="pointer-events-none" data-ai-hint="mecha icon" />
                    )}
                </div>
                <div>
                    <p className="text-muted-foreground/80 leading-tight">Assigned To:</p>
                    <p className="font-semibold text-foreground leading-tight truncate">{assignedMecha.name}</p>
                </div>
              </div>
          </div>
        )}
        {onViewDetails && (
          <Button variant="outline" size="sm" onClick={() => onViewDetails(pilot)} className="border-accent text-accent hover:bg-accent hover:text-accent-foreground w-full text-xs mt-auto">
            <Eye className="mr-2 h-4 w-4" /> View Details
          </Button>
        )}
      </CardFooter>
    </Card>
    </TooltipProvider>
  );
}

export const PilotCard = React.memo(PilotCardComponent);
