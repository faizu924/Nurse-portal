import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { CloudCheck, CalendarClock, TriangleAlert, CircleCheck, Download, Printer, ArrowUpRight } from "lucide-react";
import { useNurse } from "../context/NurseContext";
import { NURSE } from "../data/seed";
import { avatarFor } from "../data/avatars";
import { timeToMinutes } from "../data/patientDetails";
import Modal from "./Modal";
import StatusPill from "./StatusPill";
import "./MedicationReportModal.css";

const STATUS_COLORS = { "Due Soon": "#f3dcae", Overdue: "#f1c6cb", Pending: "#c3d7ee" };
/* one soft blue-grey for every bar - keeps the report calm */
const TYPE_COLORS = {};
const BAR_FALLBACK = "#cddbee";

const countBy = (list, key) => {
  const out = {};
  list.forEach((m) => {
    const k = m[key] || "Other";
    out[k] = (out[k] || 0) + 1;
  });
  return Object.entries(out).sort((a, b) => b[1] - a[1]);
};

export default function MedicationReportModal({ onClose }) {
  const { medications, patients, pendingCount, dueSoon, overdue, completedToday, toast } = useNurse();
  const navigate = useNavigate();

  const open = useMemo(() => medications.filter((m) => m.status !== "Given"), [medications]);
  const patientById = useMemo(() => Object.fromEntries(patients.map((p) => [p.id, p])), [patients]);
  const pendingOnly = Math.max(0, pendingCount - dueSoon - overdue);
  const status = [["Due Soon", dueSoon], ["Overdue", overdue], ["Pending", pendingOnly]];
  const types = countBy(open, "type");
  const doctors = countBy(open, "doctor");
  const attention = useMemo(
    () => open.filter((m) => m.status === "Overdue" || m.status === "Due Soon").sort((a, b) => (a.status === b.status ? timeToMinutes(a.time) - timeToMinutes(b.time) : a.status === "Overdue" ? -1 : 1)).slice(0, 5),
    [open]
  );

  const completion = completedToday + pendingCount ? Math.round((completedToday / (completedToday + pendingCount)) * 100) : 0;
  const circ = 2 * Math.PI * 30;

  const kpis = [
    { label: "Total Pending", value: pendingCount, Icon: CloudCheck, tone: "blue" },
    { label: "Due Soon", value: dueSoon, Icon: CalendarClock, tone: "amber" },
    { label: "Overdue", value: overdue, Icon: TriangleAlert, tone: "rose" },
    { label: "Given Today", value: completedToday, Icon: CircleCheck, tone: "mint" },
  ];

  const download = () => {
    const lines = [["Section", "Name", "Count"]];
    status.forEach(([k, v]) => lines.push(["Status", k, v]));
    types.forEach(([k, v]) => lines.push(["Type", k, v]));
    doctors.forEach(([k, v]) => lines.push(["Prescribed By", k, v]));
    lines.push(["Given Today", "Medications given", completedToday]);
    const csv = lines.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "medication-summary-report.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast("Exported medication-summary-report.csv");
  };

  const maxType = Math.max(1, ...types.map(([, v]) => v));
  const maxDoc = Math.max(1, ...doctors.map(([, v]) => v));
  const statusTotal = Math.max(1, status.reduce((n, [, v]) => n + v, 0));

  return (
    <Modal
      title="Medication Summary Report"
      subtitle={`${NURSE.date} · ${NURSE.shift} · ${NURSE.ward}`}
      width={860}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="nd-btn ghost" onClick={onClose}>Close</button>
          <button type="button" className="nd-btn ghost" onClick={() => window.print()}><Printer size={14} /> Print</button>
          <button type="button" className="nd-btn primary" onClick={download}><Download size={14} /> Download CSV</button>
        </>
      }
    >
      <div className="mrp">
        {/* hero */}
        <section className="mrp-hero">
          <div>
            <small>Prepared by</small>
            <strong>{NURSE.name}</strong>
            <p>{pendingCount} medications waiting to be given and {completedToday} already given this shift.</p>
          </div>
          <div className="mrp-ring" aria-label={`${completion}% completed`}>
            <svg viewBox="0 0 76 76" width="86" height="86">
              <circle cx="38" cy="38" r="30" fill="none" stroke="#eef2f7" strokeWidth="9" />
              <circle cx="38" cy="38" r="30" fill="none" stroke="#a9dcc7" strokeWidth="9" strokeLinecap="round" strokeDasharray={`${(completion / 100) * circ} ${circ}`} transform="rotate(-90 38 38)" />
            </svg>
            <div><strong>{completion}%</strong><span>Completed</span></div>
          </div>
        </section>

        {/* KPI tiles */}
        <div className="mrp-kpis">
          {kpis.map(({ label, value, Icon, tone }) => (
            <div key={label} className={`mrp-kpi ${tone}`}>
              <span className="mrp-kpi-icon"><Icon size={20} strokeWidth={1.7} /></span>
              <div><small>{label}</small><strong>{value}</strong></div>
            </div>
          ))}
        </div>

        <div className="mrp-grid">
          {/* status distribution */}
          <section className="mrp-card">
            <h4>Status distribution</h4>
            <div className="mrp-stack" role="img" aria-label="Status distribution">
              {status.map(([k, v]) => <i key={k} style={{ width: `${(v / statusTotal) * 100}%`, background: STATUS_COLORS[k] }} title={`${k}: ${v}`} />)}
            </div>
            <ul className="mrp-rows">
              {status.map(([k, v]) => (
                <li key={k}>
                  <span><i style={{ background: STATUS_COLORS[k] }} />{k}</span>
                  <b>{v}</b>
                  <em>{Math.round((v / statusTotal) * 100)}%</em>
                </li>
              ))}
            </ul>
          </section>

          {/* by type */}
          <section className="mrp-card">
            <h4>Medication types</h4>
            <ul className="mrp-bars">
              {types.map(([k, v]) => (
                <li key={k}>
                  <span>{k}</span>
                  <div><i style={{ width: `${(v / maxType) * 100}%`, background: TYPE_COLORS[k] || BAR_FALLBACK }} /></div>
                  <b>{v}</b>
                </li>
              ))}
            </ul>
          </section>

          {/* by prescriber */}
          <section className="mrp-card">
            <h4>Prescribed by</h4>
            <ul className="mrp-bars">
              {doctors.map(([k, v]) => (
                <li key={k}>
                  <span>{k}</span>
                  <div><i style={{ width: `${(v / maxDoc) * 100}%`, background: "#cddbee" }} /></div>
                  <b>{v}</b>
                </li>
              ))}
            </ul>
          </section>

          {/* needs attention */}
          <section className="mrp-card mrp-attn">
            <h4>Needs attention</h4>
            {attention.length === 0 ? (
              <p className="nd-empty">Nothing is overdue or due soon.</p>
            ) : (
              <ul>
                {attention.map((m) => {
                  const p = patientById[m.patientId];
                  return (
                    <li key={m.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          navigate(`/patient/${m.patientId}`);
                        }}
                      >
                        <img src={avatarFor(p?.gender, p?.avatar)} alt="" />
                        <span><strong>{p?.name}</strong><small>{m.medication} {m.dose} · {m.time}</small></span>
                        <StatusPill status={m.status} variant="med" />
                        <ArrowUpRight size={14} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </Modal>
  );
}
