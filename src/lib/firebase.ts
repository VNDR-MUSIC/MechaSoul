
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

if (missingConfigKeys.length > 0) {
  const errorMessage = 
    `CRITICAL Firebase Error: The following environment variables are missing: ` +
    `${missingConfigKeys.join(', ')}. ` +
    'Please ensure they are set in your .env file and that the Next.js development server was restarted after adding them. ' +
    'The application will not function correctly with Firebase services until this is resolved.';
  
  console.error(errorMessage);
}

let app: FirebaseApp;
let auth: ReturnType<typeof getAuth>;
let storage: ReturnType<typeof getStorage>;
let db: Firestore | null;

// This flag ensures emulators are only connected once.
let emulatorsConnected = false;

if (getApps().length === 0) {
  if (missingConfigKeys.length > 0) {
    console.error("Firebase initialization skipped due to missing config.");
    app = {} as FirebaseApp;
    auth = {} as ReturnType<typeof getAuth>;
    storage = {} as ReturnType<typeof getStorage>;
    db = null;
  } else {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    storage = getStorage(app);
    try {
      db = getFirestore(app);
      // Attempt to enable persistence, but don't block initialization if it fails.
      enableIndexedDbPersistence(db).catch((err) => {
        if (err.code === 'failed-precondition') {
          console.warn('Firestore Persistence failed: Multiple tabs open or other persistence-related issue.');
        } else if (err.code === 'unimplemented') {
          console.warn('Firestore Persistence failed: Browser does not support persistence.');
        }
      });
    } catch (e) {
      console.error("Could not initialize Firestore.", e);
      db = null;
    }
  }
} else {
  app = getApp();
  auth = getAuth(app);
  storage = getStorage(app);
  db = getFirestore(app);
}

// Connect to Emulators in development if not already connected.
// This check is outside the main initialization block to handle HMR correctly.
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development' && !emulatorsConnected) {
  console.log('Development mode detected, attempting to connect to Firebase Emulators.');
  
  try {
    // Use 'localhost' instead of '127.0.0.1' to avoid potential cross-origin issues in some browser/OS configurations.
    connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true });
    console.log('Connected to Firebase Auth Emulator on http://localhost:9099');
    
    if (db) {
      connectFirestoreEmulator(db, 'localhost', 8080);
      console.log('Connected to Firebase Firestore Emulator on http://localhost:8080');
    } else {
      console.error('Firestore object is null, cannot connect to Firestore emulator.');
    }
    
    connectStorageEmulator(storage, 'localhost', 9199);
    console.log('Connected to Firebase Storage Emulator on http://localhost:9199');

    emulatorsConnected = true; // Set flag to prevent re-connection
  } catch (error: any) {
    // We check for the specific 'already-started' error to suppress benign HMR-related errors.
    if (error.code !== 'failed-precondition' && !error.message.includes('already been started')) {
        console.error("Error connecting to Firebase emulators: ", error);
    } else {
        console.log("Emulators already connected or connection was previously attempted.");
        emulatorsConnected = true; // Still set flag to avoid repeated attempts
    }
  }
}

const googleProvider = new GoogleAuthProvider();

export { app, auth, storage, googleProvider, db };
