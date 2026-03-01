// ============================================================
// Firebase Configuration for ClinicFlow SaaS
// ============================================================
//
// Firestore Collections Structure:
// ─────────────────────────────────
// users/{uid}          → { email, name, role, createdAt }
// patients/{id}        → { name, age, gender, phone, email, address, history, createdAt }
// appointments/{id}    → { patientId, patientName, doctorId, doctorName, date, time, status, notes, createdAt }
// prescriptions/{id}   → { patientId, patientName, doctorId, doctorName, date, diagnosis, medicines[], notes, createdAt }
//
// ============================================================

import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyATU5-K1flEhNaTFUBKGvAol7Wb-X_X0nk",
  authDomain: "clinic-flow-dashboard.firebaseapp.com",
  projectId: "clinic-flow-dashboard",
  storageBucket: "clinic-flow-dashboard.firebasestorage.app",
  messagingSenderId: "578470623372",
  appId: "1:578470623372:web:a6331aaa4fadb345cfa3a9",
  measurementId: "G-1BSTP7416B",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

export default firebaseConfig;
