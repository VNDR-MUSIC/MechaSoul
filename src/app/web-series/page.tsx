
"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Sparkles, ClipboardCopy, Check } from "lucide-react"
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';

const promptText = `You are an expert Next.js and Genkit AI developer. Your task is to identify and fix a bug in a Genkit flow that is failing to generate images.

CONTEXT: The application uses Genkit to call Google AI models. A specific flow, mechaBotDesignFlow, is supposed to generate an image for a "Mecha" using the googleai/gemini-2.5-flash-image-preview model. However, the image generation step consistently fails, returning no media data. The ai.generate() function is being called, but it seems the arguments are incorrect.

THE PROBLEM: The root cause is that the prompt parameter for the ai.generate() call is being passed as a simple string. The gemini-2.5-flash-image-preview model requires the prompt to be an array of objects (e.g., [{ "text": "..." }]).

INCORRECT CODE SNIPPET (from mecha-soul-bot-design.ts):

// ... inside the mechaBotDesignFlow ...
const imagePromptText = \`An ultra-detailed, photorealistic, 8K resolution digital illustration of a Mecha named '\${actualBotName}'. Key characteristics: "\${textOutput.description}". Emphasize realistic metallic sheen, intricate mechanical details, and cinematic lighting. Style: Ghost in the Shell (GITS) Japanese animation aesthetic, cyberpunk, visually striking. Vertical portrait.\`;

try {
    console.log(\`[MECHA IMAGE GEN - AI FLOW] Calling image generation model...\`);
    const { media } = await ai.generate({
        model: googleAI.model('gemini-2.5-flash-image-preview'),
        // THIS IS THE LINE WITH THE BUG:
        prompt: imagePromptText, 
        config: {
            responseModalities: ['TEXT', 'IMAGE'],
            safetySettings: [
                { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
                { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
                { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
                { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
            ],
        },
    });
// ... rest of the try block ...

YOUR TASK:
1. Explain clearly why passing prompt: imagePromptText is incorrect for this specific model.
2. Provide the corrected version of the ai.generate() call, showing how to properly structure the prompt parameter as an array containing a text object.
3. Confirm that the same fix should be applied to the pilot-generation-flow.ts file, which has an identical bug in its image generation step.`;

export default function PromptCard() {
    const { toast } = useToast();
    const [isCopied, setIsCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(promptText);
        toast({
            title: "Prompt Copied!",
            description: "The prompt has been copied to your clipboard.",
        });
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    };

  return (
    <Card className="bg-card/70 backdrop-blur-md shadow-xl rounded-2xl">
      <CardHeader>
        <CardTitle className="font-headline text-2xl flex items-center gap-3">
          <Sparkles className="text-accent" />
          Prompt for ChatGPT
        </CardTitle>
        <CardDescription>
          Copy the text below and paste it into ChatGPT to get a detailed explanation and the corrected code for the image generation issue.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <pre className="text-xs bg-muted/50 p-4 rounded-md overflow-x-auto max-h-[300px] text-foreground/80 whitespace-pre-wrap font-sans">
            {promptText}
        </pre>
      </CardContent>

      <CardFooter>
        <Button
          onClick={handleCopy}
          variant="outline"
          className="flex items-center gap-2"
        >
          {isCopied ? <Check className="h-4 w-4 text-green-500" /> : <ClipboardCopy className="h-4 w-4" />}
          {isCopied ? 'Copied!' : 'Copy Prompt'}
        </Button>
      </CardFooter>
    </Card>
  )
}
