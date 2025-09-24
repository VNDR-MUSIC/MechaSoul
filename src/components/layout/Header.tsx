
"use client";

import Link from 'next/link';
import { Gamepad2, ShieldCheck, Sparkles, Trophy, Users, Bot, CandlestickChart, Info, HelpCircle, User as UserIcon, Menu, Coins, Wallet, Route, Map, Briefcase, Theater, Lightbulb, FlaskConical, Award, Wand2, Settings, History } from 'lucide-react';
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

const SUPER_ADMINS = ['support@vndrmusic.com', 'prestoniphone@gmail.com'];

const MenuCard = ({ href, title, description, icon, className, imageUrl, gradient }: { href: string; title: string; description: string; icon: React.ReactNode; className?: string; imageUrl?: string, gradient?: string }) => (
    <SheetClose asChild>
        <Link href={href} className={cn(
            "group relative block w-full rounded-lg overflow-hidden border border-white/10 hover:border-primary/50 transition-all duration-300 shadow-lg h-36",
            className
        )}>
             {imageUrl ? (
                <Image
                    src={imageUrl}
                    alt={title}
                    fill
                    style={{ objectFit: 'cover' }}
                    className="z-0 opacity-40 group-hover:opacity-60 transition-opacity duration-300"
                />
            ) : (
                 <div className={cn("absolute inset-0 z-0 bg-gradient-to-br", gradient)} />
            )}
            <div className="absolute inset-0 bg-black/60 group-hover:bg-black/70 transition-colors" />
            <div className="relative flex flex-col justify-end h-full p-4 text-white">
                <div className="mb-2 text-primary group-hover:text-accent transition-colors duration-300">{icon}</div>
                <h4 className="font-headline text-lg font-semibold">{title}</h4>
                <p className="text-xs text-white/70 group-hover:text-white/90 transition-colors duration-300">{description}</p>
            </div>
        </Link>
    </SheetClose>
);


const gameplayNavItems = [
  { href: '/forge', title: 'The Forge', description: 'Create Mechas & Pilots.', icon: <Sparkles size={24} />, imageUrl: 'https://vsd-public-bucket.storage.googleapis.com/menu-forge.png', gradient: 'from-blue-900/80 via-purple-900/80 to-blue-900/80' },
  { href: '/my-mechas', title: 'Mecha Hangar', description: 'Manage your bot collection.', icon: <Bot size={24} />, className: 'md:col-span-2', imageUrl: 'https://vsd-public-bucket.storage.googleapis.com/menu-hangar.png', gradient: 'from-cyan-900/80 via-blue-900/80 to-cyan-900/80' },
  { href: '/my-pilots', title: 'Pilot Roster', description: 'View your recruited pilots.', icon: <UserIcon size={24} />, imageUrl: 'https://vsd-public-bucket.storage.googleapis.com/menu-pilots.png', gradient: 'from-teal-900/80 via-cyan-900/80 to-teal-900/80' },
  { href: '/battle', title: 'Battle Hub', description: 'Challenge rivals.', icon: <Gamepad2 size={24} />, imageUrl: 'https://vsd-public-bucket.storage.googleapis.com/menu-battle.png', gradient: 'from-red-900/80 via-orange-900/80 to-red-900/80' },
  { href: '/order', title: 'Marketplace', description: 'Buy & sell Mechas.', icon: <CandlestickChart size={24} />, imageUrl: 'https://vsd-public-bucket.storage.googleapis.com/menu-market.png', gradient: 'from-green-900/80 via-teal-900/80 to-green-900/80' },
  { href: '/championship', title: 'Championship', description: 'Climb the leaderboards.', icon: <Trophy size={24} />, className: 'md:col-span-2', imageUrl: 'https://vsd-public-bucket.storage.googleapis.com/menu-leaderboard.png', gradient: 'from-amber-900/80 via-yellow-900/80 to-amber-900/80' },
  { href: '/replays', title: 'Battle Replays', description: 'Watch past battles.', icon: <History size={24} />, imageUrl: 'https://vsd-public-bucket.storage.googleapis.com/menu-replays.png', gradient: 'from-indigo-900/80 via-violet-900/80 to-indigo-900/80' },
];

