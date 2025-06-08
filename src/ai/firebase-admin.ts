
'use server';

import *allAdmin from 'firebase-admin';

// Check if already initialized to prevent re-initialization error in dev with HMR
if (!allAdmin.apps.length) {
  const serviceAccountPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  const storageBucket = process.env.FIREBASE_STORAGE_BUCKET;

  if (!serviceAccountPath) {
    console.warn(
      'FIREBASE_ADMIN: GOOGLE_APPLICATION_CREDENTIALS environment variable is not set. Firebase Admin SDK features like Storage uploads will not work.'
    );
  }
  if (!storageBucket) {
     console.warn(
      'FIREBASE_ADMIN: FIREBASE_STORAGE_BUCKET environment variable is not set. Firebase Admin SDK Storage uploads will not work.'
    );
  }

  try {
    allAdmin.initializeApp({
      credential: allAdmin.credential.applicationDefault(), // Uses GOOGLE_APPLICATION_CREDENTIALS
      storageBucket: storageBucket, // e.g., "your-project-id.appspot.com"
    });
    console.log('Firebase Admin SDK initialized.');
  } catch (error) {
    console.error('Firebase Admin SDK initialization error:', error);
    // If running in an environment where applicationDefault isn't set (e.g. local dev without gcloud auth),
    // and serviceAccountPath is provided, you might initialize like this:
    // if (serviceAccountPath) {
    //   const serviceAccount = require(serviceAccountPath); // Dynamic import might be tricky with 'use server'
    //   allAdmin.initializeApp({
    //     credential: allAdmin.credential.cert(serviceAccount),
    //     storageBucket: storageBucket,
    //   });
    // } else {
    //    console.error('Firebase Admin SDK initialization failed: GOOGLE_APPLICATION_CREDENTIALS not set or invalid, and no direct path provided.');
    // }
  }
}

export const admin = allAdmin;
export const adminStorage = allAdmin.apps.length ? allAdmin.storage() : null; // Export storage instance
export const adminDb = allAdmin.apps.length ? allAdmin.firestore() : null; // Export firestore instance for future use
