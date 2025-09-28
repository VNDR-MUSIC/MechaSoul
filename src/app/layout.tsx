
import type { Metadata } from 'next';
import './globals.css';
import AppClientLayout from './AppClientLayout'; // Import the new client component
import Script from 'next/script';

export const metadata: Metadata = {
  title: 'MechaSoul Forge',
  description: 'Build, Battle, Ascend. The next evolution of collectible battle games.',
};

// This component will be shown if the Firebase config is missing.
const FirebaseConfigError = () => (
    <div className="flex items-center justify-center min-h-screen bg-background text-foreground">
      <div className="container mx-auto px-4 py-8 max-w-2xl text-center">
        <h1 className="text-3xl font-bold text-destructive mb-4">Firebase Configuration Error</h1>
        <div className="bg-card/80 backdrop-blur-md p-6 rounded-lg border border-destructive/50 text-left space-y-4">
          <p className="text-lg text-foreground">
            The application cannot connect to Firebase because essential configuration is missing.
          </p>
          <p className="text-muted-foreground">
            Please ensure you have a file named <code className="bg-muted px-1 py-0.5 rounded font-mono text-sm">.env</code> in the root directory of this project with all the required Firebase variables.
          </p>
          <p className="font-semibold text-foreground">Most importantly, the <code className="bg-muted px-1 py-0.5 rounded font-mono text-sm text-amber-400">NEXT_PUBLIC_FIREBASE_PROJECT_ID</code> variable must be set.
          </p>
          <ol className="list-decimal list-inside space-y-2 text-muted-foreground">
             <li>Go to your project settings in the <a href="https://console.firebase.google.com/" target="_blank" rel="noopener noreferrer" className="underline hover:text-primary">Firebase Console</a>.</li>
             <li>Find and copy your Firebase project configuration values.</li>
             <li>Paste them into your <code className="bg-muted px-1 py-0.5 rounded font-mono text-sm">.env</code> file.</li>
             <li>Restart the development server for the changes to take effect.</li>
          </ol>
        </div>
      </div>
    </div>
);


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Critical check for Firebase configuration.
  if (!process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID) {
    return (
        <html lang="en" className="dark">
            <body className="font-body antialiased min-h-screen flex flex-col">
                <FirebaseConfigError />
            </body>
        </html>
    );
  }

  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;700;900&display=swap" rel="stylesheet" />
        <Script type="text/javascript" src="https://cdn.bigcommand.com/dynamic-embed/js/inline.js" async />
      </head>
      <body className="font-body antialiased min-h-screen flex flex-col">
        <AppClientLayout>
          {children}
        </AppClientLayout>
      </body>
    </html>
  );
}