const universeNavItems = [
  { href: '/web-series', title: 'Web Series', description: 'Coming Soon.', icon: <Theater size={24} />, imageUrl: 'https://vsd-public-bucket.storage.googleapis.com/menu-webseries.png', gradient: 'from-rose-900/80 via-pink-900/80 to-rose-900/80' },
  { href: '/how-it-works', title: 'How It Works', description: 'Learn the game mechanics.', icon: <Info size={24} />, className: 'md:col-span-2', imageUrl: 'https://vsd-public-bucket.storage.googleapis.com/menu-how.png', gradient: 'from-sky-900/80 via-blue-900/80 to-sky-900/80' },
  { href: '/roadmap', title: 'Roadmap', description: 'See our future plans.', icon: <Map size={24} />, imageUrl: 'https://vsd-public-bucket.storage.googleapis.com/menu-roadmap.png', gradient: 'from-lime-900/80 via-green-900/80 to-lime-900/80' },
  { href: '/legacy', title: 'The Legacy', description: 'Discover the tournament\'s story.', icon: <Award size={24} />, imageUrl: 'https://vsd-public-bucket.storage.googleapis.com/menu-legacy.png', gradient: 'from-yellow-800/80 via-amber-900/80 to-yellow-800/80' },
];

const userNavItems = [
  { href: '/profile', title: 'Profile & Data', description: 'Manage your account.', icon: <UserIcon size={24} />, imageUrl: 'https://vsd-public-bucket.storage.googleapis.com/menu-profile.png', gradient: 'from-gray-800/80 via-slate-900/80 to-gray-800/80' },
  { href: '/faq', title: 'FAQ', description: 'Find answers.', icon: <HelpCircle size={24} />, imageUrl: 'https://vsd-public-bucket.storage.googleapis.com/menu-faq.png', gradient: 'from-emerald-900/80 via-teal-900/80 to-emerald-900/80' },
  { href: '/hidden-agenda', title: 'The Vision', description: 'Our deeper purpose.', icon: <Lightbulb size={24} />, className: 'md:col-span-2', imageUrl: 'https://vsd-public-bucket.storage.googleapis.com/menu-vision.png', gradient: 'from-purple-900/80 via-violet-900/80 to-purple-900/80' },
];

const adminNavItems = [
  { href: '/super-admin', title: 'Super Admin', description: 'Manage users and platform.', icon: <ShieldCheck size={24} />, imageUrl: 'https://vsd-public-bucket.storage.googleapis.com/menu-admin.png', gradient: 'from-red-900/80 via-red-800/80 to-red-900/80' },
  { href: '/theme-studio', title: 'Theme Studio', description: 'Customize app visuals.', icon: <Wand2 size={24} />, imageUrl: 'https://vsd-public-bucket.storage.googleapis.com/menu-theme.png', gradient: 'from-fuchsia-900/80 via-pink-900/80 to-fuchsia-900/80' },
  { href: '/test-generating', title: 'AI Testbed', description: 'Test generation functions.', icon: <FlaskConical size={24} />, className: 'md:col-span-2', imageUrl: 'https://vsd-public-bucket.storage.googleapis.com/menu-testbed.png', gradient: 'from-orange-900/80 via-amber-900/80 to-orange-900/80' },
];


