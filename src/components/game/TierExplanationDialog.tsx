
"use client";

import { DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Crown, Shield, Star } from 'lucide-react';

const tierInfo = [
    { name: 'Oni Class', points: '1,000+', icon: <Crown size={20} className="text-red-500" />, description: 'The pinnacle of achievement. Reserved for the most elite and valuable hangars.' },
    { name: 'Platinum', points: '500 - 999', icon: <Shield size={20} className="text-blue-400" />, description: 'A legendary pilot with a formidable collection of Mechas.' },
    { name: 'Gold', points: '250 - 499', icon: <Star size={20} className="text-yellow-400" />, description: 'A veteran player with a high-value hangar.' },
    { name: 'Silver', points: '100 - 249', icon: <Star size={20} className="text-gray-400" />, description: 'An accomplished pilot with a respectable collection.' },
    { name: 'Bronze', points: '0 - 99', icon: <Star size={20} className="text-yellow-600" />, description: 'A rising star beginning their journey in the HyperForge.' },
];

export const TierExplanationDialog = () => (
    <DialogContent>
        <DialogHeader>
            <DialogTitle className="font-headline text-2xl text-primary">Championship Tiers</DialogTitle>
            <DialogDescription>
                Your tier is determined by the total Market Value of all Mechas you own. Climb the ranks to prove your worth!
            </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 pt-4">
            {tierInfo.map((tier) => (
                <div key={tier.name} className="flex items-start gap-4">
                    <div className="p-2 bg-muted rounded-md">{tier.icon}</div>
                    <div>
                        <h4 className="font-semibold text-foreground">{tier.name}</h4>
                        <p className="text-sm text-muted-foreground"><span className="font-semibold">{tier.points} Points</span> - {tier.description}</p>
                    </div>
                </div>
            ))}
        </div>
    </DialogContent>
);
