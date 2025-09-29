

"use client";

import Link from 'next/link';
import { Gamepad2, ShieldCheck, Sparkles, Trophy, Users, Bot, CandlestickChart, Info, HelpCircle, User as UserIcon, Menu, Coins, Wallet, Route, Map, Briefcase, Theater, Lightbulb, FlaskConical, Award, Wand2, Settings, History, Handshake, Gavel, X, BookOpen, Gift, Bug, Dices, Swords, ShieldQuestion, Image as ImageIcon } from 'lucide-react';
import WalletConnectButton from '@/components/game/WalletConnectButton';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetClose } from '@/components/ui/sheet';
import { MechaSoulLogo } from '@/components/icons/MechaSoulLogo';
import { useAuth } from '@/contexts/AuthContext';
import { useState } from 'react';
import { VsdLitePurchaseModal } from '@/components/game/VsdLitePurchaseModal';
import Image from 'next/image';
import { Separator } from '../ui/separator';
import { cn } from '@/lib/utils';
import { ScrollArea } from '../ui/scroll-area';
import { DailyBountyModal } from '@/components/game/DailyBountyModal';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { NotificationBell } from '../game/NotificationBell';


const SUPER_ADMINS = ['prestoniphone@gmail.com', 'support@vndrmusic.com', 'dev@mechasoul.io']; 

const MenuCard = ({ href, title, description, icon, className, bgColor, isExternal }: { href: string; title: string; description: string; icon: React.ReactNode; className?: string; bgColor?: string; isExternal?: boolean }) => (
    <SheetClose asChild>
        <Link href={href} className={cn(
            "group relative block w-full rounded-lg overflow-hidden border border-white/10 hover:border-primary/50 transition-all duration-300 shadow-lg h-32 md:h-36",
            className
        )} target={isExternal ? '_blank' : undefined} rel={isExternal ? 'noopener noreferrer' : undefined}>
            <div className={cn("absolute inset-0 transition-colors duration-300", bgColor || 'bg-gradient-to-br from-gray-700 to-gray-900 opacity-80 group-hover:opacity-100')} />
            <div className="absolute inset-0 bg-black/50 z-0"/>
            <div className="relative flex flex-col justify-end h-full p-4 text-white z-10">
                <div className="mb-2 text-white/90 group-hover:text-white transition-colors duration-300">{icon}</div>
                <h4 className="font-headline text-lg font-semibold text-white">{title}</h4>
                <p className="text-xs text-white/70 group-hover:text-white/90 transition-colors duration-300">{description}</p>
            </div>
        </Link>
    </SheetClose>
);

const coreNavItems = [
  { href: '/forge', title: 'The Forge', description: 'Create Mechas & Pilots.', icon: <Sparkles size={24} />, bgColor: 'bg-gradient-to-br from-gray-800 to-gray-900' },
  { href: '/my-mechas', title: 'Mecha Hangar', description: 'Manage your bot collection.', icon: <Bot size={24} />, bgColor: 'bg-gradient-to-br from-slate-800 to-slate-900' },
  { href: '/my-pilots', title: 'Pilot Roster', description: 'View your recruited pilots.', icon: <UserIcon size={24} />, bgColor: 'bg-gradient-to-br from-zinc-800 to-zinc-900' },
  { href: '/battle', title: 'Battle Hub', description: 'Challenge rivals.', icon: <Gamepad2 size={24} />, className: 'md:col-span-2', bgColor: 'bg-gradient-to-br from-red-800 to-red-900' },
  { href: '/order', title: 'Marketplace', description: 'Buy & sell Mechas.', icon: <CandlestickChart size={24} />, bgColor: 'bg-gradient-to-br from-neutral-800 to-neutral-900' },
  { href: '/arena', title: 'Arena', description: 'Test instant battle animations.', icon: <Swords size={24} />, bgColor: 'bg-gradient-to-br from-red-700 to-red-800' },
  { href: '/image-to-video', title: 'Image to Video', description: 'Animate a static image.', icon: <ImageIcon size={24} />, bgColor: 'bg-gradient-to-br from-blue-800 to-blue-900' },
];

const socialNavItems = [
  { href: '/championship', title: 'Championship', description: 'Climb the leaderboards.', icon: <Trophy size={24} />, bgColor: 'bg-gradient-to-br from-slate-700 to-slate-800' },
  { href: '/community', title: 'Community', description: 'Find other players.', icon: <Users size={24} />, bgColor: 'bg-gradient-to-br from-sky-800 to-sky-900' },
  { href: '/trades', title: 'P2P Trading', description: 'Directly trade with players.', icon: <Handshake size={24} />, className: 'md:col-span-2', bgColor: 'bg-gradient-to-br from-gray-700 to-gray-800' },
  { href: '/replays', title: 'Battle Replays', description: 'Watch past battles.', icon: <History size={24} />, className: 'md:col-span-2', bgColor: 'bg-gradient-to-br from-zinc-700 to-zinc-800' },
];

