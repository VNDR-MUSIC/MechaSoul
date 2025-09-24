
"use client";

import Link from 'next/link';
import { Gamepad2, ShieldCheck, Sparkles, Trophy, Users, Bot, CandlestickChart, Info, HelpCircle, User as UserIcon, Menu, Coins, Wallet, Route, Map, Briefcase, Theater, Lightbulb, FlaskConical, Award, Wand2, Settings } from 'lucide-react';
import WalletConnectButton from '@/components/game/WalletConnectButton';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { MechaSoulLogo } from '@/components/icons/MechaSoulLogo';
import { useAuth } from '@/contexts/AuthContext';
import { useState } from 'react';
import { VsdLitePurchaseModal } from '@/components/game/VsdLitePurchaseModal';
import Image from 'next/image';
import { Separator } from '../ui/separator';
import { cn } from '@/lib/utils';

const SUPER_ADMINS = ['support@vndrmusic.com'];

const gameplayNavItems = [
  { href: '/forge', label: 'Forge', icon: <Sparkles className="h-5 w-5" /> },
  { href: '/my-mechas', label: 'My Mechas', icon: <Bot className="h-5 w-5" /> },
  { href: '/my-pilots', label: 'My Pilots', icon: <UserIcon className="h-5 w-5" /> },
  { href: '/battle', label: 'Battle Hub', icon: <Gamepad2 className="h-5 w-5" /> },
  { href: '/order', label: 'Marketplace', icon: <CandlestickChart className="h-5 w-5" /> },
  { href: '/championship', label: 'Championship', icon: <Trophy className="h-5 w-5" /> },
];

const universeNavItems = [
  { href: '/legacy', label: 'The HyperForge Legacy', icon: <Award className="h-5 w-5" /> },
  { href: '/roadmap', label: 'Roadmap', icon: <Map className="h-5 w-5" /> },
  { href: '/how-it-works', label: 'How It Works', icon: <Info className="h-5 w-5" /> },
  { href: '/hidden-agenda', label: 'The Vision', icon: <Lightbulb className="h-5 w-5" /> },
  { href: '/faq', label: 'FAQ', icon: <HelpCircle className="h-5 w-5" /> },
];

const userNavItems = [
  { href: '/profile', label: 'Profile & Data', icon: <UserIcon className="h-5 w-5" /> },
];

const adminNavItems = [
  { href: '/super-admin', label: 'Super Admin', icon: <ShieldCheck className="h-5 w-5" /> },
  { href: '/theme-studio', label: 'Theme Studio', icon: <Wand2 className="h-5 w-5" /> },
  { href: '/test-generating', label: 'AI Testbed', icon: <FlaskConical className="h-5 w-5" /> },
  { href: '/readiness', label: 'Readiness', icon: <Settings className="h-5 w-5" /> },
];

const NavLink = ({ href, label, icon, onClick }: { href: string; label: string; icon: React.ReactNode; onClick: () => void; }) => (
    <Link
        href={href}
        onClick={onClick}
        className="text-lg font-medium transition-colors hover:text-primary flex items-center gap-3 py-2 rounded-md -mx-2 px-2"
    >
        <div className="text-primary">{icon}</div>
        {label}
    </Link>
);


export default function Header() {
  const { user, vsdLiteBalance } = useAuth();
  const [isPurchaseModalOpen, setIsPurchaseModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const isSuperAdmin = user?.email && SUPER_ADMINS.includes(user.email);

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 max-w-screen-2xl items-center justify-between">
          <Link href="/" className="flex items-center space-x-2">
            <MechaSoulLogo className="h-8 w-auto text-primary" />
            <span className="font-headline text-xl font-bold text-foreground hidden sm:inline-block">MechaSoul Forge</span>
          </Link>

          <div className="flex items-center space-x-3">
            <div className="hidden md:flex items-center gap-4">
              {user && (
                <div className="flex items-center space-x-2 p-2 rounded-md bg-card/50 border border-border/30">
                  <Image 
                      src="https://indiemedia.llc/vsdlogo.jpg" 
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
            
            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="h-6 w-6" />
                  <span className="sr-only">Toggle Menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className={cn(
                "w-[300px] sm:w-[350px] p-0 flex flex-col",
                "bg-menu-gradient bg-[length:200%_200%] animate-menu-gradient"
              )}>
                <SheetHeader className="p-6 border-b border-white/10">
                  <SheetTitle>
                     <Link href="/" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center space-x-2">
                        <MechaSoulLogo className="h-8 w-auto text-primary" />
                        <span className="font-headline text-xl font-bold">MechaSoul Forge</span>
                    </Link>
                  </SheetTitle>
                </SheetHeader>
                <div className="flex-grow p-6 overflow-y-auto">
                    <nav className="flex flex-col space-y-4">
                        <div>
                            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">Gameplay</h3>
                            <div className="flex flex-col space-y-1">
                                {gameplayNavItems.map(item => <NavLink key={item.label} {...item} onClick={() => setIsMobileMenuOpen(false)} />)}
                            </div>
                        </div>
                         <Separator className="bg-white/10" />
                        <div>
                            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">Universe</h3>
                            <div className="flex flex-col space-y-1">
                                {universeNavItems.map(item => <NavLink key={item.label} {...item} onClick={() => setIsMobileMenuOpen(false)} />)}
                            </div>
                        </div>
                        <Separator className="bg-white/10" />
                        <div>
                             <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">Account</h3>
                            <div className="flex flex-col space-y-1">
                                {userNavItems.map(item => <NavLink key={item.label} {...item} onClick={() => setIsMobileMenuOpen(false)} />)}
                            </div>
                        </div>
                        
                        {isSuperAdmin && (
                            <>
                                <Separator className="bg-white/10" />
                                <div>
                                    <h3 className="text-sm font-semibold text-destructive/80 uppercase tracking-wider mb-2">Admin Area</h3>
                                    <div className="flex flex-col space-y-1">
                                    {adminNavItems.map((item) => (
                                        <Link
                                            key={item.label}
                                            href={item.href}
                                            onClick={() => setIsMobileMenuOpen(false)}
                                            className="text-lg font-medium transition-colors hover:text-destructive text-destructive/80 flex items-center gap-3 py-2 rounded-md -mx-2 px-2"
                                        >
                                            <div className="text-destructive/80">{item.icon}</div>
                                            {item.label}
                                        </Link>
                                    ))}
                                    </div>
                                </div>
                            </>
                        )}
                  </nav>
                </div>
                <div className="p-6 border-t border-white/10">
                  {user && (
                    <div className="flex items-center justify-between mb-4 p-2 rounded-md bg-black/30 border border-border/50">
                        <div className="flex items-center space-x-2">
                            <Image 
                                src="https://indiemedia.llc/vsdlogo.jpg" 
                                alt="VSD Lite" 
                                width={24} 
                                height={24} 
                                className="rounded-full"
                                data-ai-hint="token currency"
                            />
                            <span className="text-md font-semibold text-foreground">{vsdLiteBalance.toLocaleString()} VSD Lite</span>
                        </div>
                        <Button variant="outline" size="sm" className="text-primary border-primary hover:bg-primary/10" onClick={() => setIsPurchaseModalOpen(true)}>
                          Get More
                        </Button>
                    </div>
                  )}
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
