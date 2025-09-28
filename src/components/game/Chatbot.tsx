
"use client";

import { useState, useRef, useEffect, useTransition, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bot, MessageSquare, Send, X, Loader2, User, AlertTriangle, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { v4 as uuidv4 } from 'uuid';
import { useAuth } from '@/contexts/AuthContext';
import { db } from '@/lib/firebase';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, limit, type Timestamp } from 'firebase/firestore';
import Image from 'next/image';
import { askSymbi } from '@/lib/actions';
import type { ChatMessage } from '@/lib/types';
import Link from 'next/link';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"


interface ChatbotProps {
  chatbotVideoUrl?: string | null;
}

const defaultChatbotVideoUrl = "https://adilo.bigcommand.com/a72bb922-ffa8-44d9-9d44-6ca122d078fc.mp4";
const CHAT_SESSIONS_COLLECTION = 'mechasoulv1p_db_chat_sessions';
const MESSAGES_SUBCOLLECTION = 'messages';
const MESSAGES_LIMIT = 50;
const GUEST_SESSION_ID_KEY = 'mechasoul_guest_session_id';

const commonQuestions = [
    "How do I create a Mecha?",
    "What is VSD Lite?",
    "How does the Marketplace work?",
    "What is NFT Minting?",
    "How do I battle other players?",
];

const MessageContent = ({ content }: { content: string }) => {
  const parts = useMemo(() => {
    const markdownLinkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = markdownLinkRegex.exec(content)) !== null) {
      if (match.index > lastIndex) {
        parts.push(content.substring(lastIndex, match.index));
      }
      parts.push(
        <Link
          key={match.index}
          href={match[2]}
          className="text-primary underline hover:text-accent font-semibold"
          target={match[2].startsWith('/') ? '_self' : '_blank'}
          rel="noopener noreferrer"
        >
          {match[1]}
        </Link>
      );
      lastIndex = markdownLinkRegex.lastIndex;
    }

    if (lastIndex < content.length) {
      parts.push(content.substring(lastIndex));
    }
    return parts;
  }, [content]);

  return <p className="text-sm whitespace-pre-wrap">{parts.map((part, i) => <React.Fragment key={i}>{part}</React.Fragment>)}</p>;
};


