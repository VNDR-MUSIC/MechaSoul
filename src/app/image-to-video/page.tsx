
"use client";

import { useState, useTransition } from 'react';
import { PageTitle } from '@/components/game/PageTitle';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Wand2, Image as ImageIcon, AlertTriangle } from 'lucide-react';
import { generateImageToVideo } from '@/lib/actions';
import { useAuth } from '@/contexts/AuthContext';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import Link from 'next/link';

export default function ImageToVideoPage() {
  const [imageUrl, setImageUrl] = useState('https://storage.googleapis.com/vsd-public-bucket/striker.png');
  const [prompt, setPrompt] = useState('Make the mecha in the image perform a cool fighting stance, cinematic anime style.');
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
  const [isLoading, startTransition] = useTransition();
  const { toast } = useToast();
  const { user, loading: authLoading } = useAuth();

  const handleGenerate = () => {
    if (!imageUrl || !prompt) {
      toast({ variant: 'destructive', title: 'Missing Input', description: 'Please provide both an image URL and a prompt.' });
      return;
    }

    setGeneratedVideoUrl(null);
    startTransition(async () => {
      try {
        toast({ title: "Generation Started", description: "The AI is creating your video. This may take up to a minute." });
        const result = await generateImageToVideo({ imageUrl, prompt });
        setGeneratedVideoUrl(result.videoUrl);
        toast({ title: "Video Generated!", description: "Your video is ready to be previewed." });
      } catch (error) {
        toast({ variant: 'destructive', title: 'Generation Failed', description: (error as Error).message });
      }
    });
  };
  
    if (authLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="space-y-8">
        <PageTitle title="Image to Video" icon={<ImageIcon size={36} />} />
        <Alert variant="default" className="border-accent/30 bg-accent/10">
          <AlertTriangle className="h-5 w-5 text-accent" />
          <AlertTitle className="text-accent">Authentication Required</AlertTitle>
          <AlertDescription>
            Please <Link href="/login" className="font-semibold underline hover:text-accent-foreground">sign in</Link> to use the Image-to-Video generator.
          </AlertDescription>
        </Alert>
      </div>
    );
  }


  return (
    <div className="space-y-8">
      <PageTitle title="Image to Video Generator" subtitle="Bring static images to life by providing an image URL and a descriptive prompt." icon={<ImageIcon size={36} />} />

      <Card>
        <CardHeader>
          <CardTitle>Generator</CardTitle>
          <CardDescription>Enter the public URL of an image and describe the animation you want to see.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="image-url">Image URL</Label>
            <Input
              id="image-url"
              placeholder="https://example.com/image.png"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              disabled={isLoading}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="prompt">Animation Prompt</Label>
            <Textarea
              id="prompt"
              placeholder="e.g., make the person in the photo wave their hand"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={isLoading}
            />
          </div>
          <Button onClick={handleGenerate} disabled={isLoading || !imageUrl || !prompt}>
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Wand2 className="mr-2 h-4 w-4" />
            )}
            {isLoading ? 'Generating...' : 'Generate Video'}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Result</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center min-h-[300px]">
          {isLoading ? (
            <div className="text-center text-muted-foreground">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
              <p className="mt-2">Generating video, please wait...</p>
            </div>
          ) : generatedVideoUrl ? (
            <video
              src={generatedVideoUrl}
              key={generatedVideoUrl}
              controls
              autoPlay
              loop
              className="w-full max-w-lg rounded-lg"
            />
          ) : (
            <div className="text-center text-muted-foreground">
              <p>Your generated video will appear here.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
