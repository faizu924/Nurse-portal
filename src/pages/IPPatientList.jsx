import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, ChevronDown, Eye, Pill, Pencil, Activity, Download, RotateCcw } from "lucide-react";
import { useNurse } from "../context/NurseContext";
import { avatarFor } from "../data/avatars";
import StatusPill from "../components/StatusPill";
import PatientModal from "../components/PatientModal";
import Modal from "../components/Modal";
import "./PageTable.css";
import "./IPPatientList.css";
import { fullWard } from "../data/wardLabels";

const STATUSES = ["Stable", "Observation", "Critical"];

/* Ward tabs. ICU / General follow the patient's ward, "IP" is every other in-patient ward,
   and "Emergency" lists patients whose status is Critical. */
const TABS = [
  { key: "all", label: "All ward patients", test: () => true },
  { key: "icu", label: "ICU", test: (p) => p.ward === "ICU-A" },
  { key: "general", label: "General", test: (p) => p.ward === "General Ward" },
  { key: "ip", label: "IP", test: (p) => p.ward !== "ICU-A" && p.ward !== "General Ward" },
  { key: "emergency", label: "Emergency", test: (p) => p.status === "Critical" },
];

const uhidOf = (p) => `1234-${Number(p.bed) - 100}`;

function Select({ label, value, onChange, children }) {
  return (
    <div className="ipl-filter">
      <span className="ipl-filter-label">{label}</span>
      <label className="pt-select">
        <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={label}>{children}</select>
        <ChevronDown size={14} />
      </label>
    </div>
  );
}

