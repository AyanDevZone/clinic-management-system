import { createContext, useContext, useState, useEffect, ReactNode } from "react";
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

// ── Helpers ────────────────────────────────────────────────
const today = new Date().toISOString().split("T")[0];
const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
const uid = () => `id_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

// ── Seed Data ──────────────────────────────────────────────
const SEED_PATIENTS: Patient[] = [
  { id: "p1", name: "John Smith", age: 45, gender: "Male", phone: "555-0101", email: "patient@clinic.com", address: "123 Oak Street, Springfield", history: "Type 2 Diabetes (diagnosed 2019), Hypertension. Regular medication: Metformin 500mg, Lisinopril 10mg.", createdAt: "2024-12-01" },
  { id: "p2", name: "Jane Doe", age: 32, gender: "Female", phone: "555-0102", email: "jane@example.com", address: "456 Maple Ave, Springfield", history: "Mild persistent asthma. Uses albuterol inhaler as needed.", createdAt: "2024-12-05" },
  { id: "p3", name: "Robert Johnson", age: 58, gender: "Male", phone: "555-0103", email: "robert@example.com", address: "789 Pine Rd, Springfield", history: "Osteoarthritis in both knees. Previous knee surgery (2021).", createdAt: "2024-12-10" },
  { id: "p4", name: "Mary Williams", age: 28, gender: "Female", phone: "555-0104", email: "mary@example.com", address: "321 Elm St, Springfield", history: "Seasonal allergies. No chronic conditions.", createdAt: "2025-01-03" },
  { id: "p5", name: "James Brown", age: 65, gender: "Male", phone: "555-0105", email: "james@example.com", address: "654 Cedar Ln, Springfield", history: "Coronary artery disease, mild heart failure (NYHA Class II). Stent placement 2022.", createdAt: "2025-01-08" },
];

const SEED_APPOINTMENTS: Appointment[] = [
  { id: "a1", patientId: "p1", patientName: "John Smith", doctorId: "u2", doctorName: "Dr. Sarah Wilson", date: today, time: "10:00", status: "Confirmed", notes: "Follow-up for diabetes management", createdAt: today },
  { id: "a2", patientId: "p2", patientName: "Jane Doe", doctorId: "u2", doctorName: "Dr. Sarah Wilson", date: today, time: "11:30", status: "Pending", notes: "Asthma checkup", createdAt: today },
  { id: "a3", patientId: "p3", patientName: "Robert Johnson", doctorId: "u2", doctorName: "Dr. Sarah Wilson", date: tomorrow, time: "09:00", status: "Pending", notes: "Knee pain evaluation", createdAt: today },
  { id: "a4", patientId: "p4", patientName: "Mary Williams", doctorId: "u2", doctorName: "Dr. Sarah Wilson", date: yesterday, time: "14:00", status: "Completed", notes: "Allergy medication review", createdAt: yesterday },
  { id: "a5", patientId: "p5", patientName: "James Brown", doctorId: "u2", doctorName: "Dr. Sarah Wilson", date: tomorrow, time: "11:00", status: "Confirmed", notes: "Cardiac follow-up", createdAt: today },
];

const SEED_PRESCRIPTIONS: Prescription[] = [
  {
    id: "rx1", patientId: "p1", patientName: "John Smith", doctorId: "u2", doctorName: "Dr. Sarah Wilson",
    date: yesterday, diagnosis: "Type 2 Diabetes Mellitus, Essential Hypertension",
    medicines: [
      { name: "Metformin", dosage: "500mg", frequency: "Twice daily", duration: "3 months" },
      { name: "Lisinopril", dosage: "10mg", frequency: "Once daily", duration: "3 months" },
      { name: "Aspirin", dosage: "81mg", frequency: "Once daily", duration: "3 months" },
    ],
    notes: "Monitor blood sugar levels daily. Follow-up in 3 months. Low-sodium diet recommended.", createdAt: yesterday,
  },
  {
    id: "rx2", patientId: "p4", patientName: "Mary Williams", doctorId: "u2", doctorName: "Dr. Sarah Wilson",
    date: yesterday, diagnosis: "Seasonal Allergic Rhinitis",
    medicines: [
      { name: "Cetirizine", dosage: "10mg", frequency: "Once daily", duration: "1 month" },
      { name: "Fluticasone Nasal Spray", dosage: "50mcg", frequency: "2 sprays each nostril daily", duration: "1 month" },
    ],
    notes: "Avoid known allergens. Return if symptoms worsen.", createdAt: yesterday,
  },
  {
    id: "rx3", patientId: "p3", patientName: "Robert Johnson", doctorId: "u2", doctorName: "Dr. Sarah Wilson",
    date: today, diagnosis: "Osteoarthritis - Bilateral Knees",
    medicines: [
      { name: "Celecoxib", dosage: "200mg", frequency: "Once daily", duration: "2 months" },
      { name: "Glucosamine Sulfate", dosage: "1500mg", frequency: "Once daily", duration: "3 months" },
    ],
    notes: "Physical therapy recommended 2x/week. Apply ice packs for pain relief.", createdAt: today,
  },
];

const SEED_USERS: UserRecord[] = [
  { uid: "u1", email: "admin@clinic.com", name: "Dr. Admin", role: "admin", createdAt: "2024-11-01" },
  { uid: "u2", email: "doctor@clinic.com", name: "Dr. Sarah Wilson", role: "doctor", createdAt: "2024-11-01" },
  { uid: "u3", email: "receptionist@clinic.com", name: "Emily Johnson", role: "receptionist", createdAt: "2024-11-15" },
  { uid: "u4", email: "patient@clinic.com", name: "John Smith", role: "patient", createdAt: "2024-12-01" },
];

// ── Persistence helpers ────────────────────────────────────
function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(`clinicflow_${key}`);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function save<T>(key: string, data: T) {
  localStorage.setItem(`clinicflow_${key}`, JSON.stringify(data));
}

// ── Provider ───────────────────────────────────────────────
export function DataProvider({ children }: { children: ReactNode }) {
  const [patients, setPatients] = useState<Patient[]>(() => load("patients", SEED_PATIENTS));
  const [appointments, setAppointments] = useState<Appointment[]>(() => load("appointments", SEED_APPOINTMENTS));
  const [prescriptions, setPrescriptions] = useState<Prescription[]>(() => load("prescriptions", SEED_PRESCRIPTIONS));
  const [allUsers, setAllUsers] = useState<UserRecord[]>(() => load("users", SEED_USERS));

  // Auto-persist
  useEffect(() => { save("patients", patients); }, [patients]);
  useEffect(() => { save("appointments", appointments); }, [appointments]);
  useEffect(() => { save("prescriptions", prescriptions); }, [prescriptions]);
  useEffect(() => { save("users", allUsers); }, [allUsers]);

  // ── Patient CRUD ─────────────────────────────────────────
  const addPatient = (p: Omit<Patient, "id" | "createdAt">) => {
    setPatients((prev) => [...prev, { ...p, id: uid(), createdAt: today }]);
  };
  const updatePatient = (id: string, data: Partial<Patient>) => {
    setPatients((prev) => prev.map((p) => (p.id === id ? { ...p, ...data } : p)));
  };
  const deletePatient = (id: string) => {
    setPatients((prev) => prev.filter((p) => p.id !== id));
  };

  // ── Appointment CRUD ─────────────────────────────────────
  const addAppointment = (a: Omit<Appointment, "id" | "createdAt">) => {
    setAppointments((prev) => [...prev, { ...a, id: uid(), createdAt: today }]);
  };
  const updateAppointment = (id: string, data: Partial<Appointment>) => {
    setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, ...data } : a)));
  };
  const deleteAppointment = (id: string) => {
    setAppointments((prev) => prev.filter((a) => a.id !== id));
  };

  // ── Prescription CRUD ────────────────────────────────────
  const addPrescription = (p: Omit<Prescription, "id" | "createdAt">) => {
    setPrescriptions((prev) => [...prev, { ...p, id: uid(), createdAt: today }]);
  };
  const updatePrescription = (id: string, data: Partial<Prescription>) => {
    setPrescriptions((prev) => prev.map((p) => (p.id === id ? { ...p, ...data } : p)));
  };
  const deletePrescription = (id: string) => {
    setPrescriptions((prev) => prev.filter((p) => p.id !== id));
  };

  // ── User management ──────────────────────────────────────
  const updateUserRole = (targetUid: string, role: UserRole) => {
    setAllUsers((prev) => prev.map((u) => (u.uid === targetUid ? { ...u, role } : u)));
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
