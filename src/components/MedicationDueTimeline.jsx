import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useNurse } from "../context/NurseContext";
import { avatarFor } from "../data/avatars";
import { timeToMinutes, untilLabel } from "../data/patientDetails";
import StatusPill from "./StatusPill";
import "./MedicationDueTimeline.css";

const VISIBLE = 4;

export default function MedicationDueTimeline() {
  const { medications, patients } = useNurse();
  const navigate = useNavigate();
  const [all, setAll] = useState(false);

  const patientById = useMemo(() => Object.fromEntries(patients.map((p) => [p.id, p])), [patients]);
  const due = useMemo(
    () => medications.filter((m) => m.status !== "Given").sort((a, b) => timeToMinutes(a.time) - timeToMinutes(b.time)),
    [medications]
  );
  const rows = all ? due : due.slice(0, VISIBLE);

  return (
    <section className="mdt">
      <h3>Medication Due Timeline</h3>

      {due.length === 0 ? (
        <p className="nd-empty">No medications are due right now.</p>
      ) : (
        <ul className={`mdt-list ${all ? "scroll" : ""}`}>
          {rows.map((m, i) => {
            const p = patientById[m.patientId];
            return (
              <li key={m.id}>
                <button type="button" className="mdt-row" onClick={() => navigate(`/patient/${m.patientId}`)} aria-label={`Open ${p?.name}`}>
                  <span className={`mdt-dot ${i === 0 ? "first" : ""}`} />
                  <span className="mdt-time">
                    <strong>{m.time}</strong>
                    <em>{untilLabel(m.time)}</em>
                  </span>
                  <img src={avatarFor(p?.gender, p?.avatar)} alt="" />
                  <span className="mdt-who">
                    <strong>{p?.name}</strong> <small>( {m.bed} )</small>
                  </span>
                  <span className="mdt-drug">{m.medication} {m.dose}</span>
                  <StatusPill status={m.status} variant="med" />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {due.length > VISIBLE && (
        <button type="button" className="mdt-link" onClick={() => setAll((v) => !v)}>
          {all ? "Show Less" : "View All Timeline"}
        </button>
      )}
    </section>
  );
}