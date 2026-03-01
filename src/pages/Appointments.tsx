import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useData, Appointment } from "../context/DataContext";
import { Plus, X, CalendarDays, Clock, CheckCircle, XCircle, Filter } from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  Pending: "bg-amber-100 text-amber-700 border-amber-200",
  Confirmed: "bg-blue-100 text-blue-700 border-blue-200",
  Completed: "bg-green-100 text-green-700 border-green-200",
  Cancelled: "bg-red-100 text-red-700 border-red-200",
};

const STATUS_ICONS: Record<string, any> = {
  Pending: Clock,
  Confirmed: CheckCircle,
  Completed: CheckCircle,
  Cancelled: XCircle,
};

const STATUSES: Appointment["status"][] = ["Pending", "Confirmed", "Completed", "Cancelled"];

export default function Appointments() {
  const { user } = useAuth();
  const { appointments, addAppointment, updateAppointment, patients, allUsers } = useData();
  const [showModal, setShowModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("All");

  const today = new Date().toISOString().split("T")[0];

  // Get list of doctors from allUsers for the booking form
  const doctors = allUsers.filter((u) => u.role === "doctor");

  const [form, setForm] = useState({
    patientId: "",
    patientName: "",
    doctorId: "",
    doctorName: "",
    date: today,
    time: "09:00",
    status: "Pending" as Appointment["status"],
    notes: "",
  });

  // Filter appointments based on role
  let visibleAppts = [...appointments];
  if (user?.role === "patient") {
    visibleAppts = visibleAppts.filter((a) => a.patientName === user.name);
  } else if (user?.role === "doctor") {
    visibleAppts = visibleAppts.filter((a) => a.doctorId === user.uid);
  }

  if (statusFilter !== "All") {
    visibleAppts = visibleAppts.filter((a) => a.status === statusFilter);
  }

  visibleAppts.sort((a, b) => {
    const dateComp = b.date.localeCompare(a.date);
    if (dateComp !== 0) return dateComp;
    return a.time.localeCompare(b.time);
  });

  const handlePatientSelect = (patientId: string) => {
    const p = patients.find((pt) => pt.id === patientId);
    setForm({ ...form, patientId, patientName: p?.name || "" });
  };

  const handleDoctorSelect = (doctorUid: string) => {
    const d = doctors.find((doc) => doc.uid === doctorUid);
    setForm({ ...form, doctorId: doctorUid, doctorName: d?.name || "" });
  };

  const openModal = () => {
    // If the current user is a doctor, auto-select themselves
    if (user?.role === "doctor") {
      setForm({
        patientId: "",
        patientName: "",
        doctorId: user.uid,
        doctorName: user.name,
        date: today,
        time: "09:00",
        status: "Pending",
        notes: "",
      });
    } else {
      setForm({
        patientId: "",
        patientName: "",
        doctorId: doctors.length > 0 ? doctors[0].uid : "",
        doctorName: doctors.length > 0 ? doctors[0].name : "",
        date: today,
        time: "09:00",
        status: "Pending",
        notes: "",
      });
    }
    setShowModal(true);
  };

  const handleSave = () => {
    if (!form.patientName.trim() || !form.date || !form.time || !form.doctorName.trim()) return;
    addAppointment(form);
    setShowModal(false);
  };

  const updateStatus = (id: string, status: Appointment["status"]) => {
    updateAppointment(id, { status });
  };

  const canBook = user?.role !== "patient";
  const canUpdateStatus = user?.role === "admin" || user?.role === "doctor" || user?.role === "receptionist";

  // Group by date
  const grouped: Record<string, typeof visibleAppts> = {};
  visibleAppts.forEach((a) => {
    if (!grouped[a.date]) grouped[a.date] = [];
    grouped[a.date].push(a);
  });

  const formatDate = (dateStr: string) => {
    if (dateStr === today) return "Today";
    const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
    if (dateStr === yesterday) return "Yesterday";
    if (dateStr === tomorrow) return "Tomorrow";
    return new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  };

  return (
    <div className="space-y-6">
      {/* ── Header ─────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {user?.role === "patient" ? "My Appointments" : "Appointments"}
          </h1>
          <p className="text-sm text-gray-500 mt-1">{visibleAppts.length} total appointments</p>
        </div>
        {canBook && (
          <button
            onClick={openModal}
            className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 transition"
          >
            <Plus className="h-4 w-4" /> Book Appointment
          </button>
        )}
      </div>

      {/* ── Filters ────────────────────────────────────────── */}
      <div className="flex items-center gap-2 flex-wrap">
        <Filter className="h-4 w-4 text-gray-400" />
        {["All", ...STATUSES].map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`rounded-full px-3 py-1 text-xs font-medium border transition ${
              statusFilter === s
                ? "bg-teal-600 text-white border-teal-600"
                : "bg-white text-gray-600 border-gray-200 hover:border-gray-300"
            }`}
          >
            {s} {s !== "All" && `(${(user?.role === "patient" ? appointments.filter((a) => a.patientName === user?.name && a.status === s) : user?.role === "doctor" ? appointments.filter((a) => a.doctorId === user?.uid && a.status === s) : appointments.filter((a) => a.status === s)).length})`}
          </button>
        ))}
      </div>

      {/* ── Appointment List grouped by date ────────────────── */}
      {Object.keys(grouped).length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center shadow-sm">
          <CalendarDays className="mx-auto h-12 w-12 text-gray-300 mb-3" />
          <p className="text-gray-500 font-medium">No appointments found</p>
          <p className="text-sm text-gray-400 mt-1">
            {canBook ? "Click 'Book Appointment' to schedule one." : "Your appointments will appear here."}
          </p>
        </div>
      ) : (
        Object.entries(grouped).map(([date, appts]) => (
          <div key={date}>
            <h3 className="text-sm font-semibold text-gray-500 mb-3 flex items-center gap-2">
              <CalendarDays className="h-4 w-4" />
              {formatDate(date)}
              <span className="text-xs font-normal text-gray-400">({appts.length} appointments)</span>
            </h3>
            <div className="space-y-2">
              {appts.map((appt) => {
                const StatusIcon = STATUS_ICONS[appt.status];
                return (
                  <div key={appt.id} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                      {/* Time badge */}
                      <div className="flex items-center gap-2 sm:w-24 flex-shrink-0">
                        <Clock className="h-4 w-4 text-gray-400" />
                        <span className="text-sm font-semibold text-gray-900">{appt.time}</span>
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900">{appt.patientName}</p>
                        <p className="text-xs text-gray-500">{appt.doctorName}</p>
                        {appt.notes && <p className="text-xs text-gray-400 mt-1 truncate">{appt.notes}</p>}
                      </div>

                      {/* Status */}
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_COLORS[appt.status]}`}>
                          <StatusIcon className="h-3 w-3" />
                          {appt.status}
                        </span>
                      </div>

                      {/* Actions */}
                      {canUpdateStatus && appt.status !== "Completed" && appt.status !== "Cancelled" && (
                        <div className="flex items-center gap-1 flex-shrink-0">
                          {appt.status === "Pending" && (
                            <button
                              onClick={() => updateStatus(appt.id, "Confirmed")}
                              className="rounded-lg px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 transition"
                            >
                              Confirm
                            </button>
                          )}
                          {(appt.status === "Pending" || appt.status === "Confirmed") && (
                            <>
                              <button
                                onClick={() => updateStatus(appt.id, "Completed")}
                                className="rounded-lg px-3 py-1.5 text-xs font-medium text-green-700 bg-green-50 hover:bg-green-100 transition"
                              >
                                Complete
                              </button>
                              <button
                                onClick={() => updateStatus(appt.id, "Cancelled")}
                                className="rounded-lg px-3 py-1.5 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 transition"
                              >
                                Cancel
                              </button>
                            </>
                          )}
                        </div>
                      )}
                      {user?.role === "patient" && appt.status === "Pending" && (
                        <button
                          onClick={() => updateStatus(appt.id, "Cancelled")}
                          className="rounded-lg px-3 py-1.5 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 transition"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))
      )}

      {/* ── Book Modal ─────────────────────────────────────── */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative z-10 w-full max-w-lg rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
              <div className="flex items-center gap-2">
                <CalendarDays className="h-5 w-5 text-teal-600" />
                <h3 className="text-lg font-semibold text-gray-900">Book Appointment</h3>
              </div>
              <button onClick={() => setShowModal(false)} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="px-6 py-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Patient *</label>
                <select
                  value={form.patientId}
                  onChange={(e) => handlePatientSelect(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                >
                  <option value="">Select a patient</option>
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Doctor *</label>
                {user?.role === "doctor" ? (
                  <input value={form.doctorName} readOnly
                    className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-600" />
                ) : (
                  <select
                    value={form.doctorId}
                    onChange={(e) => handleDoctorSelect(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  >
                    {doctors.length === 0 && <option value="">No doctors registered yet</option>}
                    {doctors.map((d) => (
                      <option key={d.uid} value={d.uid}>{d.name}</option>
                    ))}
                  </select>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
                  <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Time *</label>
                  <select value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20">
                    {["09:00","09:30","10:00","10:30","11:00","11:30","12:00","14:00","14:30","15:00","15:30","16:00","16:30","17:00"].map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 resize-none"
                  placeholder="Reason for visit…" />
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 border-t border-gray-100 px-6 py-4">
              <button onClick={() => setShowModal(false)} className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 transition">Cancel</button>
              <button onClick={handleSave} disabled={!form.patientName || !form.doctorName}
                className="rounded-lg bg-teal-600 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-700 transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed">
                Book Appointment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
