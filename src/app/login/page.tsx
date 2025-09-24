
"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { auth, googleProvider } from '@/lib/firebase';
import { signInWithPopup, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Loader2, LogIn, UserPlus } from 'lucide-react';
import { MechaSoulLogo } from '@/components/icons/MechaSoulLogo';
import Image from 'next/image';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';

const formSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
});

type FormData = z.infer<typeof formSchema>;


export default function LoginPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmittingEmail, setIsSubmittingEmail] = useState(false);
  const [isSubmittingGoogle, setIsSubmittingGoogle] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: { email: "", password: "" },
  });

  useEffect(() => {
    if (!loading && user) {
      router.push('/my-mechas');
    }
  }, [user, loading, router]);
  
  const handleAuthSuccess = (action: string) => {
    toast({ title: `Signed In Successfully!`, description: `Welcome to the HyperForge Protocol!` });
    router.push('/my-mechas');
  }

  const handleAuthError = (error: any, action: 'Sign In' | 'Sign Up') => {
      console.error(`Error ${action.toLowerCase()} with email/password: `, error);
      let description = "An unknown error occurred.";
      switch (error.code) {
          case 'auth/user-not-found':
              description = "No account found with this email. Please create an account.";
              break;
          case 'auth/wrong-password':
          case 'auth/invalid-credential':
              description = "Incorrect password. Please try again.";
              break;
          case 'auth/email-already-in-use':
              description = "An account already exists with this email address.";
              break;
          case 'auth/invalid-email':
              description = "The email address is not valid.";
              break;
          case 'auth/weak-password':
              description = "The password is too weak.";
              break;
          default:
              description = error.message;
      }
      setAuthError(description);
      toast({ variant: "destructive", title: `${action} Failed`, description: description, duration: 9000 });
  }

  const handleEmailSignUp: SubmitHandler<FormData> = async (data) => {
    setIsSubmittingEmail(true);
    setAuthError(null);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
      const displayName = data.email.split('@')[0];
      await updateProfile(userCredential.user, { displayName });
      handleAuthSuccess('Sign Up');
    } catch (error: any) {
      handleAuthError(error, 'Sign Up');
    } finally {
      setIsSubmittingEmail(false);
    }
  };

  const handleEmailSignIn: SubmitHandler<FormData> = async (data) => {
    setIsSubmittingEmail(true);
    setAuthError(null);
    try {
      await signInWithEmailAndPassword(auth, data.email, data.password);
      handleAuthSuccess('Sign In');
    } catch (error: any) {
      handleAuthError(error, 'Sign In');
    } finally {
      setIsSubmittingEmail(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsSubmittingGoogle(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      handleAuthSuccess('Google Sign In');
    } catch (error: any) {
      console.error("Error signing in with Google: ", error);
      let description = "An unknown error occurred.";
      if (error.code === 'auth/popup-closed-by-user') {
          description = "The sign-in window was closed. Please try again.";
      } else if (error.message) {
          description = error.message;
      }
      setAuthError(description);
      toast({ variant: "destructive", title: "Sign In Failed", description: description, duration: 9000 });
    } finally {
        setIsSubmittingGoogle(false);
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
    <div className="relative flex items-center justify-center min-h-[calc(100vh-200px)] px-4 py-12 animate-fadeIn">
      <div className="w-full max-w-sm space-y-8">
        <div className="text-center animate-slideUp [animation-delay:100ms]">
          <MechaSoulLogo className="h-24 w-auto mx-auto text-primary animate-pulse-ring" />
          <h1 className="font-headline text-5xl mt-6 font-bold text-glow-white-extreme">
            Enter the Forge
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Sign in or create your account to begin.
          </p>
        </div>

        <div className="p-8 space-y-6 bg-black/40 backdrop-blur-md rounded-xl border border-primary/20 shadow-2xl shadow-primary/30 animate-slideUp [animation-delay:200ms]">
          <Form {...form}>
            <form className="space-y-6">
               <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem className="animate-slideUp [animation-delay:300ms]">
                    <FormLabel className="text-muted-foreground">Pilot Email</FormLabel>
                    <FormControl>
                      <Input 
                        type="email" 
                        placeholder="pilot@mechasoul.io" 
                        {...field} 
                        disabled={isSubmittingEmail || isSubmittingGoogle} 
                        className="bg-background/50 border-border/50 focus:border-accent focus:bg-background/70 transition-all"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem className="animate-slideUp [animation-delay:400ms]">
                    <FormLabel className="text-muted-foreground">Access Code</FormLabel>
                    <FormControl>
                      <Input 
                        type="password" 
                        placeholder="••••••••" 
                        {...field} 
                        disabled={isSubmittingEmail || isSubmittingGoogle} 
                        className="bg-background/50 border-border/50 focus:border-accent focus:bg-background/70 transition-all"
                       />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex flex-col space-y-3 pt-4 animate-slideUp [animation-delay:500ms]">
                <Button onClick={form.handleSubmit(handleEmailSignIn)} className="w-full text-lg py-6 transition-all transform hover:scale-105" disabled={isSubmittingEmail || isSubmittingGoogle}>
                  {isSubmittingEmail ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <LogIn className="mr-2 h-5 w-5" />}
                  Sign In
                </Button>
                <Button onClick={form.handleSubmit(handleEmailSignUp)} className="w-full" variant="secondary" disabled={isSubmittingEmail || isSubmittingGoogle}>
                  {isSubmittingEmail ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UserPlus className="mr-2 h-4 w-4" />}
                  Create Account
                </Button>
              </div>
            </form>
          </Form>

          <div className="relative my-2 animate-slideUp [animation-delay:600ms]">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border/50" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background/50 px-2 text-muted-foreground backdrop-blur-sm">Or</span>
            </div>
          </div>
          
           <div className="animate-slideUp [animation-delay:700ms]">
            <Button onClick={handleGoogleSignIn} variant="outline" className="w-full text-md py-6 transition-all transform hover:scale-105 hover:bg-white/10" disabled={isSubmittingEmail || isSubmittingGoogle}>
              {isSubmittingGoogle ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Image src="/google-logo.svg" alt="Google" width={24} height={24} className="mr-3 bg-white rounded-full p-0.5" data-ai-hint="google logo"/>}
              Sign In with Google
            </Button>
          </div>

          {authError && <p className="text-sm text-center text-destructive pt-2 animate-fadeIn">{authError}</p>}
        </div>
      </div>
    </div>
  );
}
