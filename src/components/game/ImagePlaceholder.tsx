
"use client";

import type { LucideProps } from 'lucide-react';
import { Bot, UserCircle, ImageIcon, Image as LucideImage } from 'lucide-react'; // Added ImageIcon as default
import { cn } from '@/lib/utils';

interface ImagePlaceholderProps {
  iconType?: 'mecha' | 'pilot' | 'generic' | React.ElementType<LucideProps>;
  className?: string;
  dataAiHint?: string;
  aspectRatio?: string; // e.g., 'aspect-[3/4]', 'aspect-video', 'aspect-square'
}

export function ImagePlaceholder({
  iconType = 'generic',
  className,
  dataAiHint,
  aspectRatio = 'aspect-[3/4]', // Default aspect ratio, often for portraits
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
      case 'generic':
      default:
        IconComponent = LucideImage; // Using Lucide's Image icon for generic placeholders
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
