
"use client";

import { PageTitle } from '@/components/game/PageTitle';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { BookOpen, Bot, Sparkles } from 'lucide-react';
import Link from 'next/link';

export default function MechaLMPage() {
  return (
    <div className="space-y-12">
      <PageTitle
        title="The MechaLM Bible"
        subtitle="An all-encompassing guide to the MechaSoul Forge universe, powered by NotebookLM."
        icon={<BookOpen size={36} />}
      />

      <Card className="max-w-4xl mx-auto text-center bg-card/80 backdrop-blur-md shadow-2xl shadow-primary/30 border border-primary/40">
        <CardHeader>
          <Bot className="mx-auto h-20 w-20 text-primary animate-pulse" />
          <CardTitle className="font-headline text-5xl text-primary mt-4">Coming Soon</CardTitle>
          <CardDescription className="text-xl text-muted-foreground mt-2">
            NotebookLM Integration Point
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-foreground max-w-2xl mx-auto">
            This page is the designated home for "The MechaLM Bible." The content and interactive chatbot you create with Google's NotebookLM can be integrated here.
          </p>
          <div className="p-4 bg-muted/30 rounded-lg text-left">
              <h4 className="font-semibold text-lg flex items-center gap-2"><Sparkles className="text-accent" /> Developer Note</h4>
              <p className="text-sm text-muted-foreground mt-2">
                When you're ready, you can embed your NotebookLM-powered chatbot or display the exported content directly within this component. This serves as a clear starting point for that integration.
              </p>
          </div>
          <p className="text-sm text-muted-foreground pt-4">
            For now, explore other parts of the universe like the <Link href="/legacy" className="underline hover:text-primary">Legacy</Link> page.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
