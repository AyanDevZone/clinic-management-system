import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Heart, Mail, Lock, AlertCircle, ArrowRight } from "lucide-react";

const DEMO_ACCOUNTS = [
  { email: "admin@clinic.com", password: "admin123", label: "Admin", color: "bg-purple-100 text-purple-700 border-purple-200" },
  { email: "doctor@clinic.com", password: "doctor123", label: "Doctor", color: "bg-teal-100 text-teal-700 border-teal-200" },
  { email: "receptionist@clinic.com", password: "rec123", label: "Receptionist", color: "bg-blue-100 text-blue-700 border-blue-200" },
  { email: "patient@clinic.com", password: "patient123", label: "Patient", color: "bg-emerald-100 text-emerald-700 border-emerald-200" },
];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = async (email: string, password: string) => {
    setEmail(email);
    setPassword(password);
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* ── Left Panel (branding) ──────────────────────────── */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-slate-900 via-slate-800 to-teal-900 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 h-72 w-72 rounded-full bg-teal-400 blur-3xl" />
          <div className="absolute bottom-20 right-20 h-96 w-96 rounded-full bg-blue-400 blur-3xl" />
        </div>
        <div className="relative z-10 flex flex-col justify-center px-16">
          <div className="flex items-center gap-3 mb-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-500 shadow-lg shadow-teal-500/30">
              <Heart className="h-6 w-6 text-white" fill="white" />
            </div>
            <h1 className="text-3xl font-bold text-white tracking-tight">ClinicFlow</h1>
          </div>
          <h2 className="text-4xl font-bold text-white leading-tight mb-4">
            Modern Clinic<br />Management System
          </h2>
          <p className="text-lg text-slate-300 max-w-md leading-relaxed">
            Streamline your practice with intelligent appointment scheduling,
            patient management, and digital prescriptions — all in one platform.
          </p>
          <div className="mt-12 grid grid-cols-2 gap-4">
            {[
              { num: "500+", label: "Clinics Trust Us" },
              { num: "50K+", label: "Patients Managed" },
              { num: "99.9%", label: "Uptime" },
              { num: "4.9★", label: "User Rating" },
            ].map((s) => (
              <div key={s.label} className="rounded-xl bg-white/5 backdrop-blur border border-white/10 px-4 py-3">
                <p className="text-2xl font-bold text-teal-400">{s.num}</p>
                <p className="text-xs text-slate-400">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right Panel (form) ─────────────────────────────── */}
      <div className="flex flex-1 items-center justify-center px-6 py-12 bg-gray-50">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-500">
              <Heart className="h-4 w-4 text-white" fill="white" />
            </div>
            <span className="text-xl font-bold text-slate-800">ClinicFlow</span>
          </div>

          <h2 className="text-2xl font-bold text-gray-900">Welcome back</h2>
          <p className="mt-1 text-sm text-gray-500">Sign in to your account to continue</p>

          {error && (
            <div className="mt-4 flex items-center gap-2 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-900 placeholder:text-gray-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 transition"
                  placeholder="you@clinic.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-900 placeholder:text-gray-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 transition"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              ) : (
                <>Sign In <ArrowRight className="h-4 w-4" /></>
              )}
            </button>
          </form>

          <p className="mt-4 text-center text-sm text-gray-500">
            Don't have an account?{" "}
            <Link to="/signup" className="font-medium text-teal-600 hover:text-teal-700">Create account</Link>
          </p>

          {/* ── Demo Credentials ─────────────────────────────── */}
          <div className="mt-8 rounded-xl border border-gray-200 bg-white p-4">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Quick Demo Access</p>
            <div className="grid grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  onClick={() => quickLogin(acc.email, acc.password)}
                  disabled={loading}
                  className={`rounded-lg border px-3 py-2 text-xs font-medium transition hover:shadow-sm active:scale-[0.98] disabled:opacity-50 ${acc.color}`}
                >
                  {acc.label}
                </button>
              ))}
            </div>
            <p className="mt-3 text-[11px] text-gray-400 text-center">Click a role to instantly sign in with demo credentials</p>
          </div>
        </div>
      </div>
    </div>
  );
}