export default function IPPatientList() {
  const navigate = useNavigate();
  const { patients, medications, updatePatient, toast } = useNurse();
  const [q, setQ] = useState("");
  const [ward, setWard] = useState("All ward");
  const [bed, setBed] = useState("All bed");
  const [status, setStatus] = useState("All status");
  const [doctor, setDoctor] = useState("All Doctors");
  const [tab, setTab] = useState("all");
  const [selected, setSelected] = useState(null);
  const [medFor, setMedFor] = useState(null);
  const [statusFor, setStatusFor] = useState(null);

  const doctors = useMemo(() => [...new Set(patients.map((p) => p.doctor))], [patients]);
  const wards = useMemo(() => [...new Set(patients.map((p) => p.ward))], [patients]);
  const beds = useMemo(
    () => patients.filter((p) => ward === "All ward" || p.ward === ward).map((p) => p.bed).sort((a, b) => a - b),
    [patients, ward]
  );
  const activeTab = TABS.find((t) => t.key === tab);

  const rows = patients.filter((p) => {
    const hay = `${p.name} ${uhidOf(p)} ${p.condition} ${p.bed} ${p.ward} ${p.room} ${p.doctor}`.toLowerCase();
    return (
      activeTab.test(p) &&
      (!q.trim() || hay.includes(q.trim().toLowerCase())) &&
      (ward === "All ward" || p.ward === ward) &&
      (bed === "All bed" || String(p.bed) === bed) &&
      (status === "All status" || p.status === status) &&
      (doctor === "All Doctors" || p.doctor === doctor)
    );
  });

  const filtersOn = q || ward !== "All ward" || bed !== "All bed" || status !== "All status" || doctor !== "All Doctors" || tab !== "all";
  const reset = () => { setQ(""); setWard("All ward"); setBed("All bed"); setStatus("All status"); setDoctor("All Doctors"); setTab("all"); };

  const exportCsv = () => {
    const head = ["Bed", "Ward", "Room / Unit", "Patient", "Age", "UHID", "Condition", "Doctor", "Admitted Date", "Diet", "Status"];
    const lines = rows.map((p) => [p.bed, fullWard(p.ward), p.room, p.name, p.age, uhidOf(p), p.condition, p.doctor, p.admitted, p.diet, p.status]);
    const csv = [head, ...lines].map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url; a.download = "ip-patient-list.csv"; a.click();
    URL.revokeObjectURL(url);
    toast(`Exported ${rows.length} patients`);
  };

  const medPatient = patients.find((p) => p.id === medFor);
  const statusPatient = patients.find((p) => p.id === statusFor);
  const pendingMeds = medPatient ? medications.filter((m) => m.patientId === medPatient.id && m.status !== "Given") : [];

  return (
    <div className="pt-page">
      <div className="nd-page-head">
        <div>
          <h1>IP Patient List</h1>
          <p>{patients.length} in-patients across assigned wards</p>
        </div>
      </div>

      <section className="nd-card">
        <div className="ipl-bar">
          <Select label="Ward" value={ward} onChange={(v) => { setWard(v); setBed("All bed"); }}>
            <option>All ward</option>
            {wards.map((w) => <option key={w} value={w}>{fullWard(w)}</option>)}
          </Select>
          <Select label="Bed no" value={bed} onChange={setBed}>
            <option>All bed</option>
            {beds.map((b) => <option key={b} value={String(b)}>{b}</option>)}
          </Select>
          <Select label="Patients status" value={status} onChange={setStatus}>
            <option>All status</option>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </Select>
          <Select label="Doctor" value={doctor} onChange={setDoctor}>
            <option>All Doctors</option>
            {doctors.map((d) => <option key={d}>{d}</option>)}
          </Select>
          <div className="ipl-filter ipl-search-wrap">
            <span className="ipl-filter-label">Search</span>
            <label className="pt-search">
              <input placeholder="Search Name / UHID / ward / condition / bed no." value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search patients" />
              <Search size={16} />
            </label>
          </div>
          <div className="ipl-bar-actions">
            <button type="button" className="nd-btn ghost" onClick={reset} disabled={!filtersOn}><RotateCcw size={14} /> Reset</button>
            <button type="button" className="nd-btn primary" onClick={exportCsv} disabled={rows.length === 0}><Download size={14} /> Export</button>
          </div>
        </div>

        <div className="ipl-tabs" role="tablist" aria-label="Patient groups">
          {TABS.map((t) => (
            <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} className={tab === t.key ? "on" : ""} onClick={() => setTab(t.key)}>
              {t.label}<span>{patients.filter(t.test).length}</span>
            </button>
          ))}
        </div>

        <div className="pt-scroll">
          <table className="pt-table pt-table-wide">
            <thead>
              <tr><th>Bed No.</th><th>Ward</th><th>Room / Unit</th><th>Patient</th><th>Age</th><th>UHID</th><th>Condition</th><th>Doctor</th><th>Admitted Date</th><th>Diet</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id}>
                  <td>{p.bed}</td>
                  <td><span className="pt-ward-tag">{fullWard(p.ward)}</span></td>
                  <td className="pt-nowrap">{p.room || "—"}</td>
                  <td>
                    <div className="pt-patient">
                      <img src={avatarFor(p.gender, p.avatar)} alt="" />
                      <div><strong>{p.name}</strong><small>{p.mrn} | {p.age} Y/{p.gender}</small></div>
                    </div>
                  </td>
                  <td>{p.age}</td>
                  <td className="pt-nowrap">{uhidOf(p)}</td>
                  <td>{p.condition}</td>
                  <td>{p.doctor}</td>
                  <td className="pt-nowrap">{p.admitted || "—"}</td>
                  <td>{p.diet}</td>
                  <td><StatusPill status={p.status} /></td>
                  <td>
                    <div className="ipl-actions">
                      <button type="button" className="pt-eye" aria-label={`View ${p.name}`} title="View details" onClick={() => setSelected(p.id)}><Eye size={15} /></button>
                      <button type="button" className="pt-eye" aria-label={`Medications for ${p.name}`} title="Pending medications" onClick={() => setMedFor(p.id)}><Pill size={15} /></button>
                      <button type="button" className="pt-eye" aria-label={`Edit ${p.name}`} title="Edit patient" onClick={() => navigate(`/ip-patient-list/${p.id}/assessment`)}><Pencil size={15} /></button>
                      <button type="button" className="pt-eye" aria-label={`Update status for ${p.name}`} title="Update status" onClick={() => setStatusFor(p.id)}><Activity size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && <p className="nd-empty">No patients match your filters.</p>}
        </div>
        <p className="ipl-count">Showing {rows.length} of {patients.length} patients</p>
      </section>

      {selected && <PatientModal patientId={selected} onClose={() => setSelected(null)} />}

      {medPatient && (
        <Modal
          title="Pending Medication"
          subtitle={`${medPatient.name} · Bed ${medPatient.bed} · ${fullWard(medPatient.ward)}`}
          onClose={() => setMedFor(null)}
          width={460}
          footer={<button type="button" className="nd-btn ghost" onClick={() => setMedFor(null)}>Close</button>}
        >
          {pendingMeds.length === 0 ? <p className="nd-empty">No pending medication for this patient.</p> : (
            <ul className="ipl-meds">
              {pendingMeds.map((m) => (
                <li key={m.id}>
                  <div><strong>{m.medication}</strong><small>{m.dose} · {m.type}</small></div>
                  <div className="ipl-med-time"><span>{m.time}</span><StatusPill status={m.status} variant="med" /></div>
                </li>
              ))}
            </ul>
          )}
        </Modal>
      )}

      {statusPatient && (
        <Modal
          title="Update Status"
          subtitle={`${statusPatient.name} · Bed ${statusPatient.bed}`}
          onClose={() => setStatusFor(null)}
          width={420}
          footer={<button type="button" className="nd-btn ghost" onClick={() => setStatusFor(null)}>Cancel</button>}
        >
          <div className="bm-status-options ipl-status-options">
            {STATUSES.map((s) => (
              <button
                key={s}
                type="button"
                className={statusPatient.status === s ? "cur" : ""}
                onClick={() => {
                  if (s !== statusPatient.status) { updatePatient(statusPatient.id, { status: s }); toast(`${statusPatient.name} marked ${s}`); }
                  setStatusFor(null);
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </Modal>
      )}
    </div>
  );
}
