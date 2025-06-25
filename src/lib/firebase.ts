
import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getStorage } from 'firebase/storage';
import { getFirestore, initializeFirestore, CACHE_SIZE_UNLIMITED } from 'firebase/firestore';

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
  
  // Log a detailed error to the console to help the user debug.
  console.error(errorMessage);
}


let app: FirebaseApp;
let db; // Declare db variable

// Initialize Firebase
// Check if Firebase has already been initialized
if (!getApps().length) {
  try {
    app = initializeApp(firebaseConfig);
    // Initialize Firestore with settings
    db = initializeFirestore(app, {
      cacheSizeBytes: CACHE_SIZE_UNLIMITED // Example: Unlimited cache, adjust as needed
    });
  } catch (error) {
    console.error("Firebase initialization error:", error);
    app = {} as FirebaseApp; 
    db = {} as any; // Assign dummy Firestore instance on error
  }
} else {
  app = getApps()[0]; // Use the existing app
  db = getFirestore(app); // Get Firestore instance from existing app
}

let authInstance;
let storageInstance;
let googleProviderInstance;

try {
  authInstance = getAuth(app);
  storageInstance = getStorage(app); // Client-side storage
  googleProviderInstance = new GoogleAuthProvider();
} catch (error) {
  console.error("Error getting Firebase services (auth, storage):", error);
  authInstance = {} as any; 
  storageInstance = {} as any;
  googleProviderInstance = {} as any;
}


export { app, authInstance as auth, storageInstance as storage, googleProviderInstance as googleProvider, db }; // Export db
