
"use client";

import { useState, useTransition, useEffect } from 'react';
import { PageTitle } from '@/components/game/PageTitle';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, AlertTriangle, Sparkles, UserPlus, Bot, Volume2, PlayCircle, Headset, FileText } from 'lucide-react';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';

import {
  generateMechaDesign,
  generatePilot,
  generateVoiceLines as generateMechaVoiceLines,
  generatePilotVoiceLines,
  testElevenLabsTTS
} from '@/lib/actions';

import type {
  GenerateMechaBotInput,
  GenerateMechaBotOutput,
  PilotGenerationInput,
  PilotGenerationOutput,
  CustomVoiceLinesInput,
  CustomVoiceLinesOutput,
  PilotVoiceLinesInput,
  PilotVoiceLinesOutput,
  Species,
  TextToSpeechInput, 
  TextToSpeechOutput
} from '@/lib/types';
import { SpeciesEnum } from '@/lib/types';

export default function TestGeneratingPage() {
  const { toast } = useToast();

  // Mecha Design State
  const [mechaInputs, setMechaInputs] = useState<GenerateMechaBotInput>({ 
    designPrompt: "A futuristic samurai-inspired Mecha, predominantly crimson red with black accents. It features a sleek, angular helmet, energy katanas, and advanced thrusters for high mobility. GITS anime style.", 
    botName: 'Crimson Ronin' 
  });
  const [mechaResult, setMechaResult] = useState<GenerateMechaBotOutput | null>(null);
  const [isMechaLoading, startMechaTransition] = useTransition();
  const [mechaError, setMechaError] = useState<string | null>(null);

  // Pilot Design State
  const [pilotInputs, setPilotInputs] = useState<PilotGenerationInput>({ 
    pilotDescription: "A stoic female pilot with short silver hair, a cybernetic left eye that glows faintly blue. She wears a form-fitting black and grey flight suit with tactical gear. GITS anime style.", 
    pilotNameSuggestion: 'Seraph', 
    speciesPreference: 'Human' 
  });
  const [pilotResult, setPilotResult] = useState<PilotGenerationOutput | null>(null);
  const [isPilotLoading, startPilotTransition] = useTransition();
  const [pilotError, setPilotError] = useState<string | null>(null);

  // Mecha Voice State
  const [mechaVoiceInputs, setMechaVoiceInputs] = useState<CustomVoiceLinesInput>({ 
    mechaDescription: 'Crimson Ronin, a swift and deadly samurai Mecha known for its precision strikes.', 
    battleCrySuggestion: 'Blade of justice!' 
  });
  const [mechaVoiceResult, setMechaVoiceResult] = useState<CustomVoiceLinesOutput | null>(null);
  const [isMechaVoiceLoading, startMechaVoiceTransition] = useTransition();
  const [mechaVoiceError, setMechaVoiceError] = useState<string | null>(null);
  const [mechaAudioPlayer, setMechaAudioPlayer] = useState<HTMLAudioElement | null>(null);

  // Pilot Voice State
  const [pilotVoiceInputs, setPilotVoiceInputs] = useState<PilotVoiceLinesInput>({ 
    pilotName: 'Seraph', 
    pilotSpecies: 'Human', 
    pilotDescription: 'Seraph is a calm, collected, and highly skilled pilot, known for her tactical genius and unwavering resolve in battle.' 
  });
  const [pilotVoiceResult, setPilotVoiceResult] = useState<PilotVoiceLinesOutput | null>(null);
  const [isPilotVoiceLoading, startPilotVoiceTransition] = useTransition();
  const [pilotVoiceError, setPilotVoiceError] = useState<string | null>(null);
  const [pilotAudioPlayer, setPilotAudioPlayer] = useState<HTMLAudioElement | null>(null);

  // Direct ElevenLabs TTS State
  const [elevenLabsInputs, setElevenLabsInputs] = useState<TextToSpeechInput>({
    text: 'Hello, this is a test of the ElevenLabs API integration.',
    voiceId: 'pNInz6obpgDQGcFmaJgB', // Adam's voice ID
  });
  const [elevenLabsResult, setElevenLabsResult] = useState<TextToSpeechOutput | null>(null);
  const [isElevenLabsLoading, startElevenLabsTransition] = useTransition();
  const [elevenLabsError, setElevenLabsError] = useState<string | null>(null);
  const [directElevenLabsAudioPlayer, setDirectElevenLabsAudioPlayer] = useState<HTMLAudioElement | null>(null);
  
  useEffect(() => {
    return () => {
      mechaAudioPlayer?.pause();
      pilotAudioPlayer?.pause();
      directElevenLabsAudioPlayer?.pause();
    };
  }, [mechaAudioPlayer, pilotAudioPlayer, directElevenLabsAudioPlayer]);

  const handleTestMechaDesign = () => {
    setMechaResult(null);
    setMechaError(null);
    if (!mechaInputs.designPrompt) {
        setMechaError("Mecha design prompt is required.");
        return;
    }
    startMechaTransition(async () => {
      try {
        const result = await generateMechaDesign(mechaInputs);
        setMechaResult(result);
        toast({ title: "Mecha Design Test Successful", description: `Generated: ${result.botName}` });
      } catch (e) {
        setMechaError((e as Error).message);
        toast({ variant: "destructive", title: "Mecha Design Test Failed", description: (e as Error).message });
      }
    });
  };

  const handleTestPilotDesign = () => {
    setPilotResult(null);
    setPilotError(null);
    if (!pilotInputs.pilotDescription) {
        setPilotError("Pilot description is required.");
        return;
    }
    startPilotTransition(async () => {
      try {
        const result = await generatePilot(pilotInputs);
        setPilotResult(result);
        toast({ title: "Pilot Design Test Successful", description: `Generated: ${result.name}` });
      } catch (e) {
        setPilotError((e as Error).message);
        toast({ variant: "destructive", title: "Pilot Design Test Failed", description: (e as Error).message });
      }
    });
  };

  const handleTestMechaVoices = () => {
    setMechaVoiceResult(null);
    setMechaVoiceError(null);
    if (!mechaVoiceInputs.mechaDescription) {
        setMechaVoiceError("Mecha description for voice lines is required.");
        return;
    }
    startMechaVoiceTransition(async () => {
      try {
        const result = await generateMechaVoiceLines(mechaVoiceInputs);
        setMechaVoiceResult(result);
        toast({ title: "Mecha Voice Test Successful" });
      } catch (e) {
        setMechaVoiceError((e as Error).message);
        toast({ variant: "destructive", title: "Mecha Voice Test Failed", description: (e as Error).message });
      }
    });
  };
  
  const playAudio = (audioUrl: string | undefined, playerSetter: React.Dispatch<React.SetStateAction<HTMLAudioElement | null>>, existingPlayer: HTMLAudioElement | null) => {
    existingPlayer?.pause();
    if (audioUrl) {
      const newAudio = new Audio(audioUrl);
      playerSetter(newAudio);
      newAudio.play().catch(e => {
        console.error("Error playing audio:", e);
        toast({ variant: "destructive", title: "Audio Playback Error", description: (e as Error).message });
      });
    } else {
      toast({ title: "No Audio Data", description: "This voice line has no audio." });
    }
  };


  const handleTestPilotVoices = () => {
    setPilotVoiceResult(null);
    setPilotVoiceError(null);
     if (!pilotVoiceInputs.pilotName || !pilotVoiceInputs.pilotDescription) {
        setPilotVoiceError("Pilot name and description are required for voice lines.");
        return;
    }
    startPilotVoiceTransition(async () => {
      try {
        const result = await generatePilotVoiceLines(pilotVoiceInputs);
        setPilotVoiceResult(result);
        toast({ title: "Pilot Voice Test Successful" });
      } catch (e) {
        setPilotVoiceError((e as Error).message);
        toast({ variant: "destructive", title: "Pilot Voice Test Failed", description: (e as Error).message });
      }
    });
  };

  const handleTestDirectElevenLabs = () => {
    setElevenLabsResult(null);
    setElevenLabsError(null);
    if (!elevenLabsInputs.text) {
      setElevenLabsError("Text input is required for ElevenLabs test.");
      return;
    }
    startElevenLabsTransition(async () => {
      try {
        const result = await testElevenLabsTTS(elevenLabsInputs);
        setElevenLabsResult(result);
        toast({ title: "ElevenLabs Direct TTS Test Successful" });
      } catch (e) {
        setElevenLabsError((e as Error).message);
        toast({ variant: "destructive", title: "ElevenLabs Direct TTS Test Failed", description: (e as Error).message });
      }
    });
  };


  return (
    <div className="space-y-8">
      <PageTitle title="API Generation Tests" subtitle="Test individual AI generation functionalities." icon={<Sparkles size={36} />} />

      {/* Test Mecha Design Generation Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center"><Bot className="mr-2 h-6 w-6 text-primary"/>Test Mecha Design Generation</CardTitle>
          <CardDescription>Uses Google AI via Genkit for text and image.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="mechaDesignPrompt">Design Prompt</Label>
            <Textarea id="mechaDesignPrompt" placeholder="e.g., A sleek, dark blue mecha with glowing yellow accents..." value={mechaInputs.designPrompt} onChange={(e) => setMechaInputs(prev => ({ ...prev, designPrompt: e.target.value }))} />
          </div>
          <div>
            <Label htmlFor="mechaBotName">Mecha Name (Optional)</Label>
            <Input id="mechaBotName" placeholder="e.g., Nightshade" value={mechaInputs.botName || ''} onChange={(e) => setMechaInputs(prev => ({ ...prev, botName: e.target.value }))} />
          </div>
          <Button onClick={handleTestMechaDesign} disabled={isMechaLoading}>
            {isMechaLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Test Mecha Design
          </Button>
          {mechaError && <Alert variant="destructive"><AlertTriangle className="h-4 w-4" /><AlertTitle>Error</AlertTitle><AlertDescription>{mechaError}</AlertDescription></Alert>}
          {mechaResult && (
            <div className="mt-4 p-4 border rounded-md bg-muted/30">
              <h4 className="font-semibold text-lg">Result: {mechaResult.botName}</h4>
              <div className="aspect-[3/4] w-full max-w-xs mx-auto relative my-2 rounded-md overflow-hidden">
                <Image src={mechaResult.botImage || "https://placehold.co/300x400.png"} alt={mechaResult.botName} layout="fill" objectFit="cover" data-ai-hint="generated mecha" />
              </div>
              <p className="text-sm"><strong>Image URL/Data:</strong> <span className="break-all text-xs">{mechaResult.botImage.substring(0,100)}...</span></p>
              <p className="text-sm"><strong>Description:</strong> {mechaResult.description}</p>
              <p className="text-sm"><strong>Backstory:</strong> {mechaResult.backstory}</p>
              <p className="text-sm"><strong>Design Philosophy:</strong> {mechaResult.designPhilosophy}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Test Pilot Design Generation Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center"><UserPlus className="mr-2 h-6 w-6 text-accent"/>Test Pilot Design Generation</CardTitle>
          <CardDescription>Uses Google AI via Genkit for text and image.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="pilotDescription">Pilot Description</Label>
            <Textarea id="pilotDescription" placeholder="e.g., A mysterious pilot with cybernetic eyes..." value={pilotInputs.pilotDescription || ''} onChange={(e) => setPilotInputs(prev => ({ ...prev, pilotDescription: e.target.value }))} />
          </div>
          <div>
            <Label htmlFor="pilotNameSuggestion">Name Suggestion (Optional)</Label>
            <Input id="pilotNameSuggestion" placeholder="e.g., Cipher" value={pilotInputs.pilotNameSuggestion || ''} onChange={(e) => setPilotInputs(prev => ({ ...prev, pilotNameSuggestion: e.target.value }))} />
          </div>
          <div>
            <Label htmlFor="pilotSpeciesPreference">Species Preference</Label>
            <Select value={pilotInputs.speciesPreference} onValueChange={(value) => setPilotInputs(prev => ({ ...prev, speciesPreference: value as Species | 'Any' }))}>
              <SelectTrigger id="pilotSpeciesPreference"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Any">Any</SelectItem>
                {SpeciesEnum.options.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <Button onClick={handleTestPilotDesign} disabled={isPilotLoading}>
            {isPilotLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Test Pilot Design
          </Button>
          {pilotError && <Alert variant="destructive"><AlertTriangle className="h-4 w-4" /><AlertTitle>Error</AlertTitle><AlertDescription>{pilotError}</AlertDescription></Alert>}
          {pilotResult && (
            <div className="mt-4 p-4 border rounded-md bg-muted/30">
              <h4 className="font-semibold text-lg">Result: {pilotResult.name}</h4>
              <div className="aspect-[3/4] w-full max-w-xs mx-auto relative my-2 rounded-md overflow-hidden">
                <Image src={pilotResult.avatarUrl || "https://placehold.co/300x375.png"} alt={pilotResult.name} layout="fill" objectFit="cover" data-ai-hint="generated pilot" />
              </div>
              <p className="text-sm"><strong>Image URL/Data:</strong> <span className="break-all text-xs">{pilotResult.avatarUrl?.substring(0,100)}...</span></p>
              <p className="text-sm"><strong>Species:</strong> {pilotResult.species}</p>
              <p className="text-sm"><strong>Pronouns:</strong> {pilotResult.pronouns}</p>
              <p className="text-sm"><strong>Trait:</strong> {pilotResult.pilotTrait}</p>
              <p className="text-sm"><strong>Backstory:</strong> {pilotResult.backstory}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Test Mecha Voice Lines Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center"><Volume2 className="mr-2 h-6 w-6 text-primary"/>Test Mecha Voice Lines</CardTitle>
          <CardDescription>Uses Google AI for text scripts, ElevenLabs for audio. Includes weapon sound vocalization.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="mechaVoiceDescription">Mecha Description (for voice context)</Label>
            <Textarea id="mechaVoiceDescription" placeholder="e.g., A towering colossus with a deep, booming voice..." value={mechaVoiceInputs.mechaDescription} onChange={(e) => setMechaVoiceInputs(prev => ({ ...prev, mechaDescription: e.target.value }))} />
          </div>
          <div>
            <Label htmlFor="mechaBattleCrySuggestion">Battle Cry Suggestion (Optional)</Label>
            <Input id="mechaBattleCrySuggestion" placeholder="e.g., For honor!" value={mechaVoiceInputs.battleCrySuggestion || ''} onChange={(e) => setMechaVoiceInputs(prev => ({ ...prev, battleCrySuggestion: e.target.value }))} />
          </div>
          <Button onClick={handleTestMechaVoices} disabled={isMechaVoiceLoading}>
            {isMechaVoiceLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Test Mecha Voices
          </Button>
          {mechaVoiceError && <Alert variant="destructive"><AlertTriangle className="h-4 w-4" /><AlertTitle>Error</AlertTitle><AlertDescription>{mechaVoiceError}</AlertDescription></Alert>}
          {mechaVoiceResult && (
            <div className="mt-4 p-4 border rounded-md bg-muted/30 space-y-2">
              <h4 className="font-semibold text-lg">Voice Line Results:</h4>
              {mechaVoiceResult.battleCryAudioUrl && (
                <div className="flex items-center justify-between text-sm">
                    <span>Battle Cry:</span>
                    <Button variant="outline" size="sm" onClick={() => playAudio(mechaVoiceResult.battleCryAudioUrl, setMechaAudioPlayer, mechaAudioPlayer)}><PlayCircle className="mr-1 h-4 w-4" /> Play</Button>
                </div>
              )}
              {mechaVoiceResult.weaponSoundAudioUrl && (
                <div className="flex items-center justify-between text-sm">
                    <span>Weapon Sound (<span className="italic text-xs">{mechaVoiceResult.weaponSoundVocalizationText}</span>):</span>
                    <Button variant="outline" size="sm" onClick={() => playAudio(mechaVoiceResult.weaponSoundAudioUrl, setMechaAudioPlayer, mechaAudioPlayer)}><PlayCircle className="mr-1 h-4 w-4" /> Play</Button>
                </div>
              )}
              {mechaVoiceResult.voiceLineOnHitAudioUrl && (
                <div className="flex items-center justify-between text-sm">
                    <span>On Hit Line:</span>
                    <Button variant="outline" size="sm" onClick={() => playAudio(mechaVoiceResult.voiceLineOnHitAudioUrl, setMechaAudioPlayer, mechaAudioPlayer)}><PlayCircle className="mr-1 h-4 w-4" /> Play</Button>
                </div>
              )}
               {mechaVoiceResult.voiceLineOnMissAudioUrl && (
                <div className="flex items-center justify-between text-sm">
                    <span>On Miss Line:</span>
                    <Button variant="outline" size="sm" onClick={() => playAudio(mechaVoiceResult.voiceLineOnMissAudioUrl, setMechaAudioPlayer, mechaAudioPlayer)}><PlayCircle className="mr-1 h-4 w-4" /> Play</Button>
                </div>
              )}
              {mechaVoiceResult.voiceLineOnDefendAudioUrl && (
                <div className="flex items-center justify-between text-sm">
                    <span>On Defend Line:</span>
                    <Button variant="outline" size="sm" onClick={() => playAudio(mechaVoiceResult.voiceLineOnDefendAudioUrl, setMechaAudioPlayer, mechaAudioPlayer)}><PlayCircle className="mr-1 h-4 w-4" /> Play</Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Test Pilot Voice Lines Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center"><Volume2 className="mr-2 h-6 w-6 text-accent"/>Test Pilot Narrative Audio</CardTitle>
          <CardDescription>Uses Google AI for text script (narrative), ElevenLabs for audio.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="pilotVoiceName">Pilot Name</Label>
            <Input id="pilotVoiceName" placeholder="e.g., Commander Rex" value={pilotVoiceInputs.pilotName} onChange={(e) => setPilotVoiceInputs(prev => ({ ...prev, pilotName: e.target.value }))} />
          </div>
           <div>
            <Label htmlFor="pilotVoiceSpecies">Pilot Species</Label>
            <Select value={pilotVoiceInputs.pilotSpecies} onValueChange={(value) => setPilotVoiceInputs(prev => ({...prev, pilotSpecies: value as Species}))}>
                <SelectTrigger id="pilotVoiceSpecies"><SelectValue/></SelectTrigger>
                <SelectContent>
                    {SpeciesEnum.options.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="pilotVoiceDescription">Pilot Description (for voice context)</Label>
            <Textarea id="pilotVoiceDescription" placeholder="e.g., A calm and collected leader..." value={pilotVoiceInputs.pilotDescription} onChange={(e) => setPilotVoiceInputs(prev => ({ ...prev, pilotDescription: e.target.value }))} />
          </div>
          <Button onClick={handleTestPilotVoices} disabled={isPilotVoiceLoading}>
            {isPilotVoiceLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Test Pilot Narrative
          </Button>
          {pilotVoiceError && <Alert variant="destructive"><AlertTriangle className="h-4 w-4" /><AlertTitle>Error</AlertTitle><AlertDescription>{pilotVoiceError}</AlertDescription></Alert>}
          {pilotVoiceResult && (
            <div className="mt-4 p-4 border rounded-md bg-muted/30 space-y-2">
              <h4 className="font-semibold text-lg">Narrative Audio Result:</h4>
              {pilotVoiceResult.pilotNarrativeAudioUrl && (
                <div className="flex items-center justify-between text-sm">
                  <span>Pilot Narrative Audio:</span>
                  <Button variant="outline" size="sm" onClick={() => playAudio(pilotVoiceResult.pilotNarrativeAudioUrl, setPilotAudioPlayer, pilotAudioPlayer)}><PlayCircle className="mr-1 h-4 w-4" /> Play</Button>
                </div>
              )}
              {pilotVoiceResult.commsEffectDescription && (
                <p className="text-sm"><strong>Comms Effect Description:</strong> {pilotVoiceResult.commsEffectDescription}</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Direct ElevenLabs TTS Test Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center"><Headset className="mr-2 h-6 w-6 text-pink-500"/>Direct ElevenLabs Text-to-Speech Test</CardTitle>
          <CardDescription>Synthesizes text directly using ElevenLabs API.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="elevenLabsText">Text to Synthesize</Label>
            <Textarea id="elevenLabsText" placeholder="Enter text to convert to speech..." value={elevenLabsInputs.text} onChange={(e) => setElevenLabsInputs(prev => ({ ...prev, text: e.target.value }))} />
          </div>
          <div>
            <Label htmlFor="elevenLabsVoiceId">ElevenLabs Voice ID (Optional)</Label>
            <Input id="elevenLabsVoiceId" placeholder="Default: pNInz6obpgDQGcFmaJgB (Adam)" value={elevenLabsInputs.voiceId || ''} onChange={(e) => setElevenLabsInputs(prev => ({ ...prev, voiceId: e.target.value }))} />
            <p className="text-xs text-muted-foreground mt-1">Find voice IDs on the ElevenLabs website. Example: 'pNInz6obpgDQGcFmaJgB' for Adam.</p>
          </div>
          <Button onClick={handleTestDirectElevenLabs} disabled={isElevenLabsLoading}>
            {isElevenLabsLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Test ElevenLabs TTS
          </Button>
          {elevenLabsError && <Alert variant="destructive"><AlertTriangle className="h-4 w-4" /><AlertTitle>Error</AlertTitle><AlertDescription>{elevenLabsError}</AlertDescription></Alert>}
          {elevenLabsResult && elevenLabsResult.audioDataUri && (
            <div className="mt-4 p-4 border rounded-md bg-muted/30 space-y-2">
              <h4 className="font-semibold text-lg">Synthesized Audio:</h4>
              <audio controls src={elevenLabsResult.audioDataUri} className="w-full">
                Your browser does not support the audio element.
              </audio>
               <Button variant="outline" size="sm" onClick={() => playAudio(elevenLabsResult.audioDataUri, setDirectElevenLabsAudioPlayer, directElevenLabsAudioPlayer)} className="mt-2">
                <PlayCircle className="mr-1 h-4 w-4" /> Replay with custom player
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

    </div>
  );
}
