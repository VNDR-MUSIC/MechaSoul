
"use client";

import { PageTitle } from '@/components/game/PageTitle';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle, Sparkles, Construction } from 'lucide-react';

export default function TestGeneratingPage() {
  return (
    <div className="space-y-8">
      <PageTitle 
        title="AI Generation Testbed - Offline" 
        subtitle="AI-powered generation features are currently disabled." 
        icon={<Construction size={36} />} 
      />

      <Alert variant="default" className="border-orange-500/50 bg-orange-500/10 text-orange-300">
        <AlertTriangle className="h-5 w-5 text-orange-400" />
        <AlertTitle className="font-semibold">AI Features Offline</AlertTitle>
        <AlertDescription>
          The AI-driven content generation functionalities, including Mecha design from prompts, Pilot creation, 
          and voice synthesis, have been temporarily disabled in this version of the application. 
          All "generation" will now produce predefined placeholder assets and data.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center"><Sparkles className="mr-2 h-6 w-6 text-muted-foreground"/>AI Generation Status</CardTitle>
          <CardDescription>Overview of AI-related functionalities.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            This page was previously used for testing direct AI generation APIs. 
            As AI integration has been removed, these tests are no longer applicable.
          </p>
          <ul className="list-disc list-inside text-muted-foreground space-y-1 pl-4">
            <li>Mecha Design Generation: <span className="font-semibold text-destructive">OFFLINE</span> (Using placeholders)</li>
            <li>Pilot Design Generation: <span className="font-semibold text-destructive">OFFLINE</span> (Using placeholders)</li>
            <li>Mecha Voice Line Synthesis: <span className="font-semibold text-destructive">OFFLINE</span></li>
            <li>Pilot Narrative Audio Synthesis: <span className="font-semibold text-destructive">OFFLINE</span></li>
            <li>Direct ElevenLabs TTS Test: <span className="font-semibold text-destructive">OFFLINE</span></li>
          </ul>
           <p className="text-muted-foreground pt-2">
            If you are a developer, you can re-enable these features by restoring the AI integration code in the
            Genkit flows, server actions, and related UI components.
          </p>
        </CardContent>
      </Card>

    </div>
  );
}
