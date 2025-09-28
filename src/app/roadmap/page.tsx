
"use client";

import { PageTitle } from '@/components/game/PageTitle';
import { Map, Milestone, FlaskConical, Users, ShieldCheck, Gamepad2, Handshake, Landmark, Rocket, Award, History as HistoryIcon, Trophy, Gavel, MessageSquare, Gift } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { MechaCard } from '@/components/game/MechaCard';
import type { Mecha } from '@/lib/types';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

const timelineEvents = [
  {
    phase: "Phase 1: Foundation & Forge (Live)",
    icon: Rocket,
    color: "text-green-400",
    description: "Core platform launch with foundational features.",
    features: [
      { name: "AI Mecha & Pilot Forge", status: "complete", icon: FlaskConical },
      { name: "VSD Lite Economy", status: "complete", icon: Gamepad2 },
      { name: "Public Marketplace", status: "complete", icon: Handshake },
      { name: "Championship Leaderboard", status: "complete", icon: Trophy },
      { name: "Super Admin Dashboard", status: "complete", icon: Users },
      { name: "P2P Trading System", status: "complete", icon: Handshake },
    ],
  },
  {
    phase: "Phase 2: Lore & Engagement (Live)",
    icon: HistoryIcon,
    color: "text-blue-400",
    description: "Expanding the universe and community interaction.",
    features: [
      { name: "The HyperForge Legacy Storyline", status: "complete", icon: Award },
      { name: "AI Game Master Chatbot (Symbi)", status: "complete", icon: Users },
      { name: "Referral & Reward System", status: "complete", icon: Handshake },
      { name: "Daily Bounty System", status: "complete", icon: Gift },
      { name: "Trade Offer Notes/Messaging", status: "complete", icon: MessageSquare },
      { name: "Pilot & Mecha Bond System", status: "inprogress", icon: Handshake },
    ],
  },
  {
    phase: "Phase 3: Live Gameplay & Economy",
    icon: Gamepad2,
    color: "text-purple-400",
    description: "Introducing real-time interaction and deeper economic systems.",
    features: [
      { name: "On-Chain VSD Token & Mecha NFT Integration", status: "planned", icon: Landmark },
      { name: "Auction House (Beta)", status: "planned", icon: Gavel },
      { name: "Live PvP Battle Hub (POC)", status: "planned", icon: Gamepad2 },
      { name: "Player-Driven Bounties & Missions", status: "planned", icon: Gamepad2 },
      { name: "Live Event Tournaments", status: "planned", icon: Trophy },
      { name: "NFT Minting", status: "planned", icon: ShieldCheck },
    ],
  },
  {
    phase: "Phase 4: Decentralization & Governance",
    icon: Landmark,
    color: "text-yellow-400",
    description: "Handing over the keys to the community.",
    features: [
      { name: "MechaSoul DAO Launch", status: "planned", icon: Landmark },
      { name: "Community Treasury & Governance", status: "planned", icon: Landmark },
      { name: "Third-Party Developer SDK", status: "planned", icon: Users },
      { name: "Interoperable Mecha NFTs", status: "planned", icon: ShieldCheck },
    ],
  },
];


const StatusBadge = ({ status }: { status: 'complete' | 'inprogress' | 'planned' }) => {
  return (
    <span
      className={cn(
        "text-xs font-medium px-2 py-0.5 rounded-full",
        status === 'complete' && 'bg-green-500/20 text-green-300',
        status === 'inprogress' && 'bg-yellow-500/20 text-yellow-300 animate-pulse',
        status === 'planned' && 'bg-gray-500/20 text-gray-300'
      )}
    >
      {status === 'complete' ? 'Live' : status === 'inprogress' ? 'In Progress' : 'Planned'}
    </span>
  );
};


export default function RoadmapPage() {
  const router = useRouter();

  return (
    <div className="space-y-12">
      <PageTitle
        title="MechaSoul Roadmap"
        subtitle="Our journey from the initial spark of the HyperForge to a fully decentralized universe."
        icon={<Map size={36} />}
      />

      <div className="relative pl-8 md:pl-10 after:absolute after:inset-y-0 after:left-4 after:w-0.5 after:bg-border/50">
        {timelineEvents.map((event, index) => (
          <div key={index} className="relative pl-8 py-6">
            <div className="absolute left-[-21px] top-[calc(1.5rem+4px)] md:top-[calc(1.5rem+6px)] -translate-y-1/2 w-10 h-10 rounded-full bg-background border-4 border-primary flex items-center justify-center">
              <event.icon className={cn("w-5 h-5", event.color)} />
            </div>
            <div className="relative p-6 rounded-lg bg-gradient-to-br from-primary/10 to-accent/10 border border-border/30">
              <h2 className="font-headline text-2xl md:text-3xl font-semibold">{event.phase}</h2>
              <p className="text-muted-foreground mt-1 mb-4">{event.description}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {event.features.map((feature) => (
                  <Card key={feature.name} className="bg-card/70 backdrop-blur-sm p-4 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <feature.icon className="h-5 w-5 text-accent flex-shrink-0" />
                        <span className="font-medium text-sm">{feature.name}</span>
                      </div>
                    <StatusBadge status={feature.status} />
                  </Card>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
      
       <div className="text-center py-8 my-8 bg-card/30 backdrop-blur-sm rounded-lg shadow-xl">
          <Rocket size={48} className="text-primary mx-auto mb-4 animate-pulse" />
          <h2 className="font-headline text-3xl font-semibold mb-2 text-primary">The Future is Forged Together</h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            This roadmap is a living document, guided by technological advancements and community feedback. Join us on this journey as we build the future of competitive digital ownership and strategic gameplay.
          </p>
        </div>

    </div>
  );
}
