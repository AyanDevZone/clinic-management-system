import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  FileText,
  UserCog,
  LogOut,
  Menu,
  X,
  Heart,
  ChevronRight,
} from "lucide-react";

// ── Nav config per role ────────────────────────────────────
const NAV_ITEMS: Record<string, { to: string; label: string; icon: any }[]> = {
  admin: [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/patients", label: "Patients", icon: Users },
    { to: "/appointments", label: "Appointments", icon: CalendarDays },
    { to: "/prescriptions", label: "Prescriptions", icon: FileText },
    { to: "/manage-users", label: "Manage Users", icon: UserCog },
  ],
  doctor: [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/patients", label: "Patients", icon: Users },
    { to: "/appointments", label: "Appointments", icon: CalendarDays },
    { to: "/prescriptions", label: "Prescriptions", icon: FileText },
  ],
  receptionist: [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/patients", label: "Patients", icon: Users },
    { to: "/appointments", label: "Appointments", icon: CalendarDays },
  ],
  patient: [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/appointments", label: "My Appointments", icon: CalendarDays },
    { to: "/prescriptions", label: "My Prescriptions", icon: FileText },
  ],
};

const ROLE_COLORS: Record<string, string> = {
  admin: "bg-purple-500",
  doctor: "bg-teal-500",
  receptionist: "bg-blue-500",
  patient: "bg-emerald-500",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!user) return null;

  const navItems = NAV_ITEMS[user.role] || [];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col">
      {/* ── Brand ──────────────────────────────────────────── */}
      <div className="flex items-center gap-3 px-6 py-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500 shadow-lg shadow-teal-500/30">
          <Heart className="h-5 w-5 text-white" fill="white" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-white tracking-tight">ClinicFlow</h1>
          <p className="text-[11px] text-slate-400 -mt-0.5">Management System</p>
        </div>
      </div>

      {/* ── Navigation ─────────────────────────────────────── */}
      <nav className="mt-2 flex-1 space-y-1 px-3">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                isActive
                  ? "bg-teal-500/20 text-teal-400 shadow-sm"
                  : "text-slate-300 hover:bg-slate-700/60 hover:text-white"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <item.icon className={`h-[18px] w-[18px] ${isActive ? "text-teal-400" : "text-slate-400 group-hover:text-white"}`} />
                <span className="flex-1">{item.label}</span>
                {isActive && <ChevronRight className="h-4 w-4 text-teal-400" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* ── User Info & Logout ─────────────────────────────── */}
      <div className="border-t border-slate-700/50 px-4 py-4">
        <div className="flex items-center gap-3 mb-3">
          <div className={`flex h-9 w-9 items-center justify-center rounded-full ${ROLE_COLORS[user.role]} text-white text-sm font-bold shadow-md`}>
            {user.name.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{user.name}</p>
            <p className="text-[11px] text-slate-400 capitalize">{user.role}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-400 transition-colors hover:bg-red-500/10 hover:text-red-400"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-50">
      {/* ── Desktop Sidebar ────────────────────────────────── */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-slate-900 shadow-xl">
        <SidebarContent />
      </aside>

      {/* ── Mobile Overlay ─────────────────────────────────── */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <aside className="fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 shadow-2xl animate-slide-in">
            <button
              onClick={() => setSidebarOpen(false)}
              className="absolute right-3 top-5 rounded-lg p-1.5 text-slate-400 hover:bg-slate-700 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* ── Main Content ───────────────────────────────────── */}
      <div className="flex flex-1 flex-col lg:pl-64">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-gray-200 bg-white/80 backdrop-blur-md px-4 sm:px-6">
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex-1" />

          <div className="flex items-center gap-3">
            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
              user.role === "admin" ? "bg-purple-100 text-purple-700" :
              user.role === "doctor" ? "bg-teal-100 text-teal-700" :
              user.role === "receptionist" ? "bg-blue-100 text-blue-700" :
              "bg-emerald-100 text-emerald-700"
            }`}>
              {user.role}
            </span>
            <div className={`flex h-8 w-8 items-center justify-center rounded-full ${ROLE_COLORS[user.role]} text-white text-xs font-bold`}>
              {user.name.charAt(0)}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
