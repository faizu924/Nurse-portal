import { useState } from "react";
import Modal from "./Modal";
import StatusPill from "./StatusPill";
import { useNurse } from "../context/NurseContext";
import { avatarFor } from "../data/avatars";
import { DIET_TYPES } from "../data/seed";
import "./PatientModal.css";

const STATUSES = ["Stable", "Observation", "Critical"];

export default function PatientModal({ patientId, onClose }) {
  const { patients, medications, updatePatient, toast } = useNurse();
  const patient = patients.find((p) => p.id === patientId);
  const [status, setStatus] = useState(patient?.status);
  const [diet, setDiet] = useState(patient?.diet);
  if (!patient) return null;

  const meds = medications.filter((m) => m.patientId === patient.id && m.status !== "Given");
  const dirty = status !== patient.status || diet !== patient.diet;

  const save = () => {
    updatePatient(patient.id, { status, diet });
    toast(`${patient.name} updated`);
    onClose();
  };

  return (
    <Modal
      title="Patient Details"
      subtitle={`Bed ${patient.bed} · ICU-A`}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="nd-btn ghost" onClick={onClose}>Close</button>
          <button type="button" className="nd-btn primary" onClick={save} disabled={!dirty}>Save changes</button>
        </>
      }
    >
      <div className="pm-head">
        <img src={avatarFor(patient.gender, patient.avatar)} alt={patient.name} />
        <div>
          <h4>{patient.name}</h4>
          <p>{patient.mrn} | {patient.age} Y/{patient.gender}</p>
        </div>
        <StatusPill status={patient.status} />
      </div>

      <dl className="pm-grid">
        <div><dt>Condition</dt><dd>{patient.condition}</dd></div>
        <div><dt>Doctor</dt><dd>{patient.doctor}</dd></div>
        <div><dt>Bed No.</dt><dd>{patient.bed}</dd></div>
        <div><dt>Age</dt><dd>{patient.age}</dd></div>
      </dl>

      <div className="nd-field-row">
        <div className="nd-field">
          <label htmlFor="pm-status">Status</label>
          <select id="pm-status" className="nd-select" value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div className="nd-field">
          <label htmlFor="pm-diet">Diet</label>
          <select id="pm-diet" className="nd-select" value={diet} onChange={(e) => setDiet(e.target.value)}>
            {DIET_TYPES.map((d) => <option key={d}>{d}</option>)}
          </select>
        </div>
      </div>

      <h5 className="pm-sub">Pending medication</h5>
      {meds.length === 0 ? (
        <p className="pm-none">No pending medication for this patient.</p>
      ) : (
        <ul className="pm-meds">
          {meds.map((m) => (
            <li key={m.id}>
              <strong>{m.medication}</strong> <span>{m.dose}</span>
              <em>{m.time}</em>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
