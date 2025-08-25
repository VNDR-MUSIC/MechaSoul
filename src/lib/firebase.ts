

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
let db: Firestore | null = null; // Initialize db as null

// Initialize Firebase
// Check if Firebase has already been initialized
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0]; // Use the existing app
}

const auth = getAuth(app);
const storage = getStorage(app);
const googleProvider = new GoogleAuthProvider();


// Initialize services. This will fail if `app` failed to initialize due to missing config.
try {
  // Only attempt to initialize Firestore if the config seems valid
  if (missingConfigKeys.length === 0) {
    db = getFirestore(app);
    // Enable offline persistence
    if (typeof window !== 'undefined') {
        enableIndexedDbPersistence(db)
          .catch((err) => {
            if (err.code == 'failed-precondition') {
              console.warn(
                'Firestore Persistence failed: Multiple tabs open. Offline persistence can only be enabled in one tab at a time.'
              );
            } else if (err.code == 'unimplemented') {
              console.warn(
                'Firestore Persistence failed: The current browser does not support all of the features required to enable persistence.'
              );
            }
          });
    }
  } else {
      console.error("Firestore initialization skipped due to missing Firebase configuration.");
  }
} catch(e) {
  console.error("Could not initialize Firestore. This is often due to missing or incorrect Firebase project configuration.", e);
  // db remains null
}

// Connect to Firebase Emulators in development
if (process.env.NODE_ENV === 'development') {
  // Check if window is defined (we're on the client)
  if (typeof window !== 'undefined') {
    // Before connecting, check if emulators are already running for this instance
    // to prevent re-connecting on hot reloads, which causes errors.
    // The `_isInitialized` is an unofficial property, but it's a common workaround.
    if (!(auth as any)._isInitialized) {
      console.log('Connecting to Firebase Auth Emulator');
      connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true });
    }
    
    // For Firestore and Storage, we check a custom flag to prevent reconnecting
    if (db && !(db as any)._emulator) {
        console.log('Connecting to Firebase Firestore Emulator');
        connectFirestoreEmulator(db, 'localhost', 8080);
        (db as any)._emulator = true;
    }
    
    if (storage && !(storage as any)._emulator) {
        console.log('Connecting to Firebase Storage Emulator');
        connectStorageEmulator(storage, 'localhost', 9199);
        (storage as any)._emulator = true;
    }
  }
}

export { app, auth, storage, googleProvider, db };
