
"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { auth, googleProvider } from '@/lib/firebase';
import { signInWithPopup } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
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

  if (loading || (!loading && user)) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
        <p className="mt-4 text-xl text-muted-foreground">Loading Your Profile...</p>
      </div>
    );
  }

  return (
    <div className="relative flex items-center justify-center min-h-[calc(100vh-200px)] px-4 py-12">
        <div className="absolute inset-0 -z-10">
            <Image 
                src="https://storage.googleapis.com/vsd-public-bucket/login-bg.png"
                alt="Mecha Hangar Background"
                fill
                style={{ objectFit: 'cover' }}
                className="opacity-20"
                data-ai-hint="hangar mecha"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent"></div>
        </div>
      <Card className="w-full max-w-md bg-card/80 backdrop-blur-md border-primary/20 shadow-2xl shadow-primary/30 animate-fadeIn">
        <CardHeader className="text-center p-8">
          <MechaSoulLogo className="h-20 w-auto mx-auto text-primary animate-pulse" />
          <CardTitle className="font-headline text-4xl mt-4">Enter the Forge</CardTitle>
          <CardDescription className="text-lg text-muted-foreground">Sign in to command your Mechas.</CardDescription>
        </CardHeader>
        <CardContent className="p-8 pt-0">
          <Button onClick={handleGoogleSignIn} className="w-full text-lg py-6 bg-gradient-to-r from-primary to-accent text-primary-foreground hover:from-primary/90 hover:to-accent/90 transition-all duration-300 transform hover:scale-105 shadow-lg">
             <Image src="/google-logo.svg" alt="Google" width={28} height={28} className="mr-3 bg-white rounded-full p-1" data-ai-hint="google logo"/>
             Sign In with Google
          </Button>
           <p className="text-xs text-muted-foreground text-center mt-6">
                By signing in, you agree to the MechaSoul HyperForge Protocol terms of service (conceptual).
            </p>
        </CardContent>
      </Card>
    </div>
  );
}

    