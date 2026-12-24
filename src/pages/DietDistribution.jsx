import { useState } from "react";
import { Search, ChevronDown } from "lucide-react";
import { useNurse } from "../context/NurseContext";
import { DIET_TYPES } from "../data/seed";
import { avatarFor } from "../data/avatars";
import "./PageTable.css";

export default function DietDistribution() {
  const { patients, updatePatient, toast } = useNurse();
  const [q, setQ] = useState("");
  const [diet, setDiet] = useState("All Diets");

  const rows = patients.filter(
    (p) => (!q.trim() || `${p.name} ${p.bed}`.toLowerCase().includes(q.trim().toLowerCase())) && (diet === "All Diets" || p.diet === diet)
  );

  return (
    <div className="pt-page">
      <div className="nd-page-head">
        <div>
          <h1>Diet Distribution</h1>
          <p>Review and update each patient&apos;s diet plan.</p>
        </div>
      </div>

      <div className="pt-full">
        <section className="nd-card">
          <div className="pt-toolbar">
            <label className="pt-search">
              <input placeholder="Search patient / bed no." value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search patients" />
              <Search size={16} />
            </label>
            <label className="pt-select">
              <select value={diet} onChange={(e) => setDiet(e.target.value)} aria-label="Filter by diet">
                {["All Diets", ...DIET_TYPES].map((s) => <option key={s}>{s}</option>)}
              </select>
              <ChevronDown size={14} />
            </label>
          </div>
          <div className="pt-scroll">
            <table className="pt-table" style={{ minWidth: 720 }}>
              <thead><tr><th>Bed No.</th><th>Ward</th><th>Patient</th><th>Condition</th><th>Doctor</th><th>Diet</th></tr></thead>
              <tbody>
                {rows.map((p) => (
                  <tr key={p.id}>
                    <td>{p.bed}</td>
                    <td>{p.ward}</td>
                    <td>
                      <div className="pt-patient">
                        <img src={avatarFor(p.gender, p.avatar)} alt="" />
                        <div><strong>{p.name}</strong></div>
                      </div>
                    </td>
                    <td>{p.condition}</td>
                    <td>{p.doctor}</td>
                    <td>
                      <select
                        className="pt-diet-select"
                        value={p.diet}
                        aria-label={`Diet for ${p.name}`}
                        onChange={(e) => {
                          updatePatient(p.id, { diet: e.target.value });
                          toast(`${p.name}: ${e.target.value}`);
                        }}
                      >
                        {DIET_TYPES.map((d) => <option key={d}>{d}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {rows.length === 0 && <p className="nd-empty">No patients match.</p>}
          </div>
        </section>
      </div>
    </div>
  );
}
