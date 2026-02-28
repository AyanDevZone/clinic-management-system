import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { Link } from "react-router-dom";
import {
  Users, CalendarDays, FileText, UserCog, Clock, CheckCircle,
  AlertCircle, TrendingUp, Activity, ArrowRight, Stethoscope,
} from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  Pending: "bg-amber-100 text-amber-700",
  Confirmed: "bg-blue-100 text-blue-700",
  Completed: "bg-green-100 text-green-700",
  Cancelled: "bg-red-100 text-red-700",
};

export default function Dashboard() {
  const { user } = useAuth();
  const { patients, appointments, prescriptions, allUsers } = useData();

  if (!user) return null;

  const today = new Date().toISOString().split("T")[0];
  const todayAppts = appointments.filter((a) => a.date === today);
  const pendingAppts = appointments.filter((a) => a.status === "Pending");
  const myAppts = appointments.filter((a) =>
    user.role === "doctor" ? a.doctorId === user.uid : a.patientName === user.name
  );
  const myTodayAppts = myAppts.filter((a) => a.date === today);
  const myPrescriptions = prescriptions.filter((p) =>
    user.role === "doctor" ? p.doctorId === user.uid : p.patientName === user.name
  );

  // ── Stats per role ───────────────────────────────────────
  const adminStats = [
    { label: "Total Patients", value: patients.length, icon: Users, color: "bg-blue-500", trend: "+12%" },
    { label: "Today's Appointments", value: todayAppts.length, icon: CalendarDays, color: "bg-teal-500", trend: `${pendingAppts.length} pending` },
    { label: "Prescriptions", value: prescriptions.length, icon: FileText, color: "bg-purple-500", trend: "This month" },
    { label: "Team Members", value: allUsers.filter((u) => u.role !== "patient").length, icon: UserCog, color: "bg-amber-500", trend: "Active" },
  ];

  const doctorStats = [
    { label: "My Appointments Today", value: myTodayAppts.length, icon: CalendarDays, color: "bg-teal-500", trend: "Scheduled" },
    { label: "Pending Appointments", value: myAppts.filter((a) => a.status === "Pending").length, icon: Clock, color: "bg-amber-500", trend: "Awaiting" },
    { label: "My Prescriptions", value: myPrescriptions.length, icon: FileText, color: "bg-purple-500", trend: "Written" },
    { label: "Total Patients", value: patients.length, icon: Users, color: "bg-blue-500", trend: "Registered" },
  ];

  const receptionistStats = [
    { label: "Today's Appointments", value: todayAppts.length, icon: CalendarDays, color: "bg-teal-500", trend: "Scheduled" },
    { label: "Pending Confirmations", value: pendingAppts.length, icon: AlertCircle, color: "bg-amber-500", trend: "Action needed" },
    { label: "Registered Patients", value: patients.length, icon: Users, color: "bg-blue-500", trend: "Total" },
    { label: "Completed Today", value: todayAppts.filter((a) => a.status === "Completed").length, icon: CheckCircle, color: "bg-green-500", trend: "Done" },
  ];

  const patientStats = [
    { label: "Upcoming Appointments", value: myAppts.filter((a) => a.date >= today && a.status !== "Cancelled" && a.status !== "Completed").length, icon: CalendarDays, color: "bg-teal-500", trend: "Scheduled" },
    { label: "My Prescriptions", value: myPrescriptions.length, icon: FileText, color: "bg-purple-500", trend: "Active" },
    { label: "Completed Visits", value: myAppts.filter((a) => a.status === "Completed").length, icon: CheckCircle, color: "bg-green-500", trend: "Total" },
    { label: "Pending", value: myAppts.filter((a) => a.status === "Pending").length, icon: Clock, color: "bg-amber-500", trend: "Awaiting" },
  ];

  const stats =
    user.role === "admin" ? adminStats :
    user.role === "doctor" ? doctorStats :
    user.role === "receptionist" ? receptionistStats :
    patientStats;

  const recentAppts = user.role === "patient" || user.role === "doctor"
    ? [...myAppts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5)
    : [...appointments].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good Morning";
    if (h < 17) return "Good Afternoon";
    return "Good Evening";
  };

  return (
    <div className="space-y-6">
      {/* ── Header ─────────────────────────────────────────── */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{greeting()}, {user.name.split(" ")[0]} 👋</h1>
        <p className="text-sm text-gray-500 mt-1">Here's what's happening at your clinic today.</p>
      </div>

      {/* ── Stats Grid ─────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">{stat.label}</p>
                <p className="mt-2 text-3xl font-bold text-gray-900">{stat.value}</p>
                <p className="mt-1 text-xs text-gray-400 flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" /> {stat.trend}
                </p>
              </div>
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.color} shadow-sm`}>
                <stat.icon className="h-5 w-5 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ── Recent Appointments ───────────────────────────── */}
        <div className="lg:col-span-2 rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-teal-600" />
              <h2 className="font-semibold text-gray-900">Recent Appointments</h2>
            </div>
            <Link to="/appointments" className="text-xs font-medium text-teal-600 hover:text-teal-700 flex items-center gap-1">
              View All <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {recentAppts.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-gray-400">No appointments found</p>
            ) : (
              recentAppts.map((appt) => (
                <div key={appt.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-gray-50/50 transition-colors">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-100 text-teal-600">
                    <Stethoscope className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{appt.patientName}</p>
                    <p className="text-xs text-gray-500">{appt.doctorName} • {appt.date} at {appt.time}</p>
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_COLORS[appt.status]}`}>
                    {appt.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* ── Quick Actions ────────────────────────────────── */}
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-100 px-5 py-4">
            <h2 className="font-semibold text-gray-900">Quick Actions</h2>
          </div>
          <div className="p-4 space-y-2">
            {(user.role === "admin" || user.role === "receptionist" || user.role === "doctor") && (
              <>
                <Link to="/patients" className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-gray-700 bg-gray-50 hover:bg-teal-50 hover:text-teal-700 transition group">
                  <Users className="h-4 w-4 text-gray-400 group-hover:text-teal-600" />
                  Manage Patients
                  <ArrowRight className="h-3.5 w-3.5 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
                <Link to="/appointments" className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-gray-700 bg-gray-50 hover:bg-teal-50 hover:text-teal-700 transition group">
                  <CalendarDays className="h-4 w-4 text-gray-400 group-hover:text-teal-600" />
                  {user.role === "doctor" ? "View Schedule" : "Book Appointment"}
                  <ArrowRight className="h-3.5 w-3.5 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              </>
            )}
            {(user.role === "admin" || user.role === "doctor") && (
              <Link to="/prescriptions" className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-gray-700 bg-gray-50 hover:bg-teal-50 hover:text-teal-700 transition group">
                <FileText className="h-4 w-4 text-gray-400 group-hover:text-teal-600" />
                {user.role === "doctor" ? "Write Prescription" : "View Prescriptions"}
                <ArrowRight className="h-3.5 w-3.5 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>
            )}
            {user.role === "admin" && (
              <Link to="/manage-users" className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-gray-700 bg-gray-50 hover:bg-teal-50 hover:text-teal-700 transition group">
                <UserCog className="h-4 w-4 text-gray-400 group-hover:text-teal-600" />
                Manage Users
                <ArrowRight className="h-3.5 w-3.5 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>
            )}
            {user.role === "patient" && (
              <>
                <Link to="/appointments" className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-gray-700 bg-gray-50 hover:bg-teal-50 hover:text-teal-700 transition group">
                  <CalendarDays className="h-4 w-4 text-gray-400 group-hover:text-teal-600" />
                  My Appointments
                  <ArrowRight className="h-3.5 w-3.5 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
                <Link to="/prescriptions" className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-gray-700 bg-gray-50 hover:bg-teal-50 hover:text-teal-700 transition group">
                  <FileText className="h-4 w-4 text-gray-400 group-hover:text-teal-600" />
                  My Prescriptions
                  <ArrowRight className="h-3.5 w-3.5 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              </>
            )}
          </div>

          {/* Demo mode notice */}
          <div className="mx-4 mb-4 rounded-lg bg-amber-50 border border-amber-200 px-4 py-3">
            <p className="text-xs font-semibold text-amber-800">🎯 Demo Mode Active</p>
            <p className="text-[11px] text-amber-600 mt-0.5">
              Using local storage. Connect Firebase for production use.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
