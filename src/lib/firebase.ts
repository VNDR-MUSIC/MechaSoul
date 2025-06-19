
import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getStorage } from 'firebase/storage';
import { getFirestore, initializeFirestore, CACHE_SIZE_UNLIMITED } from 'firebase/firestore'; // Added Firestore imports

// Ensure this key is correctly set in your .env file (e.g., .env.local)
const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;

if (!apiKey) {
  console.error(
    'CRITICAL Firebase Error: NEXT_PUBLIC_FIREBASE_API_KEY is missing from your environment variables. ' +
    'Please ensure it is set in your .env file and that the Next.js development server was restarted after adding it. ' +
    'The application will likely not function correctly with Firebase services until this is resolved.'
  );
}

const firebaseConfig = {
  apiKey: apiKey, // Use the validated or potentially undefined apiKey
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID, // Optional
};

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

