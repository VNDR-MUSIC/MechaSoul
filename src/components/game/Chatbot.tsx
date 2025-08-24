
"use client";

import { useState, useRef, useEffect, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bot, MessageSquare, Send, X, Loader2, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { askSymbi } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { v4 as uuidv4 } from 'uuid';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

interface ChatbotProps {
  chatbotVideoUrl?: string | null;
}

const defaultChatbotVideoUrl = "https://adilo.bigcommand.com/a72bb922-ffa8-44d9-9d44-6ca122d078fc.mp4";

export function Chatbot({ chatbotVideoUrl }: ChatbotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isPending, startTransition] = useTransition();
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);
  const chatVideoRef = useRef<HTMLVideoElement>(null);

  const effectiveVideoUrl = chatbotVideoUrl || defaultChatbotVideoUrl;

  const handleToggle = () => setIsOpen(prev => !prev);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        chatVideoRef.current?.play().catch(e => console.error("Chat background video failed to play:", e));
      }, 100);
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isPending) return;

    const userMessage: Message = { id: uuidv4(), role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    const currentInput = input;
    setInput('');

    startTransition(async () => {
      try {
        const assistantResponse = await askSymbi(currentInput);
        const assistantMessage: Message = { id: uuidv4(), role: 'assistant', content: assistantResponse };
        setMessages(prev => [...prev, assistantMessage]);
      } catch (error) {
        toast({
          variant: "destructive",
          title: "Chatbot Error",
          description: "Could not get a response from Symbi.",
        });
        const errorMessage: Message = { id: uuidv4(), role: 'assistant', content: "I'm sorry, I encountered an error and can't respond right now." };
        setMessages(prev => [...prev, errorMessage]);
      }
    });
  };
  
  useEffect(() => {
    if (scrollAreaRef.current) {
        const viewport = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
        if (viewport) {
            viewport.scrollTop = viewport.scrollHeight;
        }
    }
  }, [messages]);
  

  return (
    <>
      <div className="fixed bottom-6 right-6 z-50">
        <button 
          onClick={handleToggle} 
          className="group relative w-20 h-20 rounded-2xl bg-primary hover:bg-primary/90 shadow-lg flex items-center justify-center overflow-hidden border-2 border-accent transition-transform duration-200 ease-out hover:scale-105"
          aria-label="Toggle Chatbot"
        >
           <video
            ref={videoRef}
            src={effectiveVideoUrl}
            key={effectiveVideoUrl}
            autoPlay
            loop
            muted
            playsInline
            className="absolute w-full h-full object-cover"
          />
           <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-primary transform rotate-45 group-hover:bg-primary/90 transition-colors duration-200" />
        </button>
      </div>

      <div
        className={cn(
          "fixed bottom-24 right-6 z-50 w-[calc(100vw-3rem)] max-w-md h-[70vh] max-h-[600px] bg-card/80 backdrop-blur-xl border border-border rounded-xl shadow-2xl flex flex-col transition-all duration-300 ease-in-out overflow-hidden",
          isOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10 pointer-events-none'
        )}
      >
        <video
            ref={chatVideoRef}
            src={effectiveVideoUrl}
            key={effectiveVideoUrl}
            autoPlay
            loop
            muted
            playsInline
            className="absolute top-0 left-0 w-full h-full object-cover -z-10 opacity-10"
        />

        <header className="flex items-center justify-between p-4 border-b bg-black/30">
          <h3 className="font-headline text-lg flex items-center gap-2"><Bot className="text-primary" /> Symbi Support</h3>
          <Button variant="ghost" size="icon" onClick={handleToggle}><X className="h-4 w-4" /></Button>
        </header>

        <ScrollArea className="flex-grow p-4" ref={scrollAreaRef}>
          <div className="space-y-4">
             <div className="flex items-start gap-3">
                <div className="p-2 bg-primary/20 rounded-full"><Bot className="h-5 w-5 text-primary" /></div>
                <div className="bg-muted/80 p-3 rounded-lg rounded-tl-none max-w-[85%]">
                    <p className="text-sm">Hello! I'm Symbi, your guide to the MechaSoul universe. Ask me anything about the game, and I'll do my best to help!</p>
                </div>
            </div>
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "flex items-start gap-3",
                  message.role === 'user' ? 'justify-end' : ''
                )}
              >
                {message.role === 'assistant' && <div className="p-2 bg-primary/20 rounded-full"><Bot className="h-5 w-5 text-primary" /></div>}
                <div
                  className={cn(
                    "p-3 rounded-lg max-w-[85%]",
                    message.role === 'user' ? 'bg-primary text-primary-foreground rounded-br-none' : 'bg-muted/80 rounded-tl-none'
                  )}
                >
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                </div>
                {message.role === 'user' && <div className="p-2 bg-muted/50 rounded-full"><User className="h-5 w-5" /></div>}
              </div>
            ))}
             {isPending && (
                <div className="flex items-start gap-3">
                    <div className="p-2 bg-primary/20 rounded-full"><Bot className="h-5 w-5 text-primary" /></div>
                    <div className="bg-muted/80 p-3 rounded-lg rounded-tl-none max-w-[85%]">
                        <Loader2 className="h-5 w-5 animate-spin" />
                    </div>
                </div>
            )}
          </div>
        </ScrollArea>

        <footer className="p-4 border-t bg-black/30">
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Symbi anything..."
              className="flex-grow resize-none min-h-0 bg-background/70"
              rows={1}
              disabled={isPending}
              onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmit(e);
                  }
              }}
            />
            <Button type="submit" size="icon" disabled={isPending || !input.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </footer>
      </div>
    </>
  );
}
