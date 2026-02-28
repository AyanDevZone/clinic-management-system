import { useData } from "../context/DataContext";
import { useAuth, UserRole } from "../context/AuthContext";
import { Shield, Stethoscope, ClipboardList, User } from "lucide-react";

const ROLE_CONFIG: Record<string, { icon: any; color: string; bg: string }> = {
  admin: { icon: Shield, color: "text-purple-600", bg: "bg-purple-100" },
  doctor: { icon: Stethoscope, color: "text-teal-600", bg: "bg-teal-100" },
  receptionist: { icon: ClipboardList, color: "text-blue-600", bg: "bg-blue-100" },
  patient: { icon: User, color: "text-emerald-600", bg: "bg-emerald-100" },
};

const ROLES: UserRole[] = ["admin", "doctor", "receptionist", "patient"];

export default function ManageUsers() {
  const { user } = useAuth();
  const { allUsers, updateUserRole } = useData();

  if (user?.role !== "admin") {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">Access denied. Admin only.</p>
      </div>
    );
  }

  const roleCount = (role: string) => allUsers.filter((u) => u.role === role).length;

  return (
    <div className="space-y-6">
      {/* ── Header ─────────────────────────────────────────── */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Manage Users</h1>
        <p className="text-sm text-gray-500 mt-1">{allUsers.length} registered users</p>
      </div>

      {/* ── Role Summary Cards ─────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {ROLES.map((role) => {
          const config = ROLE_CONFIG[role];
          const Icon = config.icon;
          return (
            <div key={role} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${config.bg}`}>
                  <Icon className={`h-5 w-5 ${config.color}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{roleCount(role)}</p>
                  <p className="text-xs text-gray-500 capitalize">{role}s</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Users Table ────────────────────────────────────── */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50">
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">User</th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Email</th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Current Role</th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Joined</th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Change Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {allUsers.map((u) => {
                const config = ROLE_CONFIG[u.role];
                const Icon = config.icon;
                return (
                  <tr key={u.uid} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className={`flex h-9 w-9 items-center justify-center rounded-full ${config.bg} ${config.color} text-sm font-bold`}>
                          {u.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{u.name}</p>
                          <p className="text-xs text-gray-400">UID: {u.uid}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-sm text-gray-600">{u.email}</td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${config.bg} ${config.color}`}>
                        <Icon className="h-3 w-3" />
                        {u.role}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-sm text-gray-500">{u.createdAt}</td>
                    <td className="px-5 py-3.5">
                      <select
                        value={u.role}
                        onChange={(e) => updateUserRole(u.uid, e.target.value as UserRole)}
                        disabled={u.uid === user.uid}
                        className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 disabled:opacity-50 disabled:cursor-not-allowed capitalize"
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>{r}</option>
                        ))}
                      </select>
                      {u.uid === user.uid && (
                        <p className="text-[10px] text-gray-400 mt-0.5">Cannot change own role</p>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
