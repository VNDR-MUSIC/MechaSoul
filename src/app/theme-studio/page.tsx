
"use client";

import { useState, useTransition, useEffect, useCallback } from 'react';
import { PageTitle } from '@/components/game/PageTitle';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Wand2, Video, Image as ImageIcon, Save, AlertTriangle } from 'lucide-react';
import { generateThemeVideo } from '@/lib/actions';
import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import type { ThemeSettings } from '@/lib/types';
import { useAuth } from '@/contexts/AuthContext';

export const maxDuration = 120; // Set timeout to 120 seconds for video generation

const THEME_SETTINGS_DOC = 'mechasoulv1p_db_theme_settings/global';

export default function ThemeStudioPage() {
  const [videoPrompt, setVideoPrompt] = useState('A majestic dragon soaring over a mystical forest at dawn, cinematic, high quality');
  
  const [currentVideoUrl, setCurrentVideoUrl] = useState('');
  const [currentImageUrl, setCurrentImageUrl] = useState('');
  
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
  const [newChatbotVideoUrl, setNewChatbotVideoUrl] = useState<string>(''); // State for URL input

  const [isVideoLoading, startVideoTransition] = useTransition();
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingInitial, setIsLoadingInitial] = useState(true);

  const { toast } = useToast();
  const { user, loading: authLoading } = useAuth();


  const loadCurrentTheme = useCallback(async () => {
    if (!db) return;
    setIsLoadingInitial(true);
    try {
      const themeDocRef = doc(db, THEME_SETTINGS_DOC);
      const docSnap = await getDoc(themeDocRef);
      if (docSnap.exists()) {
        const data = docSnap.data() as ThemeSettings;
        setCurrentVideoUrl(data.backgroundVideoUrl);
        setCurrentImageUrl(data.chatbotVideoUrl);
        setNewChatbotVideoUrl(data.chatbotVideoUrl); // Pre-fill input with current URL
      }
    } catch (error) {
      console.error("Error loading theme settings:", error);
      toast({ variant: 'destructive', title: "Load Error", description: "Could not fetch current theme settings." });
    } finally {
      setIsLoadingInitial(false);
    }
  }, [toast]);

  useEffect(() => {
    loadCurrentTheme();
  }, [loadCurrentTheme]);


  const handleGenerateVideo = () => {
    startVideoTransition(async () => {
      setGeneratedVideoUrl(null);
      try {
        const result = await generateThemeVideo({ prompt: videoPrompt });
        setGeneratedVideoUrl(result.videoUrl);
        toast({ title: "Video Generated!", description: "Preview is available below. Save to apply." });
      } catch (error) {
        toast({ variant: 'destructive', title: "Video Generation Failed", description: (error as Error).message });
      }
    });
  };
  
  const handleSaveChanges = async () => {
    if (!db) {
        toast({ variant: 'destructive', title: 'Save Error', description: 'Database connection not available.' });
        return;
    }
    setIsSaving(true);
    try {
        const newThemeSettings: ThemeSettings = {
            backgroundVideoUrl: generatedVideoUrl || currentVideoUrl,
            chatbotVideoUrl: newChatbotVideoUrl || currentImageUrl,
        };
        await setDoc(doc(db, THEME_SETTINGS_DOC), newThemeSettings);
        toast({ title: "Theme Saved!", description: "Your new theme assets are now live." });
        // Update current URLs to reflect saved changes
        setCurrentVideoUrl(newThemeSettings.backgroundVideoUrl);
        setCurrentImageUrl(newThemeSettings.chatbotVideoUrl);
        setGeneratedVideoUrl(null);
    } catch (error) {
        toast({ variant: 'destructive', title: "Save Failed", description: (error as Error).message });
    } finally {
        setIsSaving(false);
    }
  };

  if (authLoading || isLoadingInitial) {
    return (
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
            <Loader2 className="h-16 w-16 animate-spin text-primary" />
            <p className="mt-4 text-xl text-muted-foreground">Loading Theme Studio...</p>
        </div>
    );
  }

  if (!user) {
    return (
        <div className="space-y-8">
             <PageTitle title="Access Denied" subtitle="This page is for administrators only." icon={<AlertTriangle />} />
             <p className="text-center text-muted-foreground">Please sign in with an administrator account to continue.</p>
        </div>
    )
  }


  return (
    <div className="space-y-8">
      <PageTitle title="Theme Studio" subtitle="Use AI to generate and manage your application's visual assets." icon={<Wand2 />} />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Video />Background Video</CardTitle>
          <CardDescription>Generate a new animated background for the entire application.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="video-prompt">Generation Prompt</Label>
            <Textarea id="video-prompt" value={videoPrompt} onChange={e => setVideoPrompt(e.target.value)} placeholder="e.g., An abstract swirling galaxy of blue and purple energy..." />
          </div>
          <Button onClick={handleGenerateVideo} disabled={isVideoLoading || !videoPrompt.trim()}>
            {isVideoLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
            {isVideoLoading ? 'Generating Video...' : 'Generate New Background'}
          </Button>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <p className="font-semibold mb-2">Current Background:</p>
                {currentVideoUrl ? (
                    <video key={`current-${currentVideoUrl}`} src={currentVideoUrl} autoPlay loop muted playsInline className="w-full rounded-md aspect-video bg-muted object-cover" />
                ) : (
                   <div className="w-full rounded-md aspect-video bg-muted flex items-center justify-center text-muted-foreground text-sm">Loading current background...</div>
                )}
            </div>
            <div>
                <p className="font-semibold mb-2">New Preview:</p>
                {isVideoLoading ? (
                    <div className="w-full rounded-md aspect-video bg-muted flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary"/></div>
                ) : generatedVideoUrl ? (
                    <video key={`new-${generatedVideoUrl}`} src={generatedVideoUrl} autoPlay loop muted playsInline className="w-full rounded-md aspect-video bg-muted object-cover" />
                ) : (
                    <div className="w-full rounded-md aspect-video bg-muted flex items-center justify-center text-muted-foreground text-sm">Generate a video to see a preview</div>
                )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><ImageIcon />Chatbot Icon (Symbi)</CardTitle>
          <CardDescription>Enter a URL for the animated icon for the chatbot. This will be used for both the floating button and the chat window background.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="chatbot-url">Chatbot Video URL</Label>
            <Input id="chatbot-url" value={newChatbotVideoUrl} onChange={e => setNewChatbotVideoUrl(e.target.value)} placeholder="https://example.com/video.mp4" />
          </div>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <p className="font-semibold mb-2">Current Icon Video:</p>
                {currentImageUrl ? (
                    <video key={`current-img-${currentImageUrl}`} src={currentImageUrl} autoPlay loop muted playsInline className="w-48 h-48 rounded-md bg-muted object-cover" />
                ) : (
                    <div className="w-48 h-48 rounded-md bg-muted flex items-center justify-center text-muted-foreground text-sm">Loading current icon...</div>
                )}
            </div>
            <div>
                <p className="font-semibold mb-2">New Preview (from URL):</p>
                {newChatbotVideoUrl ? (
                    <video key={`new-img-${newChatbotVideoUrl}`} src={newChatbotVideoUrl} autoPlay loop muted playsInline className="w-48 h-48 rounded-md bg-muted object-cover" />
                ) : (
                    <div className="w-48 h-48 rounded-md bg-muted flex items-center justify-center text-muted-foreground text-sm">Enter a URL to see a preview</div>
                )}
            </div>
          </div>
        </CardContent>
      </Card>

       <Card className="bg-primary/10 border-primary/50">
        <CardHeader>
            <CardTitle>Save Changes</CardTitle>
            <CardDescription>Apply the generated and specified assets to your live application theme. This will replace the current assets.</CardDescription>
        </CardHeader>
        <CardContent>
             <Button onClick={handleSaveChanges} size="lg" disabled={isSaving || (!generatedVideoUrl && newChatbotVideoUrl === currentImageUrl)}>
                {isSaving ? <Loader2 className="mr-2 h-5 w-5 animate-spin"/> : <Save className="mr-2 h-5 w-5"/>}
                Save and Publish Theme
            </Button>
        </CardContent>
       </Card>
    </div>
  );
}
