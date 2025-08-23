
'use client';

import type { ReactNode } from 'react';
import { createContext, useContext } from 'react';

// This context is no longer needed with a static video,
// but we keep the file and a basic structure to avoid breaking imports
// in case it's used elsewhere conceptually, though it shouldn't be active.

interface BackgroundVideoContextType {
  // The function is now a no-op as the video is static.
  setOverrideVideoUrl: (url: string | null) => void;
}

export const BackgroundVideoContext = createContext<BackgroundVideoContextType | undefined>(
  undefined
);

export function useBackgroundVideo() {
  const context = useContext(BackgroundVideoContext);
  // It's safe to return a dummy implementation as the provider is also gone.
  return context || { setOverrideVideoUrl: () => {} };
}
