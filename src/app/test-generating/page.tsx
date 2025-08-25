

"use client";

import { useState, useTransition } from 'react';
import { PageTitle } from '@/components/game/PageTitle';
import { Card, CardContent, CardHeader, CardTitle, CardDescription }
from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle, Sparkles, FlaskConical, Loader2, Volume2, PlayCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectGroup, SelectLabel } from '@/components/ui/select';
import { ImagePlaceholder } from '@/components/game/ImagePlaceholder';


// Import AI actions
import { 
  generateMechaDesign,
  generatePilot,
  generateVoiceLines as generateMechaVoiceLines,
  generatePilotVoiceLines,
  testGoogleTTS
} from '@/lib/actions';

import type { 
    GenerateMechaBotInput, 
    GenerateMechaBotOutput,
    PilotGenerationInput,
    PilotGenerationOutput,
    PilotVoiceLinesInput,
    PilotVoiceLinesOutput,
    TextToSpeechInput,
    TextToSpeechOutput,
    Species,
    PilotSex,
    CustomVoiceLinesInput,
    CustomVoiceLinesOutput
} from '@/lib/types';

// Re-define enums locally for Zod-like validation in components if needed, or just for dropdown options
const SpeciesEnumOptions = ['Human', 'Alien Humanoid', 'AI Construct'] as const;
const PilotSexEnumOptions = ['Male', 'Female', 'Non-binary', 'Unspecified'] as const;

const googleVoiceOptions = {
    "English (US) - Female": ["Jadis", "Keres", "Hesper"],
    "English (US) - Male": ["Iapetus", "Enceladus", "Hyperion"],
    "English (US) - Neutral": ["Algenib", "Borealis", "Capella"],
    "English (GB) - Female": ["Eris", "Elara", "Io"],
    "English (GB) - Male": ["Callisto", "Europa", "Ganymede"],
    "English (AU) - Female": ["Amalthea", "Rhea"],
    "English (AU) - Male": ["Titan", "Triton"],
};


