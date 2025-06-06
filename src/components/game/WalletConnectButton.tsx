"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Wallet, CheckCircle, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function WalletConnectButton() {
  const [isConnected, setIsConnected] = useState(false);
  const [address, setAddress] = useState<string | null>(null);
  const [balance, setBalance] = useState<string | null>(null);

  // Avoid hydration errors with localStorage
  useEffect(() => {
    const storedConnected = localStorage.getItem('walletConnected') === 'true';
    if (storedConnected) {
      setIsConnected(true);
      setAddress('0x1234...AbCd'); // Mock address
      setBalance('1,250 VSD'); // Mock balance
    }
  }, []);


  const handleConnect = () => {
    setIsConnected(true);
    setAddress('0x1234...AbCd'); // Mock address
    setBalance('1,250 VSD'); // Mock balance
    localStorage.setItem('walletConnected', 'true');
  };

  const handleDisconnect = () => {
    setIsConnected(false);
    setAddress(null);
    setBalance(null);
    localStorage.removeItem('walletConnected');
  };

  if (isConnected) {
    return (
      <div className="flex items-center space-x-3">
        <div className="text-sm">
          <p className="font-medium text-foreground">{address}</p>
          <p className="text-xs text-muted-foreground">{balance}</p>
        </div>
        <Button variant="outline" size="sm" onClick={handleDisconnect} className="border-accent text-accent hover:bg-accent hover:text-accent-foreground">
          <LogOut className="mr-2 h-4 w-4" />
          Disconnect
        </Button>
      </div>
    );
  }

  return (
    <Button onClick={handleConnect} variant="default" className="bg-primary hover:bg-primary/90 text-primary-foreground">
      <Wallet className="mr-2 h-5 w-5" />
      Connect Wallet
    </Button>
  );
}
