import { createContext, useContext, useState, useEffect, useRef, ReactNode } from "react";
import { auth, db } from "../firebase/config";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";

// ── Types ──────────────────────────────────────────────────
export type UserRole = "admin" | "doctor" | "receptionist" | "patient";

export interface AppUser {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
}

interface AuthContextType {
  user: AppUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string, role: UserRole) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

// ── Helper: fetch role from Firestore ──────────────────────
async function fetchUserProfile(uid: string, email: string): Promise<AppUser> {
  const userDoc = await getDoc(doc(db, "users", uid));
  if (userDoc.exists()) {
    const d = userDoc.data();
    return {
      uid,
      email,
      name: d.name || email.split("@")[0],
      role: (d.role as UserRole) || "patient",
    };
  }
  // Firestore doc missing – should not happen if signup worked
  return { uid, email, name: email.split("@")[0], role: "patient" };
}

// ── Provider ───────────────────────────────────────────────
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  // Flag: when login/signup sets user directly, skip the onAuthStateChanged handler
  const skipNextAuthChange = useRef(false);

  // Listen to Firebase Auth state — used ONLY for session restore on page refresh
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      // If login/signup already set the user, skip this callback
      if (skipNextAuthChange.current) {
        skipNextAuthChange.current = false;
        setLoading(false);
        return;
      }

      if (firebaseUser) {
        try {
          const profile = await fetchUserProfile(
            firebaseUser.uid,
            firebaseUser.email || ""
          );
          setUser(profile);
        } catch (error) {
          console.error("Error fetching user profile:", error);
          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email || "",
            name: firebaseUser.email?.split("@")[0] || "",
            role: "patient",
          });
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // ── Login ────────────────────────────────────────────────
  const login = async (email: string, password: string) => {
    try {
      // Tell onAuthStateChanged to skip — we'll set user ourselves
      skipNextAuthChange.current = true;

      const cred = await signInWithEmailAndPassword(auth, email, password);

      // Fetch role directly from Firestore BEFORE navigating
      const profile = await fetchUserProfile(
        cred.user.uid,
        cred.user.email || ""
      );
      setUser(profile);
      setLoading(false);
    } catch (error: any) {
      skipNextAuthChange.current = false;
      const code = error.code;
      const msg = error.message || "";
      if (
        code === "auth/user-not-found" ||
        code === "auth/wrong-password" ||
        code === "auth/invalid-credential"
      ) {
        throw new Error("Invalid email or password. Please try again.");
      } else if (code === "auth/too-many-requests") {
        throw new Error("Too many failed attempts. Please try again later.");
      } else if (code === "auth/invalid-email") {
        throw new Error("Invalid email address format.");
      } else if (
        msg.includes("Missing or insufficient permissions") ||
        code === "permission-denied"
      ) {
        throw new Error(
          "Firestore permissions error. Please update your Firestore Security Rules in Firebase Console to allow authenticated reads/writes."
        );
      } else {
        throw new Error(error.message || "Login failed. Please try again.");
      }
    }
  };

  // ── Signup ───────────────────────────────────────────────
  const signup = async (email: string, password: string, name: string, role: UserRole) => {
    try {
      // Tell onAuthStateChanged to skip — we'll set user ourselves
      skipNextAuthChange.current = true;

      const cred = await createUserWithEmailAndPassword(auth, email, password);

      // Write role to Firestore FIRST
      await setDoc(doc(db, "users", cred.user.uid), {
        email,
        name,
        role,
        createdAt: new Date().toISOString().split("T")[0],
      });

      // Set user state directly with the correct role
      setUser({
        uid: cred.user.uid,
        email,
        name,
        role,
      });
      setLoading(false);
    } catch (error: any) {
      skipNextAuthChange.current = false;
      const code = error.code;
      if (code === "auth/email-already-in-use") {
        throw new Error("This email is already registered.");
      } else if (code === "auth/weak-password") {
        throw new Error("Password must be at least 6 characters.");
      } else if (code === "auth/invalid-email") {
        throw new Error("Invalid email address format.");
      } else {
        throw new Error(error.message || "Signup failed. Please try again.");
      }
    }
  };

  // ── Logout ───────────────────────────────────────────────
  const logout = () => {
    setUser(null);
    signOut(auth);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// ── Hook ───────────────────────────────────────────────────
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
