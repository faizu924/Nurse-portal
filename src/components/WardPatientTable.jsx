import { useState } from "react";
import { Eye } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useNurse } from "../context/NurseContext";
import StatusPill from "./StatusPill";
import PatientModal from "./PatientModal";
import "./WardPatientTable.css";

export default function WardPatientTable() {
  const { patients } = useNurse();
  const navigate = useNavigate();
  const [selected, setSelected] = useState(null);

  return (
    <section className="nd-card wpt">
      <header className="card-head">
        <h3>Ward Patient List</h3>
        <button type="button" className="nd-btn outline small" onClick={() => navigate("/ip-patient-list")}>
          View all
        </button>
      </header>

      <div className="wpt-scroll">
        <table className="wpt-table">
          <thead>
            <tr>
              <th>Bed No.</th>
              <th>Ward</th>
              <th>Patient Name</th>
              <th>Age</th>
              <th>Condition</th>
              <th>Doctor</th>
              <th>Admitted Date</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {patients.slice(0, 5).map((p) => (
              <tr key={p.id} className={p.id === "p102" ? "bold" : ""}>
                <td>{p.bed}</td>
                <td><span className="wpt-ward-tag">{p.ward || "—"}</span></td>
                <td>{p.name}</td>
                <td>{p.age}</td>
                <td>{p.condition}</td>
                <td>{p.doctor}</td>
                <td className="nowrap">{p.admitted}</td>
                <td><StatusPill status={p.status} /></td>
                <td>
                  <button type="button" className="wpt-eye" aria-label={`View ${p.name}`} onClick={() => setSelected(p.id)}>
                    <Eye size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && <PatientModal patientId={selected} onClose={() => setSelected(null)} />}
    </section>
  );
}
