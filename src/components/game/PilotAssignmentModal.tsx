
"use client";

import { useState, useEffect } from 'react';
import type { Pilot, Mecha } from '@/lib/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import Image from 'next/image';
import { UserCircle, Sparkles, X, Users2, Brain, Binary, UserSquare2, VenetianMask, Check, Clock, UserPlus } from 'lucide-react';
import { ImagePlaceholder } from './ImagePlaceholder';
import { cn, getStatBoostText, isPilotOnCooldown } from '@/lib/utils';
import { formatDistanceToNowStrict } from 'date-fns';
import { useAuth } from '@/contexts/AuthContext';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';

const PILOT_COLLECTION_NAME = 'mechasoulv1p_db_pilots';
const ALL_PILOTS_STORAGE_KEY = 'mechasoul_allPilots';


interface PilotAssignmentModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  targetMecha: Mecha;
  onAssignPilot: (pilot: Pilot) => void;
}

const ensurePilotDataIntegrity = (pilot: Pilot): Pilot => {
  return {
    ...pilot,
    boostType: pilot.boostType || 'None',
    boostAmount: pilot.boostAmount || 0,
    assignedMechaId: pilot.assignedMechaId || null,
    lastPilotedTimestamp: pilot.lastPilotedTimestamp || null,
    lastPilotedMechaId: pilot.lastPilotedMechaId || null,
  };
};

