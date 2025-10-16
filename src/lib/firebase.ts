
import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, connectAuthEmulator } from 'firebase/auth';
import { getStorage, connectStorageEmulator } from 'firebase/storage';
import { getFirestore, enableIndexedDbPersistence, connectFirestoreEmulator, type Firestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

// Validate that all necessary Firebase config values are present.
const missingConfigKeys = Object.entries(firebaseConfig)
  .filter(([key, value]) => key !== 'measurementId' && !value) // measurementId is optional
  .map(([key]) => `NEXT_PUBLIC_FIREBASE_${key.replace(/([A-Z])/g, '_$1').toUpperCase()}`);

let app: FirebaseApp;
let auth: ReturnType<typeof getAuth>;
let storage: ReturnType<typeof getStorage>;
let db: Firestore | null = null;

if (missingConfigKeys.length > 0) {
  console.error(
    `CRITICAL Firebase Error: The following environment variables are missing: ` +
    `${missingConfigKeys.join(', ')}. ` +
    'Please ensure they are set in your .env file and that the Next.js development server was restarted after adding them. ' +
    'The application will not function correctly with Firebase services until this is resolved.'
  );
  // Assign dummy objects to prevent crashes on import
  app = {} as FirebaseApp;
  auth = {} as ReturnType<typeof getAuth>;
  storage = {} as ReturnType<typeof getStorage>;
  db = null;
} else {
  app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
  auth = getAuth(app);
  storage = getStorage(app);
  db = getFirestore(app);

  if (typeof window !== 'undefined') {
    // Enable persistence on the client-side
    enableIndexedDbPersistence(db).catch((err) => {
      if (err.code === 'failed-precondition') {
        console.warn('Firestore Persistence failed: Multiple tabs open or other persistence-related issue.');
      } else if (err.code === 'unimplemented') {
        console.warn('Firestore Persistence failed: Browser does not support persistence.');
      }
    });
  }

  if (process.env.NEXT_PUBLIC_USE_EMULATORS === 'true') {
    // Check if emulators are already running to avoid re-connecting on hot-reloads
    // @ts-ignore - _settings is not in the public API but necessary here
    if (!auth.emulatorConfig) {
      try {
        console.log("Development mode: Connecting to Firebase Emulators...");
        connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
        console.log("Connected to Auth Emulator.");
        
        // @ts-ignore
        if (!db._settings.host) {
          connectFirestoreEmulator(db, '127.0.0.1', 8080);
          console.log("Connected to Firestore Emulator.");
        }
        
        // @ts-ignore
        if (!storage.emulator) {
            connectStorageEmulator(storage, '127.0.0.1', 9199);
            console.log("Connected to Storage Emulator.");
        }
      } catch (e) {
        console.error("Emulator connection failed:", e);
      }
    }
  }
}

export { app, auth, storage, db };
