
"use client";

import { useState } from 'react';
import { PageTitle } from '@/components/game/PageTitle';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { CheckCircle2, AlertTriangle, Radio, XCircle, Info, Settings, ToyBrick, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

type Status = 'fixed' | 'pending' | 'ok';

interface ChecklistItemProps {
  status: Status;
  title: string;
  description: string;
  isManual?: boolean;
  docLink?: string;
}

const ChecklistItem = ({ status, title, description, isManual = false, docLink }: ChecklistItemProps) => {
  const [isChecked, setIsChecked] = useState(false);

  const Icon = status === 'fixed' ? CheckCircle2 : status === 'pending' ? AlertTriangle : Radio;
  const colors = status === 'fixed' ? 'text-green-400' : status === 'pending' ? 'text-yellow-400' : 'text-blue-400';

  return (
    <div className="flex items-start gap-4 p-4 rounded-lg bg-card/80 border border-border/50">
      {isManual ? (
        <Checkbox id={title} checked={isChecked} onCheckedChange={(checked) => setIsChecked(checked as boolean)} className="mt-1" />
      ) : (
        <Icon className={cn("mt-1 h-5 w-5 flex-shrink-0", colors)} />
      )}
      <div className="flex-grow">
        <Label htmlFor={title} className={cn("font-semibold", isChecked && "line-through text-muted-foreground")}>
          {title}
        </Label>
        <p className="text-sm text-muted-foreground">{description}</p>
        {docLink && (
          <Button variant="link" asChild className="p-0 h-auto mt-1 text-xs">
            <a href={docLink} target="_blank" rel="noopener noreferrer">Learn More <ExternalLink className="ml-1 h-3 w-3" /></a>
          </Button>
        )}
      </div>
    </div>
  );
};

const issues = {
  critical: [
    {
      status: 'fixed',
      title: 'Missing Firebase Hosting Configuration',
      description: 'The firebase.json file was missing the "hosting" configuration required to deploy the app. This has been added automatically.',
    },
  ],
  high: [
    {
      status: 'fixed',
      title: 'Insecure Firestore Rules for Marketplace',
      description: 'The rules allowed any user to modify any marketplace listing. This has been fixed to restrict updates and deletes to the listing\'s original seller.',
    },
    {
      status: 'fixed',
      title: 'Missing Firebase Emulator Connection',
      description: 'The Firebase config file lacked logic to connect to local emulators during development. This has been added to prevent accidental writes to production data.',
    },
  ],
  medium: [
    {
      status: 'pending',
      title: 'Billing Not Enabled on Project',
      description: 'The project is likely on the Spark (free) plan. Extensions like "Resize Images" require upgrading to the Blaze (pay-as-you-go) plan. No charges will be incurred within the generous free tier.',
      isManual: true,
      docLink: 'https://firebase.google.com/pricing'
    },
    {
      status: 'pending',
      title: 'Add Firestore Indexes for Complex Queries',
      description: 'As the app grows, queries on the marketplace or leaderboards may become slow. Composite indexes should be created in Firestore for any compound queries to ensure performance.',
      isManual: true,
      docLink: 'https://firebase.google.com/docs/firestore/query-data/indexing'
    },
  ],
  low: [
     {
      status: 'ok',
      title: 'Cloud Function Cold Starts',
      description: 'The Genkit flows are deployed as Cloud Functions, which can have "cold starts." For lower-traffic apps, this is acceptable. For high-traffic, consider setting a minimum number of instances (requires Blaze plan).',
      isManual: true,
      docLink: 'https://firebase.google.com/docs/functions/manage-functions#min-max-instances'
    },
  ],
};

const recommendations = [
    {
      icon: <ToyBrick className="h-8 w-8 text-primary" />,
      title: 'Resize Images Extension',
      description: 'Automatically creates smaller thumbnails of uploaded Mecha/Pilot images. This will drastically improve gallery load times and reduce bandwidth costs.',
      reason: 'Top priority for performance.',
      docLink: 'https://firebase.google.com/products/extensions/storage-resize-images'
    },
    {
      icon: <XCircle className="h-8 w-8 text-primary" />,
      title: 'Delete User Data Extension',
      description: 'Automatically cleans up a user\'s Mechas, Pilots, and profile data from Firestore and Storage when they delete their Firebase account.',
      reason: 'Essential for user privacy and data management.',
      docLink: 'https://firebase.google.com/products/extensions/delete-user-data'
    },
];

export default function ReadinessPage() {
  return (
    <div className="space-y-12">
      <PageTitle
        title="Production Readiness Dashboard"
        subtitle="A retroactive analysis of your project's configuration and code. Critical issues have been fixed automatically."
        icon={<Settings size={36} />}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section className="space-y-6">
          <h2 className="font-headline text-2xl font-semibold flex items-center gap-2"><CheckCircle2 className="text-green-400" /> Issues Resolved</h2>
          <div className="space-y-4">
            {[...issues.critical, ...issues.high].map(item => <ChecklistItem key={item.title} {...item} />)}
          </div>

          <h2 className="font-headline text-2xl font-semibold flex items-center gap-2 pt-6"><AlertTriangle className="text-yellow-400" /> Action Required</h2>
          <div className="space-y-4">
            {[...issues.medium, ...issues.low].map(item => <ChecklistItem key={item.title} {...item} />)}
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="font-headline text-2xl font-semibold flex items-center gap-2"><Info className="text-blue-400" /> Recommendations</h2>
          <div className="space-y-4">
            {recommendations.map(rec => (
                <Card key={rec.title} className="bg-card/80 border-border/50">
                    <CardHeader className="flex flex-row items-start gap-4 space-y-0">
                        {rec.icon}
                        <div className="flex-grow">
                            <CardTitle>{rec.title}</CardTitle>
                            <CardDescription>{rec.reason}</CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground mb-4">{rec.description}</p>
                         <Button variant="outline" asChild size="sm">
                            <a href={rec.docLink} target="_blank" rel="noopener noreferrer">View Extension <ExternalLink className="ml-2 h-4 w-4" /></a>
                        </Button>
                    </CardContent>
                </Card>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
