
"use client";

import type { LucideProps } from 'lucide-react';
import { Bot, UserCircle, ImageIcon, Image as LucideImage, BookOpen, Users, QrCode as LucideQrCode, Trophy as LucideTrophy, Package as LucidePackage, Camera as LucideCamera } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ImagePlaceholderProps {
  iconType?: 'mecha' | 'pilot' | 'generic' | 'book-open' | 'bot' | 'users' | 'qr-code' | 'trophy' | 'package' | 'camera' | React.ElementType<LucideProps>;
  className?: string;
  dataAiHint?: string;
  aspectRatio?: string; 
}

export function ImagePlaceholder({
  iconType = 'generic',
  className,
  dataAiHint,
  aspectRatio = 'aspect-[3/4]', 
}: ImagePlaceholderProps) {
  let IconComponent: React.ElementType<LucideProps>;

  if (typeof iconType === 'string') {
    switch (iconType) {
      case 'mecha':
        IconComponent = Bot;
        break;
      case 'pilot':
        IconComponent = UserCircle;
        break;
      case 'book-open':
        IconComponent = BookOpen;
        break;
      case 'bot':
        IconComponent = Bot;
        break;
      case 'users':
        IconComponent = Users;
        break;
      case 'qr-code':
        IconComponent = LucideQrCode;
        break;
      case 'trophy':
        IconComponent = LucideTrophy;
        break;
      case 'package':
        IconComponent = LucidePackage;
        break;
      case 'camera':
        IconComponent = LucideCamera;
        break;
      case 'generic':
      default:
        IconComponent = LucideImage; 
    }
  } else {
    IconComponent = iconType;
  }

  return (
    <div
      className={cn(
        'w-full bg-muted/40 rounded-md flex items-center justify-center overflow-hidden border border-border/30',
        aspectRatio,
        className
      )}
      data-ai-hint={dataAiHint}
      role="img"
      aria-label={dataAiHint || 'Placeholder image'}
    >
      <IconComponent className="w-1/3 h-1/3 text-muted-foreground/60" />
    </div>
  );
}
