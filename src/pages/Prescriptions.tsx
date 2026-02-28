import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useData, Prescription, Medicine } from "../context/DataContext";
import { Plus, X, FileText, Download, Eye, Pill, Stethoscope } from "lucide-react";

const EMPTY_MEDICINE: Medicine = { name: "", dosage: "", frequency: "", duration: "" };

export default function Prescriptions() {
  const { user } = useAuth();
  const { prescriptions, addPrescription, patients } = useData();
  const [showModal, setShowModal] = useState(false);
  const [viewRx, setViewRx] = useState<Prescription | null>(null);

  const [form, setForm] = useState({
    patientId: "",
    patientName: "",
    diagnosis: "",
    medicines: [{ ...EMPTY_MEDICINE }] as Medicine[],
    notes: "",
  });

  // Filter prescriptions based on role
  let visibleRx = [...prescriptions];
  if (user?.role === "patient") {
    visibleRx = visibleRx.filter((p) => p.patientName === user.name);
  } else if (user?.role === "doctor") {
    visibleRx = visibleRx.filter((p) => p.doctorId === user.uid);
  }
  visibleRx.sort((a, b) => b.date.localeCompare(a.date));

  const handlePatientSelect = (patientId: string) => {
    const p = patients.find((pt) => pt.id === patientId);
    setForm({ ...form, patientId, patientName: p?.name || "" });
  };

  const updateMedicine = (index: number, field: keyof Medicine, value: string) => {
    const updated = [...form.medicines];
    updated[index] = { ...updated[index], [field]: value };
    setForm({ ...form, medicines: updated });
  };

  const addMedicine = () => {
    setForm({ ...form, medicines: [...form.medicines, { ...EMPTY_MEDICINE }] });
  };

  const removeMedicine = (index: number) => {
    if (form.medicines.length <= 1) return;
    setForm({ ...form, medicines: form.medicines.filter((_, i) => i !== index) });
  };

  const handleSave = () => {
    if (!form.patientName || !form.diagnosis || !form.medicines[0]?.name) return;
    addPrescription({
      ...form,
      doctorId: user?.uid || "",
      doctorName: user?.name || "",
      date: new Date().toISOString().split("T")[0],
    });
    setShowModal(false);
    setForm({ patientId: "", patientName: "", diagnosis: "", medicines: [{ ...EMPTY_MEDICINE }], notes: "" });
  };

  const downloadPDF = (rx: Prescription) => {
    const html = `<!DOCTYPE html>
<html><head><title>Prescription - ${rx.patientName}</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Segoe UI', Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 40px; color: #1a1a1a; }
  .header { text-align: center; border-bottom: 3px solid #0d9488; padding-bottom: 20px; margin-bottom: 24px; }
  .header h1 { color: #0d9488; font-size: 28px; margin-bottom: 4px; }
  .header p { color: #666; font-size: 13px; }
  .rx-symbol { font-size: 32px; color: #0d9488; margin-bottom: 8px; }
  .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px; padding: 16px; background: #f0fdfa; border-radius: 8px; }
  .info-item label { font-size: 11px; text-transform: uppercase; color: #666; letter-spacing: 0.5px; font-weight: 600; }
  .info-item p { font-size: 14px; font-weight: 500; margin-top: 2px; }
  .section { margin-bottom: 20px; }
  .section h3 { font-size: 14px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; color: #0d9488; margin-bottom: 12px; padding-bottom: 6px; border-bottom: 1px solid #e5e7eb; }
  table { width: 100%; border-collapse: collapse; }
  th { text-align: left; padding: 10px 12px; background: #f8fafc; font-size: 12px; font-weight: 600; color: #666; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 2px solid #e5e7eb; }
  td { padding: 10px 12px; font-size: 14px; border-bottom: 1px solid #f1f5f9; }
  tr:last-child td { border-bottom: none; }
  .notes { background: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 12px 16px; font-size: 13px; color: #92400e; }
  .footer { margin-top: 40px; padding-top: 20px; border-top: 2px solid #e5e7eb; display: flex; justify-content: space-between; }
  .signature { text-align: right; }
  .signature .line { width: 200px; border-top: 1px solid #333; margin-top: 40px; margin-left: auto; padding-top: 4px; font-size: 13px; color: #666; }
  @media print { body { padding: 20px; } }
</style></head><body>
  <div class="header">
    <div class="rx-symbol">⚕</div>
    <h1>ClinicFlow</h1>
    <p>Healthcare Management System • Digital Prescription</p>
  </div>
  <div class="info-grid">
    <div class="info-item"><label>Patient Name</label><p>${rx.patientName}</p></div>
    <div class="info-item"><label>Date</label><p>${new Date(rx.date + 'T00:00:00').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p></div>
    <div class="info-item"><label>Prescribing Doctor</label><p>${rx.doctorName}</p></div>
    <div class="info-item"><label>Prescription ID</label><p>${rx.id.toUpperCase()}</p></div>
  </div>
  <div class="section">
    <h3>Diagnosis</h3>
    <p style="font-size:14px;">${rx.diagnosis}</p>
  </div>
  <div class="section">
    <h3>Prescribed Medications</h3>
    <table>
      <thead><tr><th>#</th><th>Medicine</th><th>Dosage</th><th>Frequency</th><th>Duration</th></tr></thead>
      <tbody>${rx.medicines.map((m, i) => `<tr><td>${i + 1}</td><td><strong>${m.name}</strong></td><td>${m.dosage}</td><td>${m.frequency}</td><td>${m.duration}</td></tr>`).join("")}</tbody>
    </table>
  </div>
  ${rx.notes ? `<div class="section"><h3>Additional Notes</h3><div class="notes">${rx.notes}</div></div>` : ""}
  <div class="footer">
    <div><p style="font-size:12px;color:#666;">Generated by ClinicFlow</p><p style="font-size:11px;color:#999;">This is a computer-generated prescription</p></div>
    <div class="signature"><div class="line">${rx.doctorName}</div></div>
  </div>
</body></html>`;
    const win = window.open("", "_blank");
    if (win) {
      win.document.write(html);
      win.document.close();
      setTimeout(() => win.print(), 600);
    }
  };

  const isDoctor = user?.role === "doctor";

  return (
    <div className="space-y-6">
      {/* ── Header ─────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {user?.role === "patient" ? "My Prescriptions" : "Prescriptions"}
          </h1>
          <p className="text-sm text-gray-500 mt-1">{visibleRx.length} prescriptions</p>
        </div>
        {isDoctor && (
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 transition"
          >
            <Plus className="h-4 w-4" /> Write Prescription
          </button>
        )}
      </div>

      {/* ── Prescriptions List ─────────────────────────────── */}
      {visibleRx.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center shadow-sm">
          <FileText className="mx-auto h-12 w-12 text-gray-300 mb-3" />
          <p className="text-gray-500 font-medium">No prescriptions found</p>
          <p className="text-sm text-gray-400 mt-1">
            {isDoctor ? "Click 'Write Prescription' to create one." : "Your prescriptions will appear here."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {visibleRx.map((rx) => (
            <div key={rx.id} className="rounded-xl border border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow overflow-hidden">
              {/* Card header */}
              <div className="bg-gradient-to-r from-teal-500 to-teal-600 px-5 py-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Pill className="h-4 w-4 text-white/80" />
                    <span className="text-xs font-medium text-teal-100">Prescription</span>
                  </div>
                  <span className="text-xs text-teal-100">{rx.date}</span>
                </div>
              </div>

              <div className="p-5">
                <div className="mb-3">
                  <p className="font-semibold text-gray-900">{rx.patientName}</p>
                  <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                    <Stethoscope className="h-3 w-3" /> {rx.doctorName}
                  </p>
                </div>

                <div className="mb-3">
                  <p className="text-xs font-semibold text-gray-500 uppercase">Diagnosis</p>
                  <p className="text-sm text-gray-700 mt-0.5">{rx.diagnosis}</p>
                </div>

                <div className="mb-4">
                  <p className="text-xs font-semibold text-gray-500 uppercase mb-1">
                    Medicines ({rx.medicines.length})
                  </p>
                  <div className="space-y-1">
                    {rx.medicines.slice(0, 3).map((m, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm">
                        <div className="h-1.5 w-1.5 rounded-full bg-teal-500 flex-shrink-0" />
                        <span className="text-gray-700 font-medium">{m.name}</span>
                        <span className="text-gray-400 text-xs">— {m.dosage}</span>
                      </div>
                    ))}
                    {rx.medicines.length > 3 && (
                      <p className="text-xs text-gray-400">+{rx.medicines.length - 3} more</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-gray-100">
                  <button
                    onClick={() => setViewRx(rx)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50 transition"
                  >
                    <Eye className="h-3.5 w-3.5" /> View
                  </button>
                  <button
                    onClick={() => downloadPDF(rx)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-50 border border-teal-200 px-3 py-2 text-xs font-medium text-teal-700 hover:bg-teal-100 transition"
                  >
                    <Download className="h-3.5 w-3.5" /> Download
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── View Modal ─────────────────────────────────────── */}
      {viewRx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setViewRx(null)} />
          <div className="relative z-10 w-full max-w-2xl rounded-2xl bg-white shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
              <h3 className="text-lg font-semibold text-gray-900">Prescription Details</h3>
              <button onClick={() => setViewRx(null)} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="px-6 py-5 space-y-5">
              <div className="grid grid-cols-2 gap-4 rounded-lg bg-gray-50 p-4">
                <div><p className="text-xs text-gray-500 uppercase font-semibold">Patient</p><p className="text-sm font-medium">{viewRx.patientName}</p></div>
                <div><p className="text-xs text-gray-500 uppercase font-semibold">Date</p><p className="text-sm font-medium">{viewRx.date}</p></div>
                <div><p className="text-xs text-gray-500 uppercase font-semibold">Doctor</p><p className="text-sm font-medium">{viewRx.doctorName}</p></div>
                <div><p className="text-xs text-gray-500 uppercase font-semibold">ID</p><p className="text-sm font-medium font-mono">{viewRx.id}</p></div>
              </div>

              <div>
                <p className="text-sm font-semibold text-gray-700 mb-1">Diagnosis</p>
                <p className="text-sm text-gray-600 bg-teal-50 rounded-lg px-4 py-3 border border-teal-100">{viewRx.diagnosis}</p>
              </div>

              <div>
                <p className="text-sm font-semibold text-gray-700 mb-2">Prescribed Medications</p>
                <div className="rounded-lg border border-gray-200 overflow-hidden">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500">#</th>
                        <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500">Medicine</th>
                        <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500">Dosage</th>
                        <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500">Frequency</th>
                        <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500">Duration</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {viewRx.medicines.map((m, i) => (
                        <tr key={i}>
                          <td className="px-4 py-2.5 text-sm text-gray-500">{i + 1}</td>
                          <td className="px-4 py-2.5 text-sm font-medium text-gray-900">{m.name}</td>
                          <td className="px-4 py-2.5 text-sm text-gray-600">{m.dosage}</td>
                          <td className="px-4 py-2.5 text-sm text-gray-600">{m.frequency}</td>
                          <td className="px-4 py-2.5 text-sm text-gray-600">{m.duration}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {viewRx.notes && (
                <div>
                  <p className="text-sm font-semibold text-gray-700 mb-1">Notes</p>
                  <p className="text-sm text-amber-800 bg-amber-50 rounded-lg px-4 py-3 border border-amber-200">{viewRx.notes}</p>
                </div>
              )}
            </div>
            <div className="flex items-center justify-end gap-3 border-t border-gray-100 px-6 py-4">
              <button onClick={() => setViewRx(null)} className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 transition">Close</button>
              <button onClick={() => downloadPDF(viewRx)} className="rounded-lg bg-teal-600 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-700 transition shadow-sm flex items-center gap-2">
                <Download className="h-4 w-4" /> Download PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Write Prescription Modal ───────────────────────── */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative z-10 w-full max-w-2xl rounded-2xl bg-white shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-teal-600" />
                <h3 className="text-lg font-semibold text-gray-900">Write Prescription</h3>
              </div>
              <button onClick={() => setShowModal(false)} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="px-6 py-5 space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Patient *</label>
                <select value={form.patientId} onChange={(e) => handlePatientSelect(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20">
                  <option value="">Select a patient</option>
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} — {p.age} yrs, {p.gender}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Diagnosis *</label>
                <input value={form.diagnosis} onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  placeholder="e.g., Type 2 Diabetes Mellitus" />
              </div>

              {/* Medicines */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-700">Medicines *</label>
                  <button onClick={addMedicine} type="button"
                    className="inline-flex items-center gap-1 rounded-lg px-3 py-1 text-xs font-medium text-teal-700 bg-teal-50 hover:bg-teal-100 transition">
                    <Plus className="h-3 w-3" /> Add Medicine
                  </button>
                </div>
                <div className="space-y-3">
                  {form.medicines.map((med, idx) => (
                    <div key={idx} className="rounded-lg border border-gray-200 bg-gray-50/50 p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-gray-500">Medicine #{idx + 1}</span>
                        {form.medicines.length > 1 && (
                          <button onClick={() => removeMedicine(idx)} className="text-xs text-red-500 hover:text-red-700">Remove</button>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input value={med.name} onChange={(e) => updateMedicine(idx, "name", e.target.value)}
                          className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-teal-500 focus:outline-none"
                          placeholder="Medicine name" />
                        <input value={med.dosage} onChange={(e) => updateMedicine(idx, "dosage", e.target.value)}
                          className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-teal-500 focus:outline-none"
                          placeholder="Dosage (e.g., 500mg)" />
                        <input value={med.frequency} onChange={(e) => updateMedicine(idx, "frequency", e.target.value)}
                          className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-teal-500 focus:outline-none"
                          placeholder="Frequency (e.g., Twice daily)" />
                        <input value={med.duration} onChange={(e) => updateMedicine(idx, "duration", e.target.value)}
                          className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-teal-500 focus:outline-none"
                          placeholder="Duration (e.g., 3 months)" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Additional Notes</label>
                <textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 resize-none"
                  placeholder="Diet recommendations, follow-up instructions…" />
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 border-t border-gray-100 px-6 py-4">
              <button onClick={() => setShowModal(false)} className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 transition">Cancel</button>
              <button onClick={handleSave} disabled={!form.patientName || !form.diagnosis}
                className="rounded-lg bg-teal-600 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-700 transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed">
                Save Prescription
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
