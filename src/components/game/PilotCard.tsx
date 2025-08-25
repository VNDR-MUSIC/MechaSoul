
'use client';

import Image from 'next/image';
import type { Pilot, PilotSex } from '@/lib/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UserCircle, Sparkles, Users2, Brain, Binary, Eye, VenetianMask, UserSquare2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ImagePlaceholder } from './ImagePlaceholder';
import React from 'react'; // Import React for React.memo

interface PilotCardProps {
  pilot: Pilot;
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

const PilotCardComponent = ({ pilot, onViewDetails, className }: PilotCardProps) => {
  
  const holographicStyle = "relative overflow-hidden before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_2s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/10 before:to-transparent";
  
  const pilotSpeciesHint = (pilot.species || 'unknown').toLowerCase().split(' ')[0];
  const pilotSexHint = (pilot.sex || 'unknown').toLowerCase();
  const aiHint = `${pilotSpeciesHint} ${pilotSexHint} pilot GITS anime`;

  const shouldUsePlaceholder = !pilot.avatarUrl || pilot.avatarUrl.includes('placehold.co');

  return (
    <Card className={cn("bg-card/70 backdrop-blur-md shadow-xl hover:shadow-accent/30 transition-all duration-300 flex flex-col group", holographicStyle, className)}>
      <CardHeader className="p-4">
        <div className="aspect-[3/4] relative rounded-md overflow-hidden mb-3">
          {shouldUsePlaceholder ? (
            <ImagePlaceholder iconType="pilot" dataAiHint={aiHint} />
          ) : (
            <Image
              src={pilot.avatarUrl!} // Checked it's not falsy
              alt={pilot.name}
              fill
              style={{objectFit:"cover"}}
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="transform group-hover:scale-105 transition-transform duration-300"
              data-ai-hint={aiHint}
            />
          )}
        </div>
        <CardTitle className="font-headline text-xl truncate text-accent group-hover:text-primary transition-colors">
          {pilot.name}
        </CardTitle>
        <CardDescription className="text-xs text-muted-foreground flex items-center gap-2 flex-wrap">
          <span className="flex items-center gap-1">{speciesIcon(pilot.species)} {pilot.species}</span>
          <span className="flex items-center gap-1">{sexIcon(pilot.sex)} {pilot.sex || 'N/A'}</span>
          {pilot.pronouns && <span className="text-xs">({pilot.pronouns})</span>}
        </CardDescription>
      </CardHeader>
      <CardContent className="p-4 pt-0 flex-grow">
        <p className="text-xs text-muted-foreground/90 italic line-clamp-2">
          Trait: {pilot.pilotTrait}
        </p>
        {pilot.backstory && (
            <p className="text-xs text-muted-foreground/80 line-clamp-2 mt-2">
             {pilot.backstory}
            </p>
        )}
      </CardContent>
      <CardFooter className="p-4 pt-2">
        {onViewDetails && (
          <Button variant="outline" size="sm" onClick={() => onViewDetails(pilot)} className="border-accent text-accent hover:bg-accent hover:text-accent-foreground w-full">
            <Eye className="mr-2 h-4 w-4" /> View Details
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}

export const PilotCard = React.memo(PilotCardComponent);
