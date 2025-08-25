

"use client";

import { Button } from '@/components/ui/button';
import { Wallet, LogOut, UserCircle, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { auth, googleProvider } from '@/lib/firebase';
import { signInWithPopup, signOut } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';

export default function WalletConnectButton() {
  const { user, loading } = useAuth();
  const { toast } = useToast();

  const handleGoogleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      toast({ title: "Signed In Successfully!", description: "Welcome back!" });
    } catch (error: any) {
      console.error("Error signing in with Google: ", error);
      let description = "An unknown error occurred.";
      if (error.code === 'auth/unauthorized-domain') {
          description = "This domain (localhost) is not authorized for sign-in in your Firebase project. Please add it to the authorized domains in the Firebase Authentication console to enable local development sign-in.";
      } else if (error.message) {
          description = error.message;
      }
      toast({ variant: "destructive", title: "Sign In Failed", description: description, duration: 9000 });
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      toast({ title: "Signed Out", description: "You have been signed out." });
    } catch (error: any) {
      console.error("Error signing out: ", error);
      toast({ variant: "destructive", title: "Sign Out Failed", description: error.message });
    }
  };

  if (loading) {
    return (
      <Button variant="outline" size="sm" disabled>
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Loading...
      </Button>
    );
  }

  if (user) {
    return (
      <div className="flex items-center space-x-3">
        <div className="flex items-center gap-2 text-sm">
          {user.photoURL ? (
            <Image src={user.photoURL} alt="User avatar" width={28} height={28} className="rounded-full" data-ai-hint="user avatar"/>
          ) : (
            <UserCircle className="h-7 w-7 text-muted-foreground" />
          )}
          <div>
            <p className="font-medium text-foreground truncate max-w-[100px] sm:max-w-[150px]">{user.displayName || 'User'}</p>
            <p className="text-xs text-muted-foreground truncate max-w-[100px] sm:max-w-[150px]">{user.email}</p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={handleSignOut} className="border-accent text-accent hover:bg-accent hover:text-accent-foreground">
          <LogOut className="mr-0 sm:mr-2 h-4 w-4" />
          <span className="hidden sm:inline">Disconnect</span>
        </Button>
      </div>
    );
  }

  return (
    <Button onClick={handleGoogleSignIn} variant="default" className="bg-primary hover:bg-primary/90 text-primary-foreground">
      <Wallet className="mr-2 h-5 w-5" />
      Sign In / Connect
    </Button>
  );
}