export function Chatbot({ chatbotVideoUrl }: ChatbotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isSending, startSendingTransition] = useTransition();
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);
  const chatVideoRef = useRef<HTMLVideoElement>(null);
  const { user } = useAuth();
  const [sessionId, setSessionId] = useState<string | null>(null);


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
    if (user) {
      setSessionId(user.uid);
    } else {
      let guestId = localStorage.getItem(GUEST_SESSION_ID_KEY);
      if (!guestId) {
        guestId = `guest_${uuidv4()}`;
        localStorage.setItem(GUEST_SESSION_ID_KEY, guestId);
      }
      setSessionId(guestId);
    }
  }, [user]);
  
   useEffect(() => {
    if (!db || !isOpen || !sessionId || !user) { // Only fetch messages if user is logged in
        setMessages([]); 
        return;
    };

    const messagesQuery = query(
      collection(db, CHAT_SESSIONS_COLLECTION, sessionId, MESSAGES_SUBCOLLECTION),
      orderBy("createdAt", "asc"),
      limit(MESSAGES_LIMIT)
    );

    const unsubscribe = onSnapshot(messagesQuery, (querySnapshot) => {
      const msgs = querySnapshot.docs.map(doc => {
          const data = doc.data();
          return {
              id: doc.id,
              ...data,
              createdAt: data.createdAt?.toDate() // Convert Firestore Timestamp to JS Date
          } as ChatMessage
      });
      setMessages(msgs);
    }, (error) => {
      console.error("Error fetching chat messages: ", error);
      toast({
        variant: "destructive",
        title: "Chat Error",
        description: "Could not load messages. Check Firestore security rules.",
      });
    });

    return () => unsubscribe();
  }, [isOpen, sessionId, toast, user]);

  const handleSubmit = async (e: React.FormEvent, predefinedQuestion?: string) => {
    e.preventDefault();
    const messageContent = predefinedQuestion || input;
    if (!messageContent.trim() || isSending || !sessionId) return;
    
    if (!user) {
        toast({
            variant: 'destructive',
            title: 'Authentication Required',
            description: 'Please sign in to chat with Symbi.',
            action: <AlertTriangle />
        });
        return;
    }

    const userMessage: ChatMessage = {
      id: uuidv4(),
      role: 'user',
      content: messageContent,
      createdAt: new Date(),
    };
    
    // Optimistically update UI
    setMessages(prev => [...prev, userMessage]);
    if (!predefinedQuestion) {
        setInput('');
    }
    
    startSendingTransition(async () => {
        try {
            const userMessageRef = collection(db, CHAT_SESSIONS_COLLECTION, sessionId, MESSAGES_SUBCOLLECTION);
            await addDoc(userMessageRef, {
                role: 'user',
                content: messageContent,
                createdAt: serverTimestamp(),
                userId: sessionId, // Add userId for security rules
            });

            // Get AI response
            const aiResponse = await askSymbi({
                userId: sessionId, // Use session ID for both users and guests
                message: messageContent,
                history: [...messages, userMessage] // send history for context
            });

            const aiMessageRef = collection(db, CHAT_SESSIONS_COLLECTION, sessionId, MESSAGES_SUBCOLLECTION);
            await addDoc(aiMessageRef, {
                role: 'model',
                content: aiResponse.response,
                createdAt: serverTimestamp(),
                userId: 'symbi_ai', // The AI doesn't need to match session ID
            });

        } catch (error) {
            console.error("Error sending message:", error);
            toast({
                variant: "destructive",
                title: "Send Error",
                description: `Your message could not be sent. ${(error as Error).message}`,
            });
            setMessages(prev => prev.filter(msg => msg.id !== userMessage.id));
            if (!predefinedQuestion) {
                setInput(messageContent);
            }
        }
    });
  };

  const handlePredefinedQuestionClick = (question: string) => {
    // We pass the question directly to handleSubmit
    handleSubmit(new Event('submit') as unknown as React.FormEvent, question);
  };
  
  useEffect(() => {
    if (scrollAreaRef.current) {
        const viewport = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
        if (viewport) {
            viewport.scrollTop = viewport.scrollHeight;
        }
    }
  }, [messages, isSending]);
  

  return (
    <TooltipProvider>
      <div className="fixed bottom-6 right-6 z-50">
        <Tooltip>
          <TooltipTrigger asChild>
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
          </TooltipTrigger>
          <TooltipContent side="left">
            <p>Chat with Symbi</p>
          </TooltipContent>
        </Tooltip>
      </div>

      <div
        className={cn(
          "fixed bottom-24 right-6 z-50 w-[calc(100vw-3rem)] max-w-md h-[70vh] max-h-[600px] bg-card/95 backdrop-blur-xl border border-border rounded-xl shadow-2xl flex flex-col transition-all duration-300 ease-in-out overflow-hidden",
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
            className="absolute top-0 left-0 w-full h-full object-cover -z-10 opacity-15"
        />

        <header className="flex items-center justify-between p-4 border-b bg-black/30">
          <div className="flex items-center gap-3">
             <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center border-2 border-primary/50">
                <Bot className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h3 className="font-headline text-lg text-primary">Symbi</h3>
              <p className="text-xs text-muted-foreground -mt-1">HyperForge Support</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={handleToggle}><X className="h-4 w-4" /></Button>
        </header>

        <ScrollArea className="flex-grow p-4" ref={scrollAreaRef}>
          <div className="space-y-4">
            {messages.length === 0 && !isSending ? (
                <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-4">
                    <Sparkles className="h-10 w-10 text-primary mb-3" />
                    <h4 className="font-semibold text-foreground mb-1">Welcome to the HyperForge!</h4>
                    <p className="text-sm mb-4">I'm Symbi, your AI guide. Ask me anything, or start with one of these common questions.</p>
                    <div className="w-full space-y-2">
                        {commonQuestions.map((q) => (
                            <Button 
                                key={q} 
                                variant="outline"
                                className="w-full justify-start text-left h-auto py-2 bg-transparent border-border/30 hover:bg-primary/10 hover:border-primary/50"
                                onClick={(e) => handlePredefinedQuestionClick(q)}
                                disabled={isSending}
                            >
                                {q}
                            </Button>
                        ))}
                    </div>
                </div>
            ) : (
                messages.map((message) => {
                  const isCurrentUser = message.role === 'user';
                  
                  return (
                    <div
                      key={message.id}
                      className={cn("flex items-start gap-3", isCurrentUser ? 'justify-end' : '')}
                    >
                      {!isCurrentUser && (
                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center border border-primary/50">
                          <Bot className="h-5 w-5 text-primary" />
                        </div>
                      )}
                      
                      <div className={cn("flex flex-col", isCurrentUser ? "items-end" : "items-start")}>
                         <div className={cn(
                            "p-3 rounded-lg max-w-[250px] w-fit",
                            isCurrentUser ? 'bg-primary text-primary-foreground rounded-br-none' : 'bg-muted/80 rounded-tl-none'
                          )}>
                          <MessageContent content={message.content} />
                        </div>
                      </div>
                      
                      {isCurrentUser && (
                         <div className="flex-shrink-0 w-8 h-8 rounded-full bg-muted/50 flex items-center justify-center border border-border">
                            {user?.photoURL ? 
                               <Image src={user.photoURL} alt={user.displayName || 'User'} width={32} height={32} className="rounded-full" /> : 
                               <User className="h-5 w-5 text-muted-foreground" />
                            }
                         </div>
                      )}

                    </div>
                  );
                })
            )}
             {isSending && (
                <div className="flex items-start gap-3 justify-start">
                     <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center border border-primary/50">
                      <Bot className="h-5 w-5 text-primary" />
                    </div>
                    <div className="bg-muted/80 p-3 rounded-lg rounded-tl-none">
                        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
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
              placeholder={user ? "Ask Symbi anything..." : "Please sign in to chat."}
              className="flex-grow resize-none min-h-0 bg-background/70"
              rows={1}
              disabled={isSending || !sessionId || !user}
              onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmit(e);
                  }
              }}
            />
            <Button type="submit" size="icon" disabled={isSending || !input.trim() || !sessionId || !user}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </footer>
      </div>
    </TooltipProvider>
  );
}