export function PilotAssignmentModal({ isOpen, onOpenChange, targetMecha, onAssignPilot }: PilotAssignmentModalProps) {
  const [availablePilots, setAvailablePilots] = useState<Pilot[]>([]);
  const [selectedPilot, setSelectedPilot] = useState<Pilot | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    const fetchAndFilterPilots = async () => {
      if (isOpen && user && db) {
        try {
          const pilotsQuery = query(collection(db, PILOT_COLLECTION_NAME), where("userId", "==", user.uid));
          const querySnapshot = await getDocs(pilotsQuery);
          const allPilots = querySnapshot.docs.map(doc => ensurePilotDataIntegrity({ id: doc.id, ...doc.data() } as Pilot));
          
          localStorage.setItem(ALL_PILOTS_STORAGE_KEY, JSON.stringify(allPilots));
          
          const filteredPilots = allPilots.filter(pilot => {
            const { onCooldown } = isPilotOnCooldown(pilot, targetMecha.id);
            // Available if not assigned, OR assigned to this mecha, OR not on cooldown for another mecha
            return !pilot.assignedMechaId || pilot.assignedMechaId === targetMecha.id || !onCooldown;
          });
          setAvailablePilots(filteredPilots);

        } catch (error) {
          console.error("Error fetching pilots for assignment modal:", error);
        }
        
        setSelectedPilot(null); // Reset selection when modal opens
      }
    };
    
    fetchAndFilterPilots();

  }, [isOpen, targetMecha.id, user]);

  const handleSelectPilot = (pilot: Pilot) => {
    const { onCooldown, cooldownEnds } = isPilotOnCooldown(pilot, targetMecha.id);
    if (onCooldown) {
        alert(`This pilot is on assignment cooldown for a different Mecha. Available in ${formatDistanceToNowStrict(cooldownEnds!, { addSuffix: true })}.`);
        return;
    }
    setSelectedPilot(pilot);
  };

  const handleConfirmAssignment = () => {
    if (selectedPilot) {
      onAssignPilot(selectedPilot);
    }
  };

  const speciesIcon = (species: Pilot['species']) => {
    switch(species) {
      case 'Human': return <Users2 size={14} className="text-blue-400" />;
      case 'Alien Humanoid': return <Brain size={14} className="text-green-400" />;
      case 'AI Construct': return <Binary size={14} className="text-purple-400" />;
      default: return <UserCircle size={14} />;
    }
  };

  const sexIcon = (sex?: Pilot['sex']) => {
    switch(sex) {
      case 'Male': return <UserSquare2 size={12} className="text-sky-400" />;
      case 'Female': return <UserSquare2 size={12} className="text-pink-400" />;
      case 'Non-binary': return <VenetianMask size={12} className="text-teal-400" />;
      case 'Unspecified': return <UserCircle size={12} className="text-gray-400" />;
      default: return <UserCircle size={12} />;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl bg-card text-card-foreground p-0 flex flex-col max-h-[90vh]">
        <DialogHeader className="p-6 pb-4 border-b">
          <DialogTitle className="font-headline text-2xl flex items-center">
            <UserPlus className="mr-2 h-6 w-6 text-primary" /> Assign Pilot to {targetMecha.name}
          </DialogTitle>
          <DialogDescription>
            Select an available pilot from your roster. Pilots on cooldown for other Mechas cannot be assigned.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="flex-grow p-6">
          {availablePilots.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No available pilots found. Recruit new pilots at the Forge or wait for cooldowns to expire.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {availablePilots.map((pilot) => {
                const pilotSpeciesHint = (pilot.species || 'unknown').toLowerCase().split(' ')[0];
                const pilotSexHint = (pilot.sex || 'unknown').toLowerCase();
                const aiHint = `${pilotSpeciesHint} ${pilotSexHint} pilot GITS anime`;
                const shouldUsePlaceholder = !pilot.avatarUrl || pilot.avatarUrl.includes('placehold.co');
                const { onCooldown, cooldownEnds } = isPilotOnCooldown(pilot, targetMecha.id);
                const isCurrentlyAssignedToThisMecha = pilot.assignedMechaId === targetMecha.id;

                return (
                  <Card
                    key={pilot.id}
                    onClick={() => !onCooldown || isCurrentlyAssignedToThisMecha ? handleSelectPilot(pilot) : null}
                    className={cn(
                      "cursor-pointer hover:shadow-primary/30 transition-shadow relative overflow-hidden",
                      selectedPilot?.id === pilot.id && "ring-2 ring-primary shadow-primary/40",
                      onCooldown && !isCurrentlyAssignedToThisMecha && "opacity-60 cursor-not-allowed",
                      isCurrentlyAssignedToThisMecha && "ring-2 ring-green-500/70"
                    )}
                  >
                    {onCooldown && !isCurrentlyAssignedToThisMecha && cooldownEnds && (
                        <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center z-10 p-2 text-center">
                            <Clock size={24} className="text-yellow-400 mb-1"/>
                            <p className="text-xs text-yellow-300">Cooldown</p>
                            <p className="text-[0.65rem] text-yellow-200">Available in {formatDistanceToNowStrict(cooldownEnds, { addSuffix: false })}</p>
                        </div>
                    )}
                    {isCurrentlyAssignedToThisMecha && (
                        <div className="absolute top-1 right-1 bg-green-500 text-white p-1 rounded-bl-md rounded-tr-sm z-10">
                            <Check size={12} />
                        </div>
                    )}
                    <CardHeader className="p-3">
                      <div className="aspect-[3/4] relative rounded-md overflow-hidden mb-2">
                        {shouldUsePlaceholder ? (
                          <ImagePlaceholder iconType="pilot" dataAiHint={aiHint} />
                        ) : (
                          <Image src={pilot.avatarUrl!} alt={pilot.name} fill style={{objectFit:"cover"}} sizes="150px" data-ai-hint={aiHint} />
                        )}
                      </div>
                      <CardTitle className="text-sm font-semibold truncate">{pilot.name}</CardTitle>
                      <CardDescription className="text-xs text-muted-foreground flex items-center gap-1 flex-wrap">
                        <span className="flex items-center gap-0.5">{speciesIcon(pilot.species)} {pilot.species}</span>
                         <span className="flex items-center gap-0.5">{sexIcon(pilot.sex)} {pilot.sex}</span>
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="p-3 pt-0">
                      <p className="text-xs text-muted-foreground/80 italic line-clamp-2 mb-1">"{pilot.pilotTrait}"</p>
                      <p className="text-xs font-medium text-accent">{getStatBoostText(pilot)}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </ScrollArea>

        <DialogFooter className="p-6 bg-background/50 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            <X className="mr-2 h-4 w-4" /> Cancel
          </Button>
          <Button onClick={handleConfirmAssignment} disabled={!selectedPilot || (isPilotOnCooldown(selectedPilot, targetMecha.id).onCooldown && selectedPilot.assignedMechaId !== targetMecha.id)}>
            <UserCircle className="mr-2 h-4 w-4" /> Assign Selected Pilot
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
