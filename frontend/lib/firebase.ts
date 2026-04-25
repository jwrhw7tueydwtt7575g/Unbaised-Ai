/**
 * Firebase Client SDK Configuration
 * Initializes Firebase app for use in the browser (auth only — no Admin SDK here)
 * Falls back gracefully if Firebase credentials are missing/invalid
 */

import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app'
import { getAuth, Auth } from 'firebase/auth'

const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID
};


let app: FirebaseApp | null = null
let auth: Auth | null = null
let firebaseAvailable = false

try {
    // Check if all required config values are present
    if (firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId) {
        // Prevent re-initializing during hot-reload in development
        app = getApps().length ? getApp() : initializeApp(firebaseConfig)
        auth = getAuth(app)
        firebaseAvailable = true
        console.log('✅ Firebase initialized successfully')
    } else {
        console.warn('⚠️ Firebase config incomplete - using backend API only for auth')
    }
} catch (error) {
    console.warn('⚠️ Firebase initialization failed - using backend API only', error)
}

export { app, auth, firebaseAvailable }
export default app
