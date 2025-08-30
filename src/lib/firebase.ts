
import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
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

if (missingConfigKeys.length > 0) {
  const errorMessage = 
    `CRITICAL Firebase Error: The following environment variables are missing: ` +
    `${missingConfigKeys.join(', ')}. ` +
    'Please ensure they are set in your .env file and that the Next.js development server was restarted after adding them. ' +
    'The application will not function correctly with Firebase services until this is resolved.';
  
  console.error(errorMessage);
  // Throwing an error here can be an option in some setups, but logging is safer for Next.js build processes.
}

let app: FirebaseApp;
let auth: ReturnType<typeof getAuth>;
let db: Firestore | null = null;
let storage: ReturnType<typeof getStorage>;
let googleProvider: GoogleAuthProvider;

// Singleton initialization
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}

auth = getAuth(app);
storage = getStorage(app);
googleProvider = new GoogleAuthProvider();

// Initialize Firestore only if config is valid
if (missingConfigKeys.length === 0) {
  try {
    db = getFirestore(app);
  } catch (e) {
    console.error("Could not initialize Firestore. This is often due to missing or incorrect Firebase project configuration.", e);
    db = null;
  }
} else {
  console.error("Firestore initialization skipped due to missing Firebase configuration.");
}

// Connect to Emulators if NEXT_PUBLIC_USE_EMULATORS is true
if (process.env.NEXT_PUBLIC_USE_EMULATORS === 'true') {
    console.log('Connecting to Firebase Emulators...');
    
    // Check for a custom flag to prevent re-connecting during hot reloads
    if (auth && !(auth as any)._emulator) {
        console.log('Connecting to Firebase Auth Emulator on http://localhost:9099');
        try {
            connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true });
            (auth as any)._emulator = true;
        } catch(e) {
            console.error("Auth Emulator connection failed:", e)
        }
    }
    
    if (db && !(db as any)._emulator) {
        console.log('Connecting to Firebase Firestore Emulator on http://localhost:8080');
        try {
            connectFirestoreEmulator(db, 'localhost', 8080);
            (db as any)._emulator = true;
        } catch(e) {
            console.error("Firestore Emulator connection failed:", e)
        }
    }
    
    if (storage && !(storage as any)._emulator) {
        console.log('Connecting to Firebase Storage Emulator on http://localhost:9199');
        try {
            connectStorageEmulator(storage, 'localhost', 9199);
            (storage as any)._emulator = true;
        } catch(e) {
            console.error("Storage Emulator connection failed:", e)
        }
    }
}


// Enable offline persistence only on the client-side
if (typeof window !== 'undefined' && db) {
  enableIndexedDbPersistence(db).catch((err) => {
    if (err.code === 'failed-precondition') {
      console.warn('Firestore Persistence failed: Multiple tabs open. Offline persistence can only be enabled in one tab at a time.');
    } else if (err.code === 'unimplemented') {
      console.warn('Firestore Persistence failed: The current browser does not support all of the features required to enable persistence.');
    }
  });
}


export { app, auth, storage, googleProvider, db };
