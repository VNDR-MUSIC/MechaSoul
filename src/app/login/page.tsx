
"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { auth, googleProvider } from '@/lib/firebase';
import { signInWithPopup, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile, connectAuthEmulator } from 'firebase/auth';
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

const signInSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
});

const signUpSchema = z.object({
  displayName: z.string().min(3, { message: "Display name must be at least 3 characters." }).max(30, "Display name cannot exceed 30 characters."),
  email: z.string().email({ message: "Please enter a valid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
});

type SignInFormData = z.infer<typeof signInSchema>;
type SignUpFormData = z.infer<typeof signUpSchema>;


export default function LoginPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmittingGoogle, setIsSubmittingGoogle] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [formType, setFormType] = useState<'signin' | 'signup'>('signin');

  const signInForm = useForm<SignInFormData>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });

  const signUpForm = useForm<SignUpFormData>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { displayName: "", email: "", password: "" },
  });

  // This is the definitive fix for the emulator connection issue.
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      try {
        // Force connection to the local auth emulator on the client side.
        connectAuthEmulator(auth, "http://localhost:9099", { disableWarnings: true });
        console.log("Login page forcefully connected to Auth Emulator.");
      } catch (e: any) {
        // The emulator might already be connected, which throws an error.
        // We can safely ignore this specific error.
        if (e.code !== 'auth/emulator-config-failed') {
          console.error("Error connecting to auth emulator from login page:", e);
        }
      }
    }
  }, []);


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
              description = "Incorrect email or password. Please try again.";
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

  const handleEmailSignUp: SubmitHandler<SignUpFormData> = async (data) => {
    setIsSubmitting(true);
    setAuthError(null);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
      await updateProfile(userCredential.user, { displayName: data.displayName });
      handleAuthSuccess('Sign Up');
    } catch (error: any) {
      handleAuthError(error, 'Sign Up');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEmailSignIn: SubmitHandler<SignInFormData> = async (data) => {
    setIsSubmitting(true);
    setAuthError(null);
    try {
      await signInWithEmailAndPassword(auth, data.email, data.password);
      handleAuthSuccess('Sign In');
    } catch (error: any) {
      handleAuthError(error, 'Sign In');
    } finally {
      setIsSubmitting(false);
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
        
        <Card className="p-6 space-y-6 bg-black/40 backdrop-blur-md border border-primary/20 shadow-2xl shadow-primary/30">
          {formType === 'signin' ? (
             <Form {...signInForm}>
              <form onSubmit={signInForm.handleSubmit(handleEmailSignIn)} className="space-y-6">
                <FormField
                    control={signInForm.control}
                    name="email"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel className="text-muted-foreground">Pilot Email</FormLabel>
                        <FormControl>
                        <Input type="email" placeholder="pilot@mechasoul.io" {...field} disabled={isSubmitting || isSubmittingGoogle} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                <FormField
                    control={signInForm.control}
                    name="password"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel className="text-muted-foreground">Access Code</FormLabel>
                        <FormControl>
                        <Input type="password" placeholder="••••••••" {...field} disabled={isSubmitting || isSubmittingGoogle} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                <Button type="submit" className="w-full text-lg py-6" disabled={isSubmitting || isSubmittingGoogle}>
                    {isSubmitting ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <LogIn className="mr-2 h-5 w-5" />}
                    Sign In
                </Button>
              </form>
            </Form>
          ) : (
            <Form {...signUpForm}>
              <form onSubmit={signUpForm.handleSubmit(handleEmailSignUp)} className="space-y-6">
                 <FormField
                    control={signUpForm.control}
                    name="displayName"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel className="text-muted-foreground">Pilot Display Name</FormLabel>
                        <FormControl>
                        <Input placeholder="YourPilotName" {...field} disabled={isSubmitting || isSubmittingGoogle} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                 <FormField
                    control={signUpForm.control}
                    name="email"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel className="text-muted-foreground">Email</FormLabel>
                        <FormControl>
                        <Input type="email" placeholder="pilot@mechasoul.io" {...field} disabled={isSubmitting || isSubmittingGoogle} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                <FormField
                    control={signUpForm.control}
                    name="password"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel className="text-muted-foreground">Password</FormLabel>
                        <FormControl>
                        <Input type="password" placeholder="••••••••" {...field} disabled={isSubmitting || isSubmittingGoogle} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                <Button type="submit" className="w-full text-lg py-6" disabled={isSubmitting || isSubmittingGoogle}>
                    {isSubmitting ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <UserPlus className="mr-2 h-5 w-5" />}
                    Create Account
                </Button>
              </form>
            </Form>
          )}

           <p className="text-center text-sm text-muted-foreground">
                {formType === 'signin' ? "Don't have an account?" : "Already have an account?"}
                <Button variant="link" className="pl-1.5" onClick={() => {
                    setFormType(formType === 'signin' ? 'signup' : 'signin');
                    setAuthError(null);
                    signInForm.reset();
                    signUpForm.reset();
                }}>
                    {formType === 'signin' ? "Sign Up" : "Sign In"}
                </Button>
            </p>
        </Card>

        <div className="relative my-2 animate-slideUp [animation-delay:300ms]">
        <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-border/50" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background/50 px-2 text-muted-foreground backdrop-blur-sm">Or</span>
        </div>
        </div>
        
        <div className="animate-slideUp [animation-delay:400ms]">
        <Button onClick={handleGoogleSignIn} variant="outline" className="w-full text-md py-6 transition-all transform hover:scale-105 hover:bg-white/10" disabled={isSubmitting || isSubmittingGoogle}>
            {isSubmittingGoogle ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Image src="/google-logo.svg" alt="Google" width={24} height={24} className="mr-3 bg-white rounded-full p-0.5" data-ai-hint="google logo"/>}
            Continue with Google
        </Button>
        </div>

        {authError && <p className="text-sm text-center text-destructive pt-2 animate-fadeIn">{authError}</p>}
      </div>
    </div>
  );
}