export default function Header() {
  const { user, vsdLiteBalance } = useAuth();
  const [isPurchaseModalOpen, setIsPurchaseModalOpen] = useState(false);
  
  const isSuperAdmin = user?.email && SUPER_ADMINS.includes(user.email);

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 max-w-screen-2xl items-center justify-between">
          <Link href="/" className="flex items-center space-x-2">
            <MechaSoulLogo className="h-8 w-auto text-primary" />
            <span className="font-headline text-xl font-bold text-glow-white-extreme hidden sm:inline-block">MechaSoul Forge</span>
          </Link>

          <div className="flex items-center space-x-3">
            <div className="hidden md:flex items-center gap-4">
              {user && (
                <div className="flex items-center space-x-2 p-2 rounded-md bg-card/50 border border-border/30">
                  <Image 
                      src="https://i.ibb.co/Kpg55CcY/Adobe-Express-20250422-1254090-1.png" 
                      alt="VSD Lite" 
                      width={20} 
                      height={20} 
                      className="rounded-full"
                      data-ai-hint="token currency"
                  />
                  <span className="text-sm font-semibold text-foreground">{vsdLiteBalance.toLocaleString()}</span>
                  <Button variant="ghost" size="icon" className="h-6 w-6 text-primary hover:text-primary/80" onClick={() => setIsPurchaseModalOpen(true)} title="Get VSD Lite">
                    <Coins className="h-4 w-4" />
                  </Button>
                </div>
              )}
              <WalletConnectButton />
            </div>
            
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="h-6 w-6" />
                  <span className="sr-only">Toggle Menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-full h-full p-0 flex flex-col bg-background/95 backdrop-blur-lg">
                <SheetHeader className="p-4 border-b border-white/10 flex flex-row items-center justify-between flex-shrink-0">
                  <SheetTitle>
                     <Link href="/" className="flex items-center space-x-2">
                        <MechaSoulLogo className="h-8 w-auto text-primary" />
                        <span className="font-headline text-2xl font-bold text-glow-white-extreme">MechaSoul Forge</span>
                    </Link>
                  </SheetTitle>
                   <SheetClose asChild>
                      <Button variant="ghost" size="icon"><Menu className="h-6 w-6" /></Button>
                   </SheetClose>
                </SheetHeader>
                <ScrollArea className="flex-grow">
                  <div className="flex flex-col items-center justify-center p-4 md:p-6 min-h-full">
                      <div className="w-full max-w-4xl mx-auto space-y-8">
                         {user && (
                            <div className="mb-8">
                                <div className="flex items-center justify-between p-3 rounded-md bg-black/30 border border-border/50 max-w-sm mx-auto">
                                    <div className="flex items-center space-x-3">
                                        <Image 
                                            src="https://i.ibb.co/Kpg55CcY/Adobe-Express-20250422-1254090-1.png" 
                                            alt="VSD Lite" 
                                            width={28} 
                                            height={28} 
                                            className="rounded-full"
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
                          )}
                        <div>
                            <h3 className="text-xl font-bold text-glow-white-extreme uppercase tracking-wider mb-4 px-1">Gameplay</h3>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                {gameplayNavItems.map(item => <MenuCard key={item.title} {...item} />)}
                            </div>
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-glow-white-extreme uppercase tracking-wider mb-4 px-1">Universe &amp; Lore</h3>
                             <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                {universeNavItems.filter(item => item.href !== '/legacy').map(item => <MenuCard key={item.title} {...item} />)}
                            </div>
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-glow-white-extreme uppercase tracking-wider mb-4 px-1">Account &amp; Info</h3>
                             <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                {userNavItems.map(item => <MenuCard key={item.title} {...item} />)}
                            </div>
                        </div>
                        
                        {isSuperAdmin && (
                             <div>
                                <h3 className="text-xl font-bold text-glow-white-extreme uppercase tracking-wider mb-4 px-1">Admin Area</h3>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                {adminNavItems.map(item => <MenuCard key={item.title} {...item} />)}
                                </div>
                            </div>
                        )}
                      </div>
                  </div>
                </ScrollArea>
                <div className="p-4 border-t border-white/10 mt-auto flex-shrink-0">
                  <div className="md:hidden">
                    <WalletConnectButton />
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
      {user && (
        <VsdLitePurchaseModal
          isOpen={isPurchaseModalOpen}
          onOpenChange={setIsPurchaseModalOpen}
        />
      )}
    </>
  );
}
