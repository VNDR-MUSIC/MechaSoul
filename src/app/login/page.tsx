
"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { auth, googleProvider } from '@/lib/firebase';
import { signInWithPopup } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, LogIn } from 'lucide-react';
import { MechaSoulLogo } from '@/components/icons/MechaSoulLogo';
import Image from 'next/image';

export default function LoginPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    if (!loading && user) {
      router.push('/my-mechas');
    }
  }, [user, loading, router]);

  const handleGoogleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      toast({ title: "Signed In Successfully!", description: "Welcome to the HyperForge Protocol!" });
      router.push('/my-mechas');
    } catch (error: any) {
      console.error("Error signing in with Google: ", error);
      let description = "An unknown error occurred.";
      if (error.code === 'auth/unauthorized-domain') {
          description = "This domain is not authorized for sign-in. Please contact support.";
      } else if (error.code === 'auth/popup-closed-by-user') {
          description = "The sign-in window was closed before completing. Please try again.";
      } else if (error.message) {
          description = error.message;
      }
      toast({ variant: "destructive", title: "Sign In Failed", description: description, duration: 9000 });
    }
  };

  if (loading || user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
        <p className="mt-4 text-xl text-muted-foreground">Loading Your Profile...</p>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-200px)] px-4">
      <Card className="w-full max-w-md bg-card/80 backdrop-blur-md">
        <CardHeader className="text-center">
          <MechaSoulLogo className="h-16 w-auto mx-auto text-primary" />
          <CardTitle className="font-headline text-3xl mt-4">Welcome to MechaSoul</CardTitle>
          <CardDescription className="text-lg">Sign in to access the HyperForge Protocol.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleGoogleSignIn} className="w-full text-lg py-6" size="lg">
             <Image src="/google-logo.svg" alt="Google" width={24} height={24} className="mr-3 bg-white rounded-full p-0.5" data-ai-hint="google logo"/>
             Sign In with Google
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

// NOTE: You will need to add the google-logo.svg to your public directory for the button icon to appear.
// I will add a placeholder for now.
