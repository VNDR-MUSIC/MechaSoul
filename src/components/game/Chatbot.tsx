
"use client";

import { useState, useRef, useEffect, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bot, MessageSquare, Send, X, Loader2, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { v4 as uuidv4 } from 'uuid';
import { useAuth } from '@/contexts/AuthContext';
import { db } from '@/lib/firebase';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, limit, type Timestamp } from 'firebase/firestore';
import Image from 'next/image';
import { formatDistanceToNow } from 'date-fns';

interface Message {
  id: string;
  userId: string;
  displayName: string | null;
  photoURL: string | null;
  text: string;
  createdAt: Timestamp | Date; // Allow both types for optimistic update
}

interface ChatbotProps {
  chatbotVideoUrl?: string | null;
}

const defaultChatbotVideoUrl = "https://adilo.bigcommand.com/a72bb922-ffa8-44d9-9d44-6ca122d078fc.mp4";
const CHAT_COLLECTION = 'chatMessages';
const MESSAGES_LIMIT = 50;

export function Chatbot({ chatbotVideoUrl }: ChatbotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);
  const chatVideoRef = useRef<HTMLVideoElement>(null);
  const { user } = useAuth();

  const effectiveVideoUrl = chatbotVideoUrl || defaultChatbotVideoUrl;

  const handleToggle = () => setIsOpen(prev => !prev);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        chatVideoRef.current?.play().catch(e => console.error("Chat background video failed to play:", e));
      }, 100);
    }
  }, [isOpen]);
  
   useEffect(() => {
    if (!db || !isOpen) return;

    // Fetch messages sorted ascending (oldest first)
    const q = query(collection(db, CHAT_COLLECTION), orderBy("createdAt", "asc"), limit(MESSAGES_LIMIT));

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const msgs = querySnapshot.docs.map(doc => {
          const data = doc.data();
          return {
              id: doc.id,
              ...data,
              createdAt: data.createdAt?.toDate() // Convert Firestore Timestamp to JS Date
          } as Message
      });
      setMessages(msgs);
    }, (error) => {
      console.error("Error fetching chat messages: ", error);
      toast({
        variant: "destructive",
        title: "Chat Error",
        description: "Could not load messages. This might be due to Firestore security rules.",
      });
    });

    return () => unsubscribe();
  }, [isOpen, toast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isSending || !user) return;

    const optimisticMessage: Message = {
      id: uuidv4(),
      userId: user.uid,
      displayName: user.displayName,
      photoURL: user.photoURL,
      text: input,
      createdAt: new Date(),
    };
    
    // Optimistically update UI
    setMessages(prev => [...prev, optimisticMessage]);
    const currentInput = input;
    setInput('');
    setIsSending(true);

    try {
      await addDoc(collection(db, CHAT_COLLECTION), {
        userId: user.uid,
        displayName: user.displayName,
        photoURL: user.photoURL,
        text: currentInput,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("Error sending message:", error);
      toast({
        variant: "destructive",
        title: "Send Error",
        description: "Your message could not be sent. Check permissions and connection.",
      });
      // Rollback optimistic update
      setMessages(prev => prev.filter(msg => msg.id !== optimisticMessage.id));
      setInput(currentInput); // Restore input
    } finally {
      setIsSending(false);
    }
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
          <h3 className="font-headline text-lg flex items-center gap-2"><MessageSquare className="text-primary" /> Global Chat</h3>
          <Button variant="ghost" size="icon" onClick={handleToggle}><X className="h-4 w-4" /></Button>
        </header>

        <ScrollArea className="flex-grow p-4" ref={scrollAreaRef}>
          <div className="space-y-4">
            {messages.map((message, index) => {
              const sameUserAsPrevious = index > 0 && messages[index - 1].userId === message.userId;
              const isCurrentUser = user && user.uid === message.userId;
              
              return (
                <div
                  key={message.id}
                  className={cn(
                    "flex items-start gap-3",
                    isCurrentUser ? 'justify-end' : '',
                    sameUserAsPrevious ? 'mt-1' : 'mt-4'
                  )}
                >
                  {!isCurrentUser && (
                    <div className="flex-shrink-0 w-8">
                      {!sameUserAsPrevious && (
                        <Image src={message.photoURL || `https://i.pravatar.cc/32?u=${message.userId}`} alt={message.displayName || 'User'} width={32} height={32} className="rounded-full" />
                      )}
                    </div>
                  )}
                  
                  <div className={cn("flex flex-col", isCurrentUser ? "items-end" : "items-start")}>
                     {!sameUserAsPrevious && (
                        <p className={cn("text-xs text-muted-foreground mb-1", isCurrentUser ? 'mr-3' : 'ml-3')}>
                          {message.displayName || 'Anonymous Pilot'}
                        </p>
                      )}
                     <div className={cn(
                        "p-3 rounded-lg max-w-[250px] w-fit",
                        isCurrentUser ? 'bg-primary text-primary-foreground rounded-br-none' : 'bg-muted/80 rounded-tl-none'
                      )}>
                      <p className="text-sm whitespace-pre-wrap">{message.text}</p>
                    </div>
                  </div>
                  
                  {isCurrentUser && (
                     <div className="flex-shrink-0 w-8">
                        {!sameUserAsPrevious && (
                           <Image src={message.photoURL || `https://i.pravatar.cc/32?u=${message.userId}`} alt={message.displayName || 'User'} width={32} height={32} className="rounded-full" />
                        )}
                     </div>
                  )}

                </div>
              );
            })}
             {isSending && (
                <div className="flex items-start gap-3 justify-end">
                    <div className="bg-primary/50 p-3 rounded-lg rounded-br-none max-w-[85%]">
                        <Loader2 className="h-5 w-5 animate-spin text-primary-foreground" />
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
              placeholder={user ? "Type your message..." : "Please sign in to chat"}
              className="flex-grow resize-none min-h-0 bg-background/70"
              rows={1}
              disabled={isSending || !user}
              onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmit(e);
                  }
              }}
            />
            <Button type="submit" size="icon" disabled={isSending || !input.trim() || !user}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </footer>
      </div>
    </>
  );
}