export default function TestGeneratingPage() {
  const [isLoading, startTransition] = useTransition();
  const { toast } = useToast();
  const [results, setResults] = useState<any>(null);
  const [audioPlayer, setAudioPlayer] = useState<HTMLAudioElement | null>(null);

  // State for inputs
  const [mechaPrompt, setMechaPrompt] = useState("A sleek, agile Mecha with energy wings and a plasma rifle, dark blue and silver color scheme.");
  const [mechaName, setMechaName] = useState("Nightwing");
  
  const [pilotDesc, setPilotDesc] = useState("A calm and collected ace pilot, expert in long-range combat.");
  const [pilotName, setPilotName] = useState("Seraph");
  const [pilotSpecies, setPilotSpecies] = useState<Species | 'Any'>("Human");
  const [pilotSexPref, setPilotSexPref] = useState<PilotSex | 'Any'>("Any");


  const [ttsText, setTtsText] = useState("Hello from the MechaSoul Forge!");
  const [ttsVoice, setTtsVoice] = useState("Algenib"); // Default: Google's Algenib

  const playAudio = (audioUrl?: string) => {
    if (audioPlayer) audioPlayer.pause();
    if (audioUrl && audioUrl.startsWith('data:audio')) {
      const newAudio = new Audio(audioUrl);
      setAudioPlayer(newAudio);
      newAudio.play().catch(e => toast({ variant: "destructive", title: "Playback Error", description: (e as Error).message }));
    } else if (audioUrl) {
       toast({ variant: "destructive", title: "Invalid Audio", description: "Received URL is not playable audio data." });
    } else {
      toast({ variant: "default", title: "No Audio", description: "No audio data to play." });
    }
  };

  const handleTest = async (testFn: () => Promise<any>, testName: string) => {
    startTransition(async () => {
      setResults(`Running ${testName}...`);
      try {
        const result = await testFn();
        setResults({ testName, data: result });
        toast({ title: `${testName} Successful`, description: "Check results below." });
      } catch (error) {
        setResults({ testName, error: (error as Error).message });
        toast({ variant: "destructive", title: `${testName} Failed`, description: (error as Error).message });
      }
    });
  };


  return (
    <div className="space-y-8">
      <PageTitle 
        title="AI Generation Testbed" 
        subtitle="Test various AI generation functionalities directly." 
        icon={<FlaskConical size={36} />} 
      />

      <Alert variant="default" className="border-green-500/50 bg-green-500/10 text-green-300">
        <Sparkles className="h-5 w-5 text-green-400" />
        <AlertTitle className="font-semibold">AI Features Online</AlertTitle>
        <AlertDescription>
          AI-driven content generation functionalities are active. Use the controls below to test them.
        </AlertDescription>
      </Alert>

      {/* Test Mecha Design */}
      <Card>
        <CardHeader>
          <CardTitle>Test Mecha Design & Image Generation</CardTitle>
          <CardDescription>Generates Mecha details and image.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="mechaNameTest">Mecha Name (Optional)</Label>
            <Input id="mechaNameTest" value={mechaName} onChange={(e) => setMechaName(e.target.value)} placeholder="e.g., Crimson Fury" />
          </div>
          <div>
            <Label htmlFor="mechaPromptTest">Design Prompt</Label>
            <Textarea id="mechaPromptTest" value={mechaPrompt} onChange={(e) => setMechaPrompt(e.target.value)} placeholder="Describe your Mecha..." />
          </div>
          <Button onClick={() => handleTest(() => generateMechaDesign({ designPrompt: mechaPrompt, botName: mechaName }), "Mecha Design")} disabled={isLoading}>
            {isLoading ? <Loader2 className="animate-spin" /> : "Run Mecha Test"}
          </Button>
        </CardContent>
      </Card>
      
      {/* Test Mecha Voice Lines */}
      <Card>
        <CardHeader>
          <CardTitle>Test Mecha Weapon SFX Audio</CardTitle>
          <CardDescription>Generates text and audio for a Mecha's weapon sound.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button 
            onClick={() => handleTest(async () => {
                const mechaData = (results?.testName === "Mecha Design" && results.data) ? results.data as GenerateMechaBotOutput : { name: "TestMecha", description: "A generic test mecha with a big laser."};
                return generateMechaVoiceLines({ mechaName: mechaData.botName, mechaDescription: mechaData.description });
            }, "Mecha SFX Audio")} 
            disabled={isLoading}
          >
             {isLoading ? <Loader2 className="animate-spin" /> : "Run Mecha SFX Test"}
          </Button>
           <p className="text-xs text-muted-foreground">Uses details from "Test Mecha Design" if run previously, or default.</p>
        </CardContent>
      </Card>


      {/* Test Pilot Design */}
      <Card>
        <CardHeader>
          <CardTitle>Test Pilot Design & Avatar Generation</CardTitle>
          <CardDescription>Generates Pilot details and avatar image.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
           <div>
            <Label htmlFor="pilotNameTest">Pilot Name (Optional)</Label>
            <Input id="pilotNameTest" value={pilotName} onChange={(e) => setPilotName(e.target.value)} placeholder="e.g., Commander Rex" />
          </div>
          <div>
            <Label htmlFor="pilotDescTest">Pilot Description</Label>
            <Textarea id="pilotDescTest" value={pilotDesc} onChange={(e) => setPilotDesc(e.target.value)} placeholder="Describe the pilot..." />
          </div>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div>
                <Label htmlFor="pilotSpeciesTest">Species Preference</Label>
                <Select id="pilotSpeciesTest" value={pilotSpecies} onValueChange={(value) => setPilotSpecies(value as Species | 'Any')}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="Any">Any</SelectItem>
                        {SpeciesEnumOptions.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                </Select>
             </div>
             <div>
                <Label htmlFor="pilotSexTest">Sex/Gender Preference</Label>
                <Select id="pilotSexTest" value={pilotSexPref} onValueChange={(value) => setPilotSexPref(value as PilotSex | 'Any')}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="Any">Any</SelectItem>
                        {PilotSexEnumOptions.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                </Select>
             </div>
           </div>
          <Button onClick={() => handleTest(() => generatePilot({ pilotDescription: pilotDesc, pilotNameSuggestion: pilotName, speciesPreference: pilotSpecies, sexPreference: pilotSexPref }), "Pilot Design")} disabled={isLoading}>
             {isLoading ? <Loader2 className="animate-spin" /> : "Run Pilot Test"}
          </Button>
        </CardContent>
      </Card>
      
      {/* Test Pilot Voice Lines */}
      <Card>
        <CardHeader>
          <CardTitle>Test Pilot Narrative Audio Generation</CardTitle>
          <CardDescription>Generates text and audio for Pilot narrative using Pilot details.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button 
            onClick={() => handleTest(async () => {
                const pilotData = (results?.testName === "Pilot Design" && results.data) ? results.data as PilotGenerationOutput : { name: "TestPilot", species: "Human" as Species, sex: "Unspecified" as PilotSex, description: "A generic test pilot."};
                return generatePilotVoiceLines({ pilotName: pilotData.name, pilotSpecies: pilotData.species, pilotSex: pilotData.sex, pilotDescription: pilotData.backstory || pilotData.description || "A pilot." });
            }, "Pilot Narrative Audio")} 
            disabled={isLoading}
          >
             {isLoading ? <Loader2 className="animate-spin" /> : "Run Pilot Narrative Test"}
          </Button>
           <p className="text-xs text-muted-foreground">Uses details from "Test Pilot Design" if run previously, or default.</p>
        </CardContent>
      </Card>

      {/* Test Google TTS */}
      <Card>
        <CardHeader>
          <CardTitle>Test Google TTS Directly</CardTitle>
          <CardDescription>Synthesizes audio from text using a specific voice.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="ttsTextTest">Text to Synthesize</Label>
            <Textarea id="ttsTextTest" value={ttsText} onChange={(e) => setTtsText(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="ttsVoiceTest">Google Voice Name</Label>
            <Select onValueChange={setTtsVoice} defaultValue={ttsVoice}>
              <SelectTrigger id="ttsVoiceTest">
                <SelectValue placeholder="Select a voice" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(googleVoiceOptions).map(([group, voices]) => (
                  <SelectGroup key={group}>
                    <SelectLabel>{group}</SelectLabel>
                    {voices.map(voice => (
                      <SelectItem key={voice} value={voice}>{voice}</SelectItem>
                    ))}
                  </SelectGroup>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button onClick={() => handleTest(() => testGoogleTTS({ text: ttsText, voice: ttsVoice || undefined }), "Google TTS")} disabled={isLoading}>
             {isLoading ? <Loader2 className="animate-spin mr-2" /> : <Volume2 className="mr-2" /> } Test TTS
          </Button>
        </CardContent>
      </Card>

      {/* Results Area */}
      {results && (
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Test Results: {results.testName}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {results.error ? (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{results.error}</AlertDescription>
              </Alert>
            ) : (
              <div className="space-y-3">
                <p className="font-semibold">Output:</p>
                <pre className="bg-muted p-3 rounded-md text-xs overflow-x-auto max-h-96">{JSON.stringify(results.data, null, 2)}</pre>
                
                {(results.testName === "Mecha Design") && (
                  <div>
                    <p className="font-semibold mt-2">Generated Mecha Image:</p>
                    {(!results.data?.botImage || results.data.botImage.includes('placehold.co')) ? (
                        <ImagePlaceholder iconType="mecha" dataAiHint="generated mecha" className="w-[200px] h-[266px]" />
                    ) : (
                        <Image src={results.data.botImage} alt="Generated Mecha" width={200} height={266} className="rounded-md border" data-ai-hint="generated mecha"/>
                    )}
                  </div>
                )}
                {(results.testName === "Pilot Design") && (
                  <div>
                    <p className="font-semibold mt-2">Generated Pilot Avatar:</p>
                     {(!results.data?.avatarUrl || results.data.avatarUrl.includes('placehold.co')) ? (
                        <ImagePlaceholder iconType="pilot" dataAiHint="generated pilot" className="w-[200px] h-[250px]" />
                    ) : (
                        <Image src={results.data.avatarUrl} alt="Generated Pilot" width={200} height={250} className="rounded-md border" data-ai-hint="generated pilot"/>
                    )}
                  </div>
                )}
                 {(results.testName === "Mecha SFX Audio") && results.data?.weaponSoundAudioUrl && (
                  <Button onClick={() => playAudio(results.data.weaponSoundAudioUrl)} variant="outline" size="sm" className="mt-2">
                    <PlayCircle className="mr-2 h-4 w-4" /> Play Mecha SFX
                  </Button>
                )}

                {results.data?.audioDataUri && (
                  <Button onClick={() => playAudio(results.data.audioDataUri)} variant="outline" size="sm" className="mt-2">
                    <PlayCircle className="mr-2 h-4 w-4" /> Play Generated Audio (TTS)
                  </Button>
                )}
                 {results.data?.pilotNarrativeAudioUrl && (
                  <Button onClick={() => playAudio(results.data.pilotNarrativeAudioUrl)} variant="outline" size="sm" className="mt-2">
                    <PlayCircle className="mr-2 h-4 w-4" /> Play Pilot Narrative
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
