
'use client';

import type { ReactNode } from 'react';
import { createContext, useContext } from 'react';

interface BackgroundVideoContextType {
  setOverrideVideoUrl: (url: string | null) => void;
}

// Create a context with an undefined default value.
// The actual provider will be in AppClientLayout.
export const BackgroundVideoContext = createContext<BackgroundVideoContextType | undefined>(
  undefined
);

export function useBackgroundVideo() {
  const context = useContext(BackgroundVideoContext);
  if (context === undefined) {
    throw new Error('useBackgroundVideo must be used within a BackgroundVideoProvider, which is typically part of AppClientLayout.');
  }
  return context;
}
