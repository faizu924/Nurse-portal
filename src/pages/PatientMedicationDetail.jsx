import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Legend } from "recharts";
import {
  ChevronLeft, ChevronRight, ChevronDown, MoreHorizontal, CloudCheck, CalendarClock, CircleX, CircleCheck, Clock3, CalendarDays,
  SlidersHorizontal, SquarePen, Bell, Stethoscope, FileText, Printer, Download, SquareCheckBig, X,
} from "lucide-react";
import { useNurse } from "../context/NurseContext";
import { avatarFor } from "../data/avatars";
import { DIET_TYPES } from "../data/seed";
import {
  SLOTS, TODAY, fmtDate, isoDate, dayList, dayLabel, detailsFor, regimenFor, doseKey, doseStatus, summarize, vitalsFor,
} from "../data/patientDetails";
import Modal from "../components/Modal";
import StatusPill from "../components/StatusPill";
import "./PendingMedication.css";
import "./PatientMedicationDetail.css";

const TABS = ["Medication Adherence", "Patient Profile", "Vitals Trend", "Notes", "History"];
const RANGES = [
  { days: 3, label: "Last 3 days" },
  { days: 2, label: "Last 2 days" },
  { days: 1, label: "Today only" },
];
const STORE_KEY = "bloomlife-nurse-patient-detail-v2";
const STATUS_LABEL = { taken: "Taken", missed: "Missed", scheduled: "Not Scheduled", none: "-" };
const STATUSES = ["Stable", "Observation", "Critical"];

