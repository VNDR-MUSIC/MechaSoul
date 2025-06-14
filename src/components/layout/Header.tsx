
import Link from 'next/link';
import { Gamepad2, ShieldCheck, Sparkles, Trophy, Users, Bot, CandlestickChart, Info, HelpCircle, Gift, User as UserIcon } from 'lucide-react'; // Removed FlaskConical
import WalletConnectButton from '@/components/game/WalletConnectButton';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Menu } from 'lucide-react';
import { MechaSoulLogo } from '@/components/icons/MechaSoulLogo';

const navItems = [
  { href: '/forge', label: 'Forge', icon: <Sparkles className="h-5 w-5" /> },
  { href: '/battle', label: 'Battle', icon: <Gamepad2 className="h-5 w-5" /> },
  { href: '/order', label: 'Order', icon: <CandlestickChart className="h-5 w-5" /> },
  { href: '/championship', label: 'Championship', icon: <Trophy className="h-5 w-5" /> },
  { href: '/my-mechas', label: 'My Mechas', icon: <Bot className="h-5 w-5" /> },
  { href: '/profile', label: 'Profile', icon: <UserIcon className="h-5 w-5" /> },
  { href: '/legacy', label: 'Legacy', icon: <Gift className="h-5 w-5" /> },
  { href: '/how-it-works', label: 'How It Works', icon: <Info className="h-5 w-5" /> },
  { href: '/faq', label: 'FAQ', icon: <HelpCircle className="h-5 w-5" /> },
  // { href: '/test-generating', label: 'API Tests', icon: <FlaskConical className="h-5 w-5" /> }, // Hidden
];

export default function Header() {
  return (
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
        </nav>

        <div className="hidden md:flex items-center space-x-4">
          <WalletConnectButton />
        </div>

        <div className="lg:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
                <span className="sr-only">Toggle Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[350px] bg-background p-6">
              <SheetHeader className="sr-only">
                <SheetTitle>Main Navigation Menu</SheetTitle>
              </SheetHeader>
              <div className="flex flex-col space-y-6 h-full">
                <Link href="/" className="flex items-center space-x-2 mb-4">
                   <MechaSoulLogo className="h-8 w-auto text-primary" />
                  <span className="font-headline text-xl font-bold">MechaSoul Forge</span>
                </Link>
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
                </nav>
                <div className="mt-auto pt-6">
                  <WalletConnectButton />
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