const intelNavItems = [
  { href: '/how-it-works', title: 'How It Works', description: 'Learn the game mechanics.', icon: <Info size={24} />, bgColor: 'bg-gradient-to-br from-neutral-600 to-neutral-800' },
  { href: '/legacy', title: 'The Legacy', description: 'Discover the story.', icon: <Award size={24} />, bgColor: 'bg-gradient-to-br from-stone-600 to-stone-800' },
  { href: '/mechalm', title: 'MechaPedia', description: 'The official game guide.', icon: <BookOpen size={24} />, className: 'md:col-span-2', bgColor: 'bg-gradient-to-br from-gray-600 to-gray-800' },
  { href: '/faq', title: 'FAQ', description: 'Find answers.', icon: <HelpCircle size={24} />, bgColor: 'bg-gradient-to-br from-slate-500 to-slate-700' },
  { href: '/hidden-agenda', title: 'The Vision', description: 'Our deeper purpose.', icon: <Lightbulb size={24} />, bgColor: 'bg-gradient-to-br from-gray-500 to-gray-700' },
];

const accountNavItems = [
  { href: '/profile', title: 'My Profile', description: 'Manage your account.', icon: <UserIcon size={24} />, bgColor: 'bg-gradient-to-br from-zinc-500 to-zinc-700' },
  { href: '/safety', title: 'Community Safety', description: 'Rules and reporting.', icon: <ShieldQuestion size={24} />, bgColor: 'bg-gradient-to-br from-blue-800 to-blue-900' },
  { href: 'mailto:support@mechasoul-forge.com', title: 'Report a Bug', description: 'Help us improve the game.', icon: <Bug size={24} />, bgColor: 'bg-gradient-to-br from-red-800 to-red-900', isExternal: true },
];

const adminNavItems = [
  { href: '/super-admin', title: 'Super Admin', description: 'Manage users and platform.', icon: <ShieldCheck size={24} />, bgColor: 'bg-gradient-to-br from-stone-800 to-black' },
  { href: '/theme-studio', title: 'Theme Studio', description: 'Customize app visuals.', icon: <Wand2 size={24} />, bgColor: 'bg-gradient-to-br from-black to-slate-800' },
  { href: '/test-generating', title: 'AI Testbed', description: 'Test generation functions.', icon: <FlaskConical size={24} />, className: 'md:col-span-2', bgColor: 'bg-gradient-to-br from-zinc-800 to-black' },
];

