// ============================================================
// Firebase Configuration for ClinicFlow SaaS
// ============================================================
//
// DEMO MODE: The app currently runs in demo mode with localStorage.
//
// To connect to real Firebase:
// 1. Create a Firebase project at https://console.firebase.google.com
// 2. Enable Authentication → Email/Password sign-in
// 3. Create a Cloud Firestore database
// 4. Replace the placeholder config below with your credentials
// 5. Run: npm install firebase
// 6. Set DEMO_MODE to false and uncomment the Firebase imports below
//
// Firestore Collections Structure:
// ─────────────────────────────────
// users/{uid}          → { email, name, role, createdAt }
// patients/{id}        → { name, age, gender, phone, email, address, history, createdAt }
// appointments/{id}    → { patientId, patientName, doctorId, doctorName, date, time, status, notes, createdAt }
// prescriptions/{id}   → { patientId, patientName, doctorId, doctorName, date, diagnosis, medicines[], notes, createdAt }
//
// ============================================================

export const DEMO_MODE = true;

export const firebaseConfig = {
  apiKey: "YOUR_API_KEY_HERE",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
};

// ============================================================
// When DEMO_MODE is false, uncomment these lines:
// ============================================================
//
// import { initializeApp } from 'firebase/app';
// import { getAuth } from 'firebase/auth';
// import { getFirestore } from 'firebase/firestore';
//
// const app = initializeApp(firebaseConfig);
// export const auth = getAuth(app);
// export const db = getFirestore(app);

export default firebaseConfig;
