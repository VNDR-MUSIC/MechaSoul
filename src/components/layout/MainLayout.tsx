
import type { ReactNode } from 'react';
import Header from './Header';
import Footer from './Footer';
import { cn } from '@/lib/utils';

interface MainLayoutProps {
  children: ReactNode;
  className?: string;
}

export default function MainLayout({ children, className }: MainLayoutProps) {
  return (
    <div className={cn("flex flex-col min-h-screen", className)}>
      <Header />
      <main className="flex-grow">
        <div className="container mx-auto px-4 py-8 max-w-screen-2xl">
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}
