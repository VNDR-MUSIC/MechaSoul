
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
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, LogIn } from 'lucide-react';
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
  const [isSubmitting, setIsSubmitting] = useState(false);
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
              description = "No account found with this email. Please sign up first.";
              break;
          case 'auth/wrong-password':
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
    setIsSubmitting(true);
    setAuthError(null);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
      // Set a default display name based on the email
      const displayName = data.email.split('@')[0];
      await updateProfile(userCredential.user, { displayName });
      handleAuthSuccess('Sign Up');
    } catch (error: any) {
      handleAuthError(error, 'Sign Up');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEmailSignIn: SubmitHandler<FormData> = async (data) => {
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
    setIsSubmitting(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      handleAuthSuccess('Google Sign In');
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
      setAuthError(description);
      toast({ variant: "destructive", title: "Sign In Failed", description: description, duration: 9000 });
    } finally {
        setIsSubmitting(false);
    }
  };
  
  const AuthForm = ({ type }: { type: 'signin' | 'signup' }) => (
     <Form {...form}>
        <form onSubmit={form.handleSubmit(type === 'signin' ? handleEmailSignIn : handleEmailSignUp)} className="space-y-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input type="email" placeholder="pilot@mechasoul.io" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
           <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <Input type="password" placeholder="••••••••" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" className="w-full" disabled={isSubmitting}>
             {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <LogIn className="mr-2 h-4 w-4" />}
             {type === 'signin' ? 'Sign In' : 'Create Account'}
          </Button>
        </form>
     </Form>
  )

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
        <CardHeader className="text-center p-6 sm:p-8">
          <MechaSoulLogo className="h-16 sm:h-20 w-auto mx-auto text-primary animate-pulse" />
          <CardTitle className="font-headline text-3xl sm:text-4xl mt-4">Enter the Forge</CardTitle>
          <CardDescription className="text-md sm:text-lg text-muted-foreground">Sign in or create your account.</CardDescription>
        </CardHeader>
        <CardContent className="p-6 sm:p-8 pt-0">
          <Tabs defaultValue="signin" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="signin">Sign In</TabsTrigger>
              <TabsTrigger value="signup">Sign Up</TabsTrigger>
            </TabsList>
            <TabsContent value="signin" className="mt-4">
                <AuthForm type="signin" />
            </TabsContent>
            <TabsContent value="signup" className="mt-4">
                <AuthForm type="signup" />
            </TabsContent>
          </Tabs>
          
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
            </div>
          </div>

          <Button onClick={handleGoogleSignIn} variant="outline" className="w-full text-md py-6" disabled={isSubmitting}>
             <Image src="/google-logo.svg" alt="Google" width={24} height={24} className="mr-3 bg-white rounded-full p-0.5" data-ai-hint="google logo"/>
             Sign In with Google
          </Button>

           {authError && <p className="text-sm text-center text-destructive mt-4">{authError}</p>}
        </CardContent>
      </Card>
    </div>
  );
}
