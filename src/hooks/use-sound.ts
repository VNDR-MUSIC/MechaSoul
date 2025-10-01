
'use client';

import { useCallback } from 'react';

type SoundEffect = 'click' | 'menu-open' | 'menu-close' | 'success' | 'error';

const soundFiles: Record<SoundEffect, string> = {
  click: '/sounds/ui_click.wav',
  'menu-open': '/sounds/ui_menu-open.wav',
  'menu-close': '/sounds/ui_menu-close.wav',
  success: '/sounds/ui_success.wav',
  error: '/sounds/ui_error.wav',
};

export const useSound = () => {
  const playSound = useCallback((sound: SoundEffect) => {
    const player = document.getElementById('ui-audio-player') as HTMLAudioElement | null;
    if (player) {
      player.src = soundFiles[sound];
      player.play().catch(e => console.error(`Failed to play sound: ${sound}`, e));
    }
  }, []);

  return { playSound };
};
