
'use client';

import type { Pilot } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import Image from 'next/image';
import { UserCircle } from 'lucide-react';

interface RecentPilotsCardProps {
    pilots: Pilot[];
}

export function RecentPilotsCard({ pilots }: RecentPilotsCardProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><UserCircle /> Recent Pilots</CardTitle>
                <CardDescription>Last 5 pilots recruited.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
                {pilots.slice(0, 5).map(pilot => (
                    <div key={pilot.id} className="flex items-center gap-2 text-sm p-1 rounded-md hover:bg-muted/30">
                        <Image src={pilot.avatarUrl || '/default-avatar.png'} alt={pilot.name} width={32} height={40} className="rounded-sm object-cover w-8 h-10 pointer-events-none" data-ai-hint="pilot avatar" />
                        <div>
                            <p className="font-medium truncate">{pilot.name}</p>
                            <p className="text-xs text-muted-foreground">{pilot.species}</p>
                        </div>
                    </div>
                ))}
            </CardContent>
        </Card>
    );
}