export default function Header() {
  const { user, vsdLiteBalance, gameConfig } = useAuth();
  const [isPurchaseModalOpen, setIsPurchaseModalOpen] = useState(false);
  const [isBountyModalOpen, setIsBountyModalOpen] = useState(false);
  
  const isSuperAdmin = user?.email && SUPER_ADMINS.includes(user.email);
  const isBountyEnabled = gameConfig?.isBountyEnabled;

  const menuVideoUrl = "https://adilo.bigcommand.com/a328d5bd-2d3e-410a-999f-9ec37bd1bf86.mp4";

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 max-w-screen-2xl items-center justify-between">
          <Link href="/" className="flex items-center space-x-2">
            <MechaSoulLogo className="h-8 w-auto text-primary" />
            <span className="font-headline text-xl font-bold text-glow-white-extreme">MechaSoul Forge</span>
          </Link>

          <div className="flex items-center space-x-3">
            <div className="hidden md:flex items-center gap-4">
              {user && (
                <div className="flex items-center space-x-2 p-2 rounded-md bg-card/50 border border-border/30">
                   {isBountyEnabled && (
                    <Button variant="outline" size="sm" className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white border-yellow-400/80 hover:opacity-90" onClick={() => setIsBountyModalOpen(true)}>
                      <Gift className="mr-2 h-4 w-4"/> Daily Bounty
                    </Button>
                   )}
                  <Image 
                      src="https://i.ibb.co/Kpg55CcY/Adobe-Express-20250422-1254090-1.png" 
                      alt="VSD Lite" 
                      width={48} 
                      height={48} 
                      className="h-7 w-7 rounded-full pointer-events-none"
                      data-ai-hint="token currency"
                  />
                  <span className="text-sm font-semibold text-foreground">{vsdLiteBalance.toLocaleString()}</span>
                  <Button variant="ghost" size="icon" className="h-6 w-6 text-primary hover:text-primary/80" onClick={() => setIsPurchaseModalOpen(true)} title="Get VSD Lite">
                    <Coins className="h-4 w-4" />
                  </Button>
                </div>
              )}
               <div className="hidden md:block">
                  <WalletConnectButton />
               </div>
            </div>
            
             <Button asChild className="hidden md:flex bg-primary hover:bg-primary/90 animate-pulse-border-rare">
                <Link href="/battle">
                    <Swords className="mr-2 h-4 w-4" /> To Battle!
                </Link>
             </Button>

            <NotificationBell />

            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="h-6 w-6" />
                  <span className="sr-only">Toggle Menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-full h-full p-0 flex flex-col bg-background border-l border-border/50">
                <video
                    src={menuVideoUrl}
                    key={menuVideoUrl}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="absolute top-1/2 left-1/2 w-full h-full min-w-full min-h-full object-cover -z-20 -translate-x-1/2 -translate-y-1/2"
                />
                <div className="absolute inset-0 bg-black/80 -z-10" />

                <SheetHeader className="p-4 border-b border-white/10 flex-shrink-0 flex flex-row items-center justify-between">
                   <SheetClose asChild>
                    <Link href="/" className="flex items-center space-x-2">
                        <MechaSoulLogo className="h-8 w-auto text-primary-foreground" />
                        <span className="font-headline text-2xl font-bold text-white">MechaSoul Forge</span>
                    </Link>
                  </SheetClose>
                   <SheetClose asChild>
                      <Button variant="ghost" size="icon" className="text-white hover:bg-white/10 hover:text-white"><X className="h-6 w-6" /></Button>
                   </SheetClose>
                  <SheetTitle className="sr-only">Main Menu</SheetTitle>
                </SheetHeader>
                
                <div className="flex-grow flex flex-col min-h-0">
                    <div className="p-4 flex-shrink-0">
                         {user ? (
                           <div className="md:hidden p-3 rounded-md bg-black/30 border border-border/50 max-w-sm mx-auto">
                              <div className="flex items-center justify-between">
                                  <div className="flex items-center space-x-3">
                                      <Image 
                                          src="https://i.ibb.co/Kpg55CcY/Adobe-Express-20250422-1254090-1.png" 
                                          alt="VSD Lite" 
                                          width={48} 
                                          height={48} 
                                          className="h-8 w-8 rounded-full pointer-events-none"
                                          data-ai-hint="token currency"
                                      />
                                      <span className="text-lg font-semibold text-foreground">{vsdLiteBalance.toLocaleString()} VSD Lite</span>
                                  </div>
                                  <SheetClose asChild>
                                    <Button variant="outline" size="sm" className="text-primary border-primary hover:bg-primary/10" onClick={() => setIsPurchaseModalOpen(true)}>
                                      Get More
                                    </Button>
                                  </SheetClose>
                              </div>
                           </div>
                         ) : (
                           <div className="md:hidden">
                            <SheetClose asChild>
                                <Button asChild variant="outline" className="w-full bg-white/10 backdrop-blur-md border-white/20 text-white hover:bg-white/20 hover:text-white">
                                    <Link href="/login">
                                        <Wallet className="mr-2 h-5 w-5" />
                                        Sign In / Connect
                                    </Link>
                                </Button>
                            </SheetClose>
                           </div>
                         )}
                    </div>
                  
                    <ScrollArea className="flex-grow md:overflow-y-auto overflow-y-hidden">
                        <Tabs defaultValue="core" className="w-full max-w-lg mx-auto p-4">
                            <TabsList className={cn("grid w-full mx-auto bg-black/30 text-muted-foreground border border-border/50", isSuperAdmin ? "grid-cols-5" : "grid-cols-4")}>
                                <TabsTrigger value="core">Core</TabsTrigger>
                                <TabsTrigger value="social">Social</TabsTrigger>
                                <TabsTrigger value="intel">Intel</TabsTrigger>
                                <TabsTrigger value="account">Account</TabsTrigger>
                                {isSuperAdmin && <TabsTrigger value="admin">Admin</TabsTrigger>}
                            </TabsList>
                            <TabsContent value="core" className="mt-4">
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                    {coreNavItems.map(item => <MenuCard key={item.title} {...item} />)}
                                </div>
                            </TabsContent>
                             <TabsContent value="social" className="mt-4">
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                    {socialNavItems.map(item => <MenuCard key={item.title} {...item} />)}
                                </div>
                            </TabsContent>
                            <TabsContent value="intel" className="mt-4">
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                    {intelNavItems.map(item => <MenuCard key={item.title} {...item} />)}
                                </div>
                            </TabsContent>
                            <TabsContent value="account" className="mt-4">
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                    {accountNavItems.map(item => <MenuCard key={item.title} {...item} />)}
                                </div>
                            </TabsContent>
                            {isSuperAdmin && (
                                <TabsContent value="admin" className="mt-4">
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                        {adminNavItems.map(item => <MenuCard key={item.title} {...item} />)}
                                    </div>
                                </TabsContent>
                            )}
                        </Tabs>
                    </ScrollArea>
                    
                    <div className="p-4 mt-auto flex-shrink-0">
                       <SheetTrigger asChild>
                           <div id="web-series-teaser-trigger-placeholder" className="motion_popover md:col-span-1 col-span-2 rounded-lg cursor-pointer relative"
                            loading='lazy' 
                            data-id='oxjErUzO' 
                            data-play-type='' 
                            style={{width: '100%', height: '0', paddingTop: '56.25%', position: 'relative'}}
                            data-type='thumbnail'
                           ></div>
                       </SheetTrigger>
                    </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
      {user && (
        <>
          <VsdLitePurchaseModal
            isOpen={isPurchaseModalOpen}
            onOpenChange={setIsPurchaseModalOpen}
          />
          {isBountyEnabled && (
             <DailyBountyModal 
                isOpen={isBountyModalOpen}
                onOpenChange={setIsBountyModalOpen}
             />
          )}
        </>
      )}
    </>
  );
}
