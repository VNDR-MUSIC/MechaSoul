
"use client"; // Add "use client" because we're using hooks (useAuth, useState)

import Link from 'next/link';
import { Gamepad2, ShieldCheck, Sparkles, Trophy, Users, Bot, CandlestickChart, Info, HelpCircle, Gift, User as UserIcon, Menu, Coins, Wallet } from 'lucide-react';
import WalletConnectButton from '@/components/game/WalletConnectButton';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { MechaSoulLogo } from '@/components/icons/MechaSoulLogo';
import { useAuth } from '@/contexts/AuthContext';
import { useState } from 'react';
import { VsdLitePurchaseModal } from '@/components/game/VsdLitePurchaseModal'; // Import the new modal
import Image from 'next/image';

const SUPER_ADMINS = ['support@vndrmusic.com']; 

const navItems = [
  { href: '/forge', label: 'Forge', icon: <Sparkles className="h-5 w-5" /> },
  { href: '/my-mechas', label: 'My Mechas', icon: <Bot className="h-5 w-5" /> },
  { href: '/battle', label: 'Battle', icon: <Gamepad2 className="h-5 w-5" /> },
  { href: '/profile', label: 'Profile', icon: <UserIcon className="h-5 w-5" /> },
  { href: '/order', label: 'Order', icon: <CandlestickChart className="h-5 w-5" /> },
  { href: '/championship', label: 'Championship', icon: <Trophy className="h-5 w-5" /> },
  { href: '/legacy', label: 'Legacy', icon: <Gift className="h-5 w-5" /> },
  { href: '/how-it-works', label: 'How It Works', icon: <Info className="h-5 w-5" /> },
  { href: '/faq', label: 'FAQ', icon: <HelpCircle className="h-5 w-5" /> },
];

const adminNavItems = [
    { href: '/super-admin', label: 'Super Admin', icon: <ShieldCheck className="h-5 w-5" /> }
]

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
            <span className="font-headline text-xl font-bold text-foreground">MechaSoul Forge</span>
          </Link>

          <nav className="hidden lg:flex items-center space-x-6 text-sm font-medium">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="transition-colors hover:text-primary text-foreground/80 flex items-center gap-2"
              >
                {item.icon}
                {item.label}
              </Link>
            ))}
            {isSuperAdmin && adminNavItems.map((item) => (
                 <Link
                    key={item.label}
                    href={item.href}
                    className="transition-colors hover:text-destructive text-destructive/80 flex items-center gap-2"
                >
                    {item.icon}
                    {item.label}
                </Link>
            ))}
          </nav>

          <div className="flex items-center space-x-3">
            {user && (
              <div className="hidden sm:flex items-center space-x-2 p-2 rounded-md bg-card/50 border border-border/30">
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
            <div className="hidden md:block">
             <WalletConnectButton />
            </div>
          </div>

          <div className="lg:hidden flex items-center gap-2">
            {user && (
                <Button variant="ghost" size="icon" className="h-8 w-8 text-primary hover:text-primary/80" onClick={() => setIsPurchaseModalOpen(true)} title="Get VSD Lite">
                  <Coins className="h-5 w-5" />
                </Button>
            )}
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="h-6 w-6" />
                  <span className="sr-only">Toggle Menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] sm:w-[350px] bg-background p-0 flex flex-col">
                <SheetHeader className="p-6 border-b">
                  <SheetTitle>
                     <Link href="/" className="flex items-center space-x-2">
                        <MechaSoulLogo className="h-8 w-auto text-primary" />
                        <span className="font-headline text-xl font-bold">MechaSoul Forge</span>
                    </Link>
                  </SheetTitle>
                </SheetHeader>
                <div className="flex-grow p-6 overflow-y-auto">
                  <nav className="flex flex-col space-y-3">
                    {navItems.map((item) => (
                      <Link
                        key={item.label}
                        href={item.href}
                        className="text-lg font-medium transition-colors hover:text-primary flex items-center gap-3 py-2"
                      >
                        {item.icon}
                        {item.label}
                      </Link>
                    ))}
                    {isSuperAdmin && adminNavItems.map((item) => (
                        <Link
                            key={item.label}
                            href={item.href}
                            className="text-lg font-medium transition-colors hover:text-destructive text-destructive/80 flex items-center gap-3 py-2"
                        >
                            {item.icon}
                            {item.label}
                        </Link>
                    ))}
                  </nav>
                </div>
                <div className="p-6 border-t">
                  {user && (
                    <div className="flex items-center justify-between mb-4 p-2 rounded-md bg-card/80 border border-border/50">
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
                  <WalletConnectButton />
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
