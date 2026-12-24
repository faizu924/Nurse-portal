import { useState } from "react";
import Modal from "./Modal";
import { useNurse } from "../context/NurseContext";

export const MED_TYPES = ["Tablet", "Injection", "IV Fluid", "Syrup", "Inhaler"];
export const MED_STATUSES = ["Pending", "Due Soon", "Overdue"];

const to24 = (t) => {
  const m = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(t || "");
  if (!m) return "09:00";
  let h = Number(m[1]) % 12;
  if (m[3].toUpperCase() === "PM") h += 12;
  return `${String(h).padStart(2, "0")}:${m[2]}`;
};
export const to12 = (v) => {
  const [h, m] = v.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  return `${String(h % 12 || 12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${suffix}`;
};

export default function MedicationForm({ medication, onClose }) {
  const { patients, addMedication, updateMedication, toast } = useNurse();
  const editing = Boolean(medication);
  const [form, setForm] = useState({
    patientId: medication?.patientId ?? "",
    medication: medication?.medication ?? "",
    dose: medication?.dose ?? "",
    detail: medication?.detail ?? "",
    type: medication?.type ?? "Tablet",
    time: to24(medication?.time),
    doctor: medication?.doctor ?? "",
    status: medication?.status === "Given" ? "Pending" : medication?.status ?? "Pending",
  });
  const [errors, setErrors] = useState({});

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const onPatient = (id) => {
    const p = patients.find((x) => x.id === id);
    setForm((f) => ({ ...f, patientId: id, doctor: p ? p.doctor : f.doctor }));
  };

  const submit = () => {
    const e = {};
    if (!form.patientId) e.patientId = "Select a patient.";
    if (!form.medication.trim()) e.medication = "Enter the medication name.";
    if (!form.dose.trim()) e.dose = "Enter the dose.";
    if (!form.doctor) e.doctor = "Select the prescribing doctor.";
    setErrors(e);
    if (Object.keys(e).length) return;

    const p = patients.find((x) => x.id === form.patientId);
    const payload = {
      patientId: form.patientId,
      bed: `ICU-A ${p.bed}`,
      medication: form.medication.trim(),
      dose: form.dose.trim(),
      detail: form.detail.trim() || form.dose.trim(),
      type: form.type,
      time: to12(form.time),
      date: "24 May 2025",
      doctor: form.doctor,
      status: form.status,
    };
    if (editing) {
      updateMedication(medication.id, payload);
      toast("Medication updated");
    } else {
      addMedication(payload);
      toast("Medication added");
    }
    onClose();
  };

  const doctors = [...new Set(patients.map((p) => p.doctor))];

  return (
    <Modal
      title={editing ? "Edit Medication" : "Add Medication"}
      subtitle="Schedule a medication to administer."
      onClose={onClose}
      footer={
        <>
          <button type="button" className="nd-btn ghost" onClick={onClose}>Cancel</button>
          <button type="button" className="nd-btn primary" onClick={submit}>{editing ? "Save changes" : "Add Medication"}</button>
        </>
      }
    >
      <div className="nd-field">
        <label htmlFor="mf-patient">Patient</label>
        <select id="mf-patient" className="nd-select" value={form.patientId} onChange={(e) => onPatient(e.target.value)}>
          <option value="">Select patient</option>
          {patients.map((p) => (
            <option key={p.id} value={p.id}>{p.name} - Bed {p.bed}</option>
          ))}
        </select>
        {errors.patientId && <span className="nd-error">{errors.patientId}</span>}
      </div>

      <div className="nd-field-row">
        <div className="nd-field">
          <label htmlFor="mf-med">Medication</label>
          <input id="mf-med" className="nd-input" value={form.medication} onChange={(e) => set("medication", e.target.value)} placeholder="e.g. Paracetamol" />
          {errors.medication && <span className="nd-error">{errors.medication}</span>}
        </div>
        <div className="nd-field">
          <label htmlFor="mf-dose">Dose</label>
          <input id="mf-dose" className="nd-input" value={form.dose} onChange={(e) => set("dose", e.target.value)} placeholder="e.g. 650 mg" />
          {errors.dose && <span className="nd-error">{errors.dose}</span>}
        </div>
      </div>

      <div className="nd-field-row">
        <div className="nd-field">
          <label htmlFor="mf-type">Type</label>
          <select id="mf-type" className="nd-select" value={form.type} onChange={(e) => set("type", e.target.value)}>
            {MED_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div className="nd-field">
          <label htmlFor="mf-time">Time</label>
          <input id="mf-time" type="time" className="nd-input" value={form.time} onChange={(e) => set("time", e.target.value)} />
        </div>
      </div>

      <div className="nd-field-row">
        <div className="nd-field">
          <label htmlFor="mf-doc">Prescribed By</label>
          <select id="mf-doc" className="nd-select" value={form.doctor} onChange={(e) => set("doctor", e.target.value)}>
            <option value="">Select doctor</option>
            {doctors.map((d) => <option key={d}>{d}</option>)}
          </select>
          {errors.doctor && <span className="nd-error">{errors.doctor}</span>}
        </div>
        <div className="nd-field">
          <label htmlFor="mf-status">Status</label>
          <select id="mf-status" className="nd-select" value={form.status} onChange={(e) => set("status", e.target.value)}>
            {MED_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>
    </Modal>
  );
}
