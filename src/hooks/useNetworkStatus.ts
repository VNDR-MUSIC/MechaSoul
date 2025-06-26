
'use client';

import { useState, useEffect } from 'react';

/**
 * A custom hook to monitor the user's network connection status.
 * @returns {boolean} `true` if the user is online, `false` otherwise.
 */
export function useNetworkStatus(): boolean {
  // Initialize state with a default of true, but immediately check the actual status.
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    // Set the initial status from the browser's navigator object.
    if (typeof window !== 'undefined' && typeof window.navigator !== 'undefined') {
        setIsOnline(window.navigator.onLine);
    }

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    // Add event listeners to update the status when the network connection changes.
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Cleanup function to remove event listeners when the component unmounts.
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []); // Empty dependency array ensures this effect runs only once on mount.

  return isOnline;
}