function useOutside(ref, cb) {
  useEffect(() => {
    const h = (e) => ref.current && !ref.current.contains(e.target) && cb();
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [ref, cb]);
}

function Menu({ children, onClose, align = "right" }) {
  const ref = useRef(null);
  useOutside(ref, onClose);
  return <div className={`pmx-menu ${align}`} ref={ref}>{children}</div>;
}

const readStore = (id) => {
  try {
    const all = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
    return { overrides: {}, notes: [], log: [], ...(all[id] || {}) };
  } catch {
    return { overrides: {}, notes: [], log: [] };
  }
};
const writeStore = (id, data) => {
  try {
    const all = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
    all[id] = data;
    localStorage.setItem(STORE_KEY, JSON.stringify(all));
  } catch {
    /* storage unavailable - demo continues in memory */
  }
};

const stamp = () => {
  const d = new Date();
  const h = d.getHours();
  return `${fmtDate(TODAY)}, ${String(h % 12 || 12).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};

export default function PatientMedicationDetail() {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const { patients } = useNurse();
  const patient = patients.find((p) => p.id === patientId);

  if (!patient) {
    return (
      <div className="pmd">
        <button type="button" className="pmd-back" onClick={() => navigate("/dashboard?view=medication")}>
          <ChevronLeft size={15} /> Back to Pending Medication
        </button>
        <p className="nd-empty">This patient could not be found.</p>
      </div>
    );
  }
  return <Detail key={patient.id} patient={patient} />;
}

function Detail({ patient }) {
  const navigate = useNavigate();
  const { medications, giveMedications, updatePatient, toast } = useNurse();

  const [store, setStore] = useState(() => readStore(patient.id));
  const save = (next) => {
    setStore(next);
    writeStore(patient.id, next);
  };

  const [tab, setTab] = useState("Medication Adherence");
  const [rangeDays, setRangeDays] = useState(3);
  const [rangeOpen, setRangeOpen] = useState(false);
  const [filter, setFilter] = useState("all");
  const [filterOpen, setFilterOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [modal, setModal] = useState(null); // "note" | "rx" | { edit: item } | "notify"
  const [metric, setMetric] = useState("hr");

  const info = useMemo(() => detailsFor(patient), [patient]);
  const regimen = useMemo(() => regimenFor(patient, medications), [patient, medications]);
  const days = useMemo(() => dayList(rangeDays), [rangeDays]);
  const allDays = useMemo(() => dayList(3), []);
  const stats = useMemo(() => summarize(patient, regimen, days, store.overrides), [patient, regimen, days, store.overrides]);
  const full = useMemo(() => summarize(patient, regimen, allDays, store.overrides), [patient, regimen, allDays, store.overrides]);
  const vitals = useMemo(() => vitalsFor(patient), [patient]);

  const due = stats.taken + stats.missed;
  const pct = due ? Math.round((stats.taken / due) * 100) : 0;
  const missedList = stats.events.filter((e) => e.status === "missed");
  const rangeLabel = `${fmtDate(days[0])}${days.length > 1 ? ` - ${fmtDate(days[days.length - 1])}` : ""}`;

  const log = (text) => save({ ...store, log: [{ id: Date.now(), at: stamp(), text }, ...store.log] });

  /* ---- dose helpers ---- */
  const setDose = (item, date, slotKey, status) => {
    const next = { ...store.overrides, [doseKey(item.drug, date, slotKey)]: status };
    if (status === "taken" && item.record && item.recordSlot === slotKey && isoDate(date) === isoDate(TODAY) && item.record.status !== "Given") {
      giveMedications([item.record.id]);
    }
    return next;
  };

  const markTaken = (item, date, slot) => {
    const overrides = setDose(item, date, slot.key, "taken");
    save({ ...store, overrides, log: [{ id: Date.now(), at: stamp(), text: `${item.drug} ${item.dose} (${slot.label}) marked as taken` }, ...store.log] });
    toast(`${item.drug} (${slot.label}) marked as taken`);
  };

  const markAllDue = () => {
    const ids = medications.filter((m) => m.patientId === patient.id && m.status !== "Given").map((m) => m.id);
    if (!ids.length) {
      toast("No pending medication for this patient", "error");
      return;
    }
    giveMedications(ids);
    log(`${ids.length} pending medication${ids.length > 1 ? "s" : ""} marked as given`);
    toast(`${ids.length} medication${ids.length > 1 ? "s" : ""} marked as given`);
  };

  const exportCsv = () => {
    const lines = [["Medication", "Dose", "Date", "Slot", "Status"]];
    allDays.forEach((d) =>
      regimen.forEach((item) =>
        SLOTS.forEach((s) => {
          const st = doseStatus(patient, item, d, s.key, store.overrides);
          if (st !== "none") lines.push([item.drug, item.dose, fmtDate(d), s.label, STATUS_LABEL[st]]);
        })
      )
    );
    const csv = lines.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${patient.name.replace(/\s+/g, "-").toLowerCase()}-adherence.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast("Adherence report exported");
  };

  /* ---- rows after filter ---- */
  const rows = regimen.filter((item) => {
    if (filter === "all") return true;
    const sts = days.flatMap((d) => SLOTS.map((s) => doseStatus(patient, item, d, s.key, store.overrides)));
    if (filter === "missed") return sts.includes("missed");
    return sts.includes("scheduled");
  });

  const statCards = [
    { label: "Total Medications", value: regimen.length, sub: "Active", Icon: CloudCheck, tone: "blue" },
    { label: "Doses Scheduled", value: due, sub: `This ${rangeDays === 1 ? "Day" : `${rangeDays} Days`}`, Icon: CalendarClock, tone: "amber" },
    { label: "Doses Missed", value: stats.missed, sub: `This ${rangeDays === 1 ? "Day" : `${rangeDays} Days`}`, Icon: CircleX, tone: "red" },
    { label: "Doses Taken", value: stats.taken, sub: `This ${rangeDays === 1 ? "Day" : `${rangeDays} Days`}`, Icon: CircleCheck, tone: "green" },
  ];

  const cellIcon = (st) => {
    if (st === "taken") return <CircleCheck size={17} className="c-taken" />;
    if (st === "missed") return <CircleX size={17} className="c-missed" />;
    if (st === "scheduled") return <Clock3 size={17} className="c-sched" />;
    return <span className="c-none">–</span>;
  };

  /* ---- history feed ---- */
  const history = useMemo(() => {
    const doseEvents = summarize(patient, regimen, allDays, store.overrides).events
      .filter((e) => e.status !== "scheduled")
      .map((e) => ({
        id: `${e.item.drug}${isoDate(e.date)}${e.slot.key}`,
        sort: e.date.getTime() + SLOTS.findIndex((s) => s.key === e.slot.key),
        status: e.status,
        text: `${e.item.drug} ${e.item.dose} - ${e.slot.label} dose ${e.status === "taken" ? "taken" : "missed"}`,
        at: `${fmtDate(e.date)}, ${e.slot.time}`,
      }));
    const logged = store.log.map((l) => ({ id: l.id, sort: TODAY.getTime() + 9 + l.id / 1e15, status: "info", text: l.text, at: l.at }));
    return [...logged, ...doseEvents].sort((a, b) => b.sort - a.sort);
  }, [patient, regimen, allDays, store.overrides, store.log]);

  const baseNotes = [
    { id: "n-a", at: `${patient.admitted}, 09:00 AM`, by: patient.doctor, text: `Admitted with ${info.diagnosis.toLowerCase()}. Allergies: ${info.allergies}.` },
    { id: "n-b", at: `${fmtDate(TODAY)}, 06:45 AM`, by: "Nurse Sarah", text: `Vitals checked at morning round. Patient is ${patient.status.toLowerCase()}.` },
  ];

  const metrics = {
    hr: { label: "Heart Rate", unit: "bpm", lines: [["hr", "Heart Rate", "#e8283a"]] },
    spo2: { label: "SpO₂", unit: "%", lines: [["spo2", "SpO₂", "#2d6bdb"]] },
    bp: { label: "Blood Pressure", unit: "mmHg", lines: [["sys", "Systolic", "#7a4fd0"], ["dia", "Diastolic", "#1fa35c"]] },
    temp: { label: "Temperature", unit: "°C", lines: [["temp", "Temperature", "#f2a21c"]] },
  };
  const last = vitals[vitals.length - 1];

  return (
    <div className="pmd">
      <div className="pmd-top">
        <button type="button" className="pmd-back" onClick={() => navigate("/dashboard?view=medication")}>
          <ChevronLeft size={15} /> Back to Pending Medication
        </button>
        <div className="pmx-pos">
          <button type="button" className="pmx-more" aria-label="More actions" onClick={() => setMoreOpen((v) => !v)}>
            <MoreHorizontal size={16} />
          </button>
          {moreOpen && (
            <Menu onClose={() => setMoreOpen(false)}>
              <button type="button" onClick={() => { markAllDue(); setMoreOpen(false); }}><SquareCheckBig size={14} /> Mark pending as given</button>
              <button type="button" onClick={() => { exportCsv(); setMoreOpen(false); }}><Download size={14} /> Export adherence</button>
              <button type="button" onClick={() => { setMoreOpen(false); window.print(); }}><Printer size={14} /> Print summary</button>
            </Menu>
          )}
        </div>
      </div>

      {/* patient header */}
      <section className="pmd-card pmd-header">
        <div className="pmd-who">
          <img src={avatarFor(patient.gender, patient.avatar)} alt={patient.name} />
          <div>
            <h2>{patient.name}</h2>
            <p>{patient.mrn} <span>|</span> {patient.age} Y/{patient.gender}</p>
            <p>{info.genderLabel} <span>|</span> {info.blood}</p>
            <em className="pmd-bed">ICU-A {patient.bed}</em>
          </div>
        </div>
        <dl className="pmd-facts">
          <div><dt>Admission Date</dt><dd>{patient.admitted}</dd></div>
          <div><dt>Consultant</dt><dd>{patient.doctor}</dd></div>
          <div><dt>Phone Number</dt><dd>{info.phone}</dd></div>
        </dl>
        <dl className="pmd-facts">
          <div><dt>Diagnosis</dt><dd>{info.diagnosis}</dd></div>
          <div><dt>Allergies</dt><dd>{info.allergies}</dd></div>
          <div><dt>Insurance</dt><dd>{info.insurance}</dd></div>
        </dl>
        <div className={`pmd-alert ${full.missed ? "" : "ok"}`}>
          <strong>{full.missed ? `${full.missed} Missed Dose${full.missed > 1 ? "s" : ""}` : "All Doses On Track"}</strong>
          <span>{full.missed ? "Needs attention" : "No missed doses"}</span>
        </div>
      </section>

      {/* stats */}
      <div className="pmx-stats pmd-stats">
        {statCards.map(({ label, value, sub, Icon, tone }) => (
          <div key={label} className="pmx-stat">
            <span className={`pmx-stat-icon ${tone}`}><Icon size={30} strokeWidth={1.6} /></span>
            <div>
              <small>{label}</small>
              <strong>{value}</strong>
              <em>{sub}</em>
            </div>
          </div>
        ))}
      </div>

      {/* tabs */}
      <section className="pmd-card pmd-main">
        <div className="pmd-tabbar">
          <div className="pmd-tabs" role="tablist">
            {TABS.map((t) => (
              <button key={t} type="button" role="tab" aria-selected={tab === t} className={tab === t ? "on" : ""} onClick={() => setTab(t)}>{t}</button>
            ))}
          </div>
          {tab === "Medication Adherence" && (
            <div className="pmd-tools">
              <div className="pmx-pos">
                <button type="button" className="pmd-range" onClick={() => setRangeOpen((v) => !v)}>
                  <CalendarDays size={15} /> {rangeLabel} <ChevronDown size={14} />
                </button>
                {rangeOpen && (
                  <Menu onClose={() => setRangeOpen(false)}>
                    {RANGES.map((r) => (
                      <button key={r.days} type="button" className={rangeDays === r.days ? "cur" : ""} onClick={() => { setRangeDays(r.days); setRangeOpen(false); }}>
                        <CalendarDays size={14} /> {r.label}
                      </button>
                    ))}
                  </Menu>
                )}
              </div>
              <div className="pmx-pos">
                <button type="button" className={`pmx-filter ${filter !== "all" ? "on" : ""}`} onClick={() => setFilterOpen((v) => !v)}>
                  <SlidersHorizontal size={14} /> Filter
                </button>
                {filterOpen && (
                  <Menu onClose={() => setFilterOpen(false)}>
                    <div className="pmx-sort">
                      <span>Show medicines</span>
                      {[["all", "All medications"], ["missed", "With missed doses"], ["scheduled", "With upcoming doses"]].map(([v, l]) => (
                        <label key={v}><input type="radio" name="pmd-filter" checked={filter === v} onChange={() => { setFilter(v); setFilterOpen(false); }} /> {l}</label>
                      ))}
                    </div>
                    <button type="button" onClick={() => { setFilter("all"); setFilterOpen(false); }}><X size={14} /> Clear filter</button>
                  </Menu>
                )}
              </div>
            </div>
          )}
        </div>

        {tab === "Medication Adherence" && (
          <>
            <div className="pmd-adh-head">
              <h4>Medication Adherence ( {rangeDays === 1 ? "Today" : `Last ${rangeDays} Days`} )</h4>
              <div className="pmd-legend">
                <span><i className="g" /> Taken</span>
                <span><i className="r" /> Missed</span>
                <span><i className="n" /> Not Scheduled</span>
              </div>
            </div>
            <div className="pmd-scroll">
              <table className="pmd-table">
                <thead>
                  <tr>
                    <th rowSpan={2} className="med">Medication</th>
                    <th rowSpan={2} className="dose-h">Dose</th>
                    {days.map((d) => (
                      <th key={d.getTime()} colSpan={4} className="day daysep">
                        <strong>{fmtDate(d)}</strong>
                        <small>{dayLabel(d)}</small>
                      </th>
                    ))}
                    <th rowSpan={2} className="act">Action</th>
                  </tr>
                  <tr>
                    {days.flatMap((d) => SLOTS.map((s, i) => <th key={`${d.getTime()}${s.key}`} className={`slot ${i === 0 ? "daysep" : ""}`}>{s.label}</th>))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((item) => (
                    <tr key={item.key}>
                      <td className="med">{item.drug}</td>
                      <td className="dose">{item.dose}</td>
                      {days.flatMap((d) =>
                        SLOTS.map((s, i) => {
                          const st = doseStatus(patient, item, d, s.key, store.overrides);
                          const clickable = st !== "none";
                          return (
                            <td key={`${d.getTime()}${s.key}`} className={`cell ${i === 0 ? "daysep" : ""}`}>
                              {clickable ? (
                                <button
                                  type="button"
                                  className={`pmd-cell ${st}`}
                                  title={st === "scheduled" ? `Mark ${item.drug} (${s.label}) as taken` : st === "missed" ? "Missed - locked" : "Taken - click to edit"}
                                  aria-label={`${item.drug} ${s.label} ${fmtDate(d)}: ${STATUS_LABEL[st]}`}
                                  onClick={() => {
                                    if (st === "scheduled") markTaken(item, d, s);
                                    else {
                                      if (st === "missed") toast("Missed doses are locked and cannot be marked as taken", "error");
                                      setModal({ edit: item });
                                    }
                                  }}
                                >
                                  {cellIcon(st)}
                                </button>
                              ) : (
                                cellIcon(st)
                              )}
                            </td>
                          );
                        })
                      )}
                      <td className="act">
                        <button type="button" className="pmd-edit" aria-label={`Edit ${item.drug} doses`} title="Edit doses" onClick={() => setModal({ edit: item })}>
                          <SquarePen size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {rows.length === 0 && <p className="nd-empty">No medications match this filter.</p>}
            </div>
          </>
        )}

        {tab === "Patient Profile" && <ProfileTab patient={patient} info={info} updatePatient={updatePatient} toast={toast} log={log} />}

        {tab === "Vitals Trend" && (
          <div className="pmd-vitals">
            <div className="pmd-metrics">
              {Object.entries(metrics).map(([k, m]) => (
                <button key={k} type="button" className={metric === k ? "on" : ""} onClick={() => setMetric(k)}>
                  <small>{m.label}</small>
                  <strong>{k === "bp" ? `${last.sys}/${last.dia}` : last[k]} <em>{m.unit}</em></strong>
                </button>
              ))}
            </div>
            <div className="pmd-chart">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={vitals} margin={{ top: 8, right: 16, bottom: 0, left: -10 }}>
                  <CartesianGrid stroke="#eef1f4" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#8996a6" }} interval={1} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "#8996a6" }} domain={["auto", "auto"]} tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
                  {metrics[metric].lines.map(([key, name, color]) => (
                    <Line key={key} type="monotone" dataKey={key} name={name} stroke={color} strokeWidth={2.2} dot={{ r: 3 }} activeDot={{ r: 5 }} />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {tab === "Notes" && (
          <div className="pmd-notes">
            <div className="pmd-notes-head">
              <h4>Nursing Notes</h4>
              <button type="button" className="nd-btn outline small" onClick={() => setModal("note")}><SquarePen size={12} /> Add Note</button>
            </div>
            <ul>
              {[...store.notes, ...baseNotes].map((n) => (
                <li key={n.id}>
                  <div><strong>{n.by}</strong><span>{n.at}</span></div>
                  <p>{n.text}</p>
                </li>
              ))}
            </ul>
          </div>
        )}

        {tab === "History" && (
          <div className="pmd-history">
            <h4>Medication History <small>{history.length} entries</small></h4>
            <ul>
              {history.map((h) => (
                <li key={h.id}>
                  <span className={`pmd-hdot ${h.status}`} />
                  <div><strong>{h.text}</strong><small>{h.at}</small></div>
                  {h.status !== "info" && <em className={`pmd-badge ${h.status}`}>{h.status === "taken" ? "Taken" : "Missed"}</em>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* bottom cards */}
      <div className="pmd-bottom">
        <section className="pmd-card pmd-over">
          <h3>Adherence Overview</h3>
          <div className="pmd-over-body">
            <div className="pmd-donut">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={due ? [{ name: "Taken", value: stats.taken }, { name: "Missed", value: stats.missed }] : [{ name: "None", value: 1 }]}
                    dataKey="value" innerRadius="64%" outerRadius="100%" startAngle={90} endAngle={-270} stroke="none" paddingAngle={due && stats.missed && stats.taken ? 5 : 0} cornerRadius={due ? 7 : 0}
                  >
                    {(due ? ["#27b56a", "#f0525f"] : ["#e3e8ee"]).map((c) => <Cell key={c} fill={c} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="pmd-donut-c"><strong>{pct}%</strong><span>Overall<br />Adherence</span></div>
            </div>
            <ul className="pmd-over-list">
              <li><CircleCheck size={15} className="c-taken" /> Taken <b>{stats.taken} ({pct}%)</b></li>
              <li><CircleX size={15} className="c-missed" /> Missed <b>{stats.missed} ({due ? 100 - pct : 0}%)</b></li>
              <li><Clock3 size={15} className="c-sched" /> Not Scheduled <b>{stats.scheduled}</b></li>
            </ul>
          </div>
          <p className="pmd-foot-note">Based on {rangeDays === 1 ? "today" : `last ${rangeDays} days`}</p>
        </section>

        <section className="pmd-card pmd-missed">
          <h3>Recent Missed Doses</h3>
          {missedList.length === 0 ? (
            <p className="nd-empty">No missed doses in this period.</p>
          ) : (
            <ul>
              {[...missedList].reverse().map((e) => (
                <li key={`${e.item.drug}${isoDate(e.date)}${e.slot.key}`}>
                  <span className="pmd-mi"><CalendarClock size={17} /></span>
                  <div>
                    <strong>{e.item.drug} {e.item.dose} - {e.slot.label}</strong>
                    <small>{fmtDate(e.date)}, {e.slot.time}</small>
                  </div>
                  <em className="pmd-badge missed">Missed</em>
                </li>
              ))}
            </ul>
          )}
          <button type="button" className="pmd-wide" onClick={() => { setTab("History"); window.scrollTo({ top: 0, behavior: "smooth" }); }}>View Full Medication History</button>
        </section>

        <section className="pmd-card pmd-quick">
          <h3>Quick Actions</h3>
          <ul>
            <li><button type="button" onClick={() => { log("Reminder sent to patient"); toast(`Reminder sent to ${patient.name}`); }}><Bell size={16} /> Send Reminder to Patient <ChevronRight size={15} /></button></li>
            <li><button type="button" onClick={() => setModal("notify")}><Stethoscope size={16} /> Notify Doctor <ChevronRight size={15} /></button></li>
            <li><button type="button" onClick={() => setModal("note")}><SquarePen size={16} /> Add Note <ChevronRight size={15} /></button></li>
            <li><button type="button" onClick={() => setModal("rx")}><FileText size={16} /> View Prescription <ChevronRight size={15} /></button></li>
          </ul>
        </section>
      </div>

      {modal === "note" && (
        <NoteModal
          onClose={() => setModal(null)}
          onSave={(text) => {
            save({ ...store, notes: [{ id: `n${Date.now()}`, at: stamp(), by: "Nurse Sarah", text }, ...store.notes], log: [{ id: Date.now(), at: stamp(), text: "Nursing note added" }, ...store.log] });
            toast("Note added");
            setTab("Notes");
          }}
        />
      )}

      {modal === "notify" && (
        <Modal
          title="Notify Doctor"
          subtitle={`${patient.doctor} · ${patient.name} (Bed ${patient.bed})`}
          width={440}
          onClose={() => setModal(null)}
          footer={
            <>
              <button type="button" className="nd-btn ghost" onClick={() => setModal(null)}>Cancel</button>
              <button
                type="button"
                className="nd-btn primary"
                onClick={() => {
                  log(`${patient.doctor} notified${full.missed ? ` about ${full.missed} missed dose${full.missed > 1 ? "s" : ""}` : ""}`);
                  toast(`${patient.doctor} notified`);
                  setModal(null);
                }}
              >
                Send notification
              </button>
            </>
          }
        >
          <p className="nd-confirm-text">
            {full.missed ? `${full.missed} missed dose${full.missed > 1 ? "s were" : " was"} recorded in the last 3 days. ` : "All doses are on track. "}
            The doctor will receive a notification for this patient.
          </p>
        </Modal>
      )}

      {modal === "rx" && (
        <Modal
          title="Prescription"
          subtitle={`${patient.name} · ${patient.mrn}`}
          width={600}
          onClose={() => setModal(null)}
          footer={<button type="button" className="nd-btn ghost" onClick={() => setModal(null)}>Close</button>}
        >
          <table className="pmd-rx">
            <thead><tr><th>Medicine</th><th>Dose</th><th>Type</th><th>Frequency</th><th>Prescribed By</th></tr></thead>
            <tbody>
              {regimen.map((item) => (
                <tr key={item.key}>
                  <td><strong>{item.drug}</strong></td>
                  <td>{item.dose}</td>
                  <td>{item.type}</td>
                  <td>{item.slots.length === 1 ? "Once daily" : `${item.slots.length} times daily`}</td>
                  <td>{item.doctor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Modal>
      )}

      {modal?.edit && (
        <DoseModal
          item={modal.edit}
          days={days}
          patient={patient}
          overrides={store.overrides}
          onClose={() => setModal(null)}
          onSave={(draft) => {
            let overrides = { ...store.overrides };
            draft.forEach(({ date, slot, status }) => {
              overrides = { ...overrides, ...setDose(modal.edit, date, slot, status) };
            });
            save({ ...store, overrides, log: [{ id: Date.now(), at: stamp(), text: `${modal.edit.drug} dose log updated` }, ...store.log] });
            toast(`${modal.edit.drug} dose log updated`);
          }}
        />
      )}
    </div>
  );
}

function NoteModal({ onClose, onSave }) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const submit = () => {
    if (!text.trim()) {
      setError("Please write a note.");
      return;
    }
    onSave(text.trim());
    onClose();
  };
  return (
    <Modal
      title="Add Note"
      width={460}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="nd-btn ghost" onClick={onClose}>Cancel</button>
          <button type="button" className="nd-btn primary" onClick={submit}>Save note</button>
        </>
      }
    >
      <div className="nd-field">
        <label htmlFor="pmd-note">Note</label>
        <textarea id="pmd-note" className="nd-textarea" autoFocus placeholder="e.g. Patient complained of mild nausea after medication." value={text} onChange={(e) => setText(e.target.value)} />
        {error && <span className="nd-error">{error}</span>}
      </div>
    </Modal>
  );
}

function DoseModal({ item, days, patient, overrides, onClose, onSave }) {
  const entries = days.flatMap((date) =>
    SLOTS.filter((sl) => item.slots.includes(sl.key)).map((slot) => ({ date, slot, current: doseStatus(patient, item, date, slot.key, overrides) }))
  );
  const [draft, setDraft] = useState(() => Object.fromEntries(entries.map(({ date, slot, current }) => [`${isoDate(date)}${slot.key}`, current])));

  /* taken -> taken / missed, upcoming -> upcoming / taken, missed -> locked */
  const options = (current) => {
    if (current === "missed") return [["missed", "Missed (locked)"]];
    if (current === "scheduled") return [["scheduled", "Not Scheduled"], ["taken", "Taken"]];
    return [["taken", "Taken"], ["missed", "Missed"]];
  };

  return (
    <Modal
      title={`${item.drug} ${item.dose}`}
      subtitle="Update the dose log for this medicine"
      width={520}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="nd-btn ghost" onClick={onClose}>Cancel</button>
          <button
            type="button"
            className="nd-btn primary"
            onClick={() => {
              const changes = entries
                .filter(({ date, slot, current }) => draft[`${isoDate(date)}${slot.key}`] !== current)
                .map(({ date, slot }) => ({ date, slot: slot.key, status: draft[`${isoDate(date)}${slot.key}`] }));
              if (changes.length) onSave(changes);
              onClose();
            }}
          >
            Save changes
          </button>
        </>
      }
    >
      <ul className="pmd-dose-list">
        {entries.map(({ date, slot, current }) => {
          const k = `${isoDate(date)}${slot.key}`;
          const opts = options(current);
          return (
            <li key={k} className={current === "missed" ? "locked" : ""}>
              <div><strong>{fmtDate(date)} · {slot.label}</strong><small>{dayLabel(date)} · {slot.time}</small></div>
              <select className="nd-select" value={draft[k]} disabled={opts.length === 1} aria-label={`${fmtDate(date)} ${slot.label}`} onChange={(e) => setDraft((d) => ({ ...d, [k]: e.target.value }))}>
                {opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </li>
          );
        })}
      </ul>
      <p className="pmd-dose-note">A missed dose is final and cannot be changed to taken. Add a nursing note to record a late administration.</p>
    </Modal>
  );
}

function ProfileTab({ patient, info, updatePatient, toast, log }) {
  const [status, setStatus] = useState(patient.status);
  const [diet, setDiet] = useState(patient.diet);
  const dirty = status !== patient.status || diet !== patient.diet;
  const fields = [
    ["Full Name", patient.name], ["MRN", patient.mrn.replace("MRN: ", "")], ["Age / Gender", `${patient.age} Y / ${info.genderLabel}`], ["Blood Group", info.blood],
    ["Phone Number", info.phone], ["Insurance", info.insurance], ["Diagnosis", info.diagnosis], ["Condition", patient.condition],
    ["Allergies", info.allergies], ["Consultant", patient.doctor], ["Ward", patient.ward || "ICU-A"], ["Bed No.", patient.bed],
    ["Admission Date", patient.admitted],
  ];
  return (
    <div className="pmd-profile">
      <dl>
        {fields.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
      <div className="pmd-profile-edit">
        <div className="nd-field">
          <label htmlFor="pmd-status">Patient status</label>
          <select id="pmd-status" className="nd-select" value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div className="nd-field">
          <label htmlFor="pmd-diet">Diet</label>
          <select id="pmd-diet" className="nd-select" value={diet} onChange={(e) => setDiet(e.target.value)}>
            {DIET_TYPES.map((d) => <option key={d}>{d}</option>)}
          </select>
        </div>
        <div className="pmd-profile-now"><StatusPill status={patient.status} /></div>
        <button
          type="button"
          className="nd-btn primary"
          disabled={!dirty}
          onClick={() => {
            updatePatient(patient.id, { status, diet });
            log("Patient profile updated");
            toast(`${patient.name} updated`);
          }}
        >
          Save changes
        </button>
      </div>
    </div>
  );
}
