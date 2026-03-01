import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { db } from "../firebase/config";
import { useAuth } from "./AuthContext";
import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";
import type { UserRole } from "./AuthContext";

// ── Types ──────────────────────────────────────────────────
export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: string;
  phone: string;
  email: string;
  address: string;
  history: string;
  createdAt: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  date: string;
  time: string;
  status: "Pending" | "Confirmed" | "Completed" | "Cancelled";
  notes: string;
  createdAt: string;
}

export interface Medicine {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
}

export interface Prescription {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  date: string;
  diagnosis: string;
  medicines: Medicine[];
  notes: string;
  createdAt: string;
}

export interface UserRecord {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
}

interface DataContextType {
  patients: Patient[];
  addPatient: (p: Omit<Patient, "id" | "createdAt">) => void;
  updatePatient: (id: string, p: Partial<Patient>) => void;
  deletePatient: (id: string) => void;

  appointments: Appointment[];
  addAppointment: (a: Omit<Appointment, "id" | "createdAt">) => void;
  updateAppointment: (id: string, a: Partial<Appointment>) => void;
  deleteAppointment: (id: string) => void;

  prescriptions: Prescription[];
  addPrescription: (p: Omit<Prescription, "id" | "createdAt">) => void;
  updatePrescription: (id: string, p: Partial<Prescription>) => void;
  deletePrescription: (id: string) => void;

  allUsers: UserRecord[];
  updateUserRole: (uid: string, role: UserRole) => void;
}

const DataContext = createContext<DataContextType | null>(null);

// ── Provider ───────────────────────────────────────────────
export function DataProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [allUsers, setAllUsers] = useState<UserRecord[]>([]);

  // ── Firestore Real-Time Listeners (only when authenticated) ──
  useEffect(() => {
    // Don't start listeners if user is not logged in
    if (!user) {
      setPatients([]);
      setAppointments([]);
      setPrescriptions([]);
      setAllUsers([]);
      return;
    }

    const unsubs: (() => void)[] = [];

    // Patients collection
    unsubs.push(
      onSnapshot(
        collection(db, "patients"),
        (snap) => {
          const data = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Patient));
          setPatients(data);
        },
        (error) => console.error("Error fetching patients:", error)
      )
    );

    // Appointments collection
    unsubs.push(
      onSnapshot(
        collection(db, "appointments"),
        (snap) => {
          const data = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Appointment));
          setAppointments(data);
        },
        (error) => console.error("Error fetching appointments:", error)
      )
    );

    // Prescriptions collection
    unsubs.push(
      onSnapshot(
        collection(db, "prescriptions"),
        (snap) => {
          const data = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Prescription));
          setPrescriptions(data);
        },
        (error) => console.error("Error fetching prescriptions:", error)
      )
    );

    // Users collection
    unsubs.push(
      onSnapshot(
        collection(db, "users"),
        (snap) => {
          const data = snap.docs.map((d) => ({ uid: d.id, ...d.data() } as UserRecord));
          setAllUsers(data);
        },
        (error) => console.error("Error fetching users:", error)
      )
    );

    return () => unsubs.forEach((u) => u());
  }, [user]);

  // ── Patient CRUD ─────────────────────────────────────────
  const addPatient = async (p: Omit<Patient, "id" | "createdAt">) => {
    await addDoc(collection(db, "patients"), {
      ...p,
      createdAt: new Date().toISOString().split("T")[0],
    });
  };
  const updatePatient = async (id: string, data: Partial<Patient>) => {
    await updateDoc(doc(db, "patients", id), data);
  };
  const deletePatient = async (id: string) => {
    await deleteDoc(doc(db, "patients", id));
  };

  // ── Appointment CRUD ─────────────────────────────────────
  const addAppointment = async (a: Omit<Appointment, "id" | "createdAt">) => {
    await addDoc(collection(db, "appointments"), {
      ...a,
      createdAt: new Date().toISOString().split("T")[0],
    });
  };
  const updateAppointment = async (id: string, data: Partial<Appointment>) => {
    await updateDoc(doc(db, "appointments", id), data);
  };
  const deleteAppointment = async (id: string) => {
    await deleteDoc(doc(db, "appointments", id));
  };

  // ── Prescription CRUD ────────────────────────────────────
  const addPrescription = async (p: Omit<Prescription, "id" | "createdAt">) => {
    await addDoc(collection(db, "prescriptions"), {
      ...p,
      createdAt: new Date().toISOString().split("T")[0],
    });
  };
  const updatePrescription = async (id: string, data: Partial<Prescription>) => {
    await updateDoc(doc(db, "prescriptions", id), data);
  };
  const deletePrescription = async (id: string) => {
    await deleteDoc(doc(db, "prescriptions", id));
  };

  // ── User management ──────────────────────────────────────
  const updateUserRole = async (targetUid: string, role: UserRole) => {
    await updateDoc(doc(db, "users", targetUid), { role });
  };

  return (
    <DataContext.Provider
      value={{
        patients, addPatient, updatePatient, deletePatient,
        appointments, addAppointment, updateAppointment, deleteAppointment,
        prescriptions, addPrescription, updatePrescription, deletePrescription,
        allUsers, updateUserRole,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

// ── Hook ───────────────────────────────────────────────────
export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used within a DataProvider");
  return ctx;
}
