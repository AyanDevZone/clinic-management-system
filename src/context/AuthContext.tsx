import { createContext, useContext, useState, useEffect, ReactNode } from "react";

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

// ── Demo users (pre-seeded for hackathon demo) ─────────────
const DEMO_USERS = [
  { uid: "u1", email: "admin@clinic.com", password: "admin123", name: "Dr. Admin", role: "admin" as UserRole },
  { uid: "u2", email: "doctor@clinic.com", password: "doctor123", name: "Dr. Sarah Wilson", role: "doctor" as UserRole },
  { uid: "u3", email: "receptionist@clinic.com", password: "rec123", name: "Emily Johnson", role: "receptionist" as UserRole },
  { uid: "u4", email: "patient@clinic.com", password: "patient123", name: "John Smith", role: "patient" as UserRole },
];

// ── Provider ───────────────────────────────────────────────
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Restore session on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("clinicflow_user");
      if (saved) setUser(JSON.parse(saved));
    } catch {
      /* ignore corrupted storage */
    }
    setLoading(false);
  }, []);

  // ── Login ────────────────────────────────────────────────
  const login = async (email: string, password: string) => {
    // 1. Check built-in demo users
    const demo = DEMO_USERS.find((u) => u.email === email && u.password === password);
    if (demo) {
      const data: AppUser = { uid: demo.uid, email: demo.email, name: demo.name, role: demo.role };
      setUser(data);
      localStorage.setItem("clinicflow_user", JSON.stringify(data));
      return;
    }

    // 2. Check custom registered users
    const custom: any[] = JSON.parse(localStorage.getItem("clinicflow_custom_users") || "[]");
    const found = custom.find((u) => u.email === email && u.password === password);
    if (found) {
      const data: AppUser = { uid: found.uid, email: found.email, name: found.name, role: found.role };
      setUser(data);
      localStorage.setItem("clinicflow_user", JSON.stringify(data));
      return;
    }

    throw new Error("Invalid email or password. Please try again.");
  };

  // ── Signup ───────────────────────────────────────────────
  const signup = async (email: string, password: string, name: string, role: UserRole) => {
    if (DEMO_USERS.find((u) => u.email === email)) {
      throw new Error("This email is already registered.");
    }

    const custom: any[] = JSON.parse(localStorage.getItem("clinicflow_custom_users") || "[]");
    if (custom.find((u: any) => u.email === email)) {
      throw new Error("This email is already registered.");
    }

    const newUser = { uid: `cu_${Date.now()}`, email, password, name, role };
    custom.push(newUser);
    localStorage.setItem("clinicflow_custom_users", JSON.stringify(custom));

    const data: AppUser = { uid: newUser.uid, email, name, role };
    setUser(data);
    localStorage.setItem("clinicflow_user", JSON.stringify(data));
  };

  // ── Logout ───────────────────────────────────────────────
  const logout = () => {
    setUser(null);
    localStorage.removeItem("clinicflow_user");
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
