import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
  UserRound, IdCard, BedDouble, CreditCard, CalendarDays, Pencil, Clock, HeartPulse, TriangleAlert,
  ClipboardList, ShieldCheck, ChevronUp, Plus, Minus, Eye, Save, MessageSquareText,
  Stethoscope, Zap, PersonStanding, Calendar, ArrowLeft, LayoutGrid, ChartLine, Maximize2, Minimize2, FileText, Search, Star, Trash2,
  Building2, ArrowUpDown, Check, X, EllipsisVertical, Funnel, ChevronLeft, ChevronRight, Download, Phone, Droplets, CircleX, StickyNote, Activity, Thermometer, Wind, Utensils, Leaf, Drumstick, Egg, Sun, Sunrise, Coffee, ConciergeBell, CupSoda, Soup, Play, Square, Users, Moon, Apple, SquarePlus, RotateCcw, FlaskConical, Mail, CircleCheck, SquarePen, FolderOpen, List, RefreshCw, Printer, Upload,
} from "lucide-react";
import { useNurse } from "../context/NurseContext";
import Modal, { ConfirmDialog } from "../components/Modal";
import { VitalsTrend } from "./PatientVitalChart";
import { NURSE } from "../data/seed";
import { detailsFor } from "../data/patientDetails";
import { fullWard } from "../data/wardLabels";
import "./PatientAssessment.css";

/* Coloured line icons (cropped from the supplied icon sheets) */
import icGeneral from "../assets/emr-icons/general-assessment.png";
import icVitals from "../assets/emr-icons/vitals.png";
import icNursing from "../assets/emr-icons/nursing-care-plan.png";
import icCareChart from "../assets/emr-icons/care-chart.png";
import icInvestigation from "../assets/emr-icons/investigation.png";
import icService from "../assets/emr-icons/service-rendered.png";
import icDrug from "../assets/emr-icons/drug-chart.png";
import icGrbs from "../assets/emr-icons/grbs-chart.png";
import icIv from "../assets/emr-icons/intravenous-fluid.png";
import icBlood from "../assets/emr-icons/blood-transfusion.png";
import icIntake from "../assets/emr-icons/intake-output.png";
import icIsbar from "../assets/emr-icons/isbar.png";
import icDiet from "../assets/emr-icons/diet.png";
import icEquip from "../assets/emr-icons/equipments.png";
import icMulti from "../assets/emr-icons/multidisciplinary.png";
import icProblem from "../assets/emr-icons/problem-list.png";
import icDoctor from "../assets/emr-icons/doctor-assessment.png";
import icRx from "../assets/emr-icons/prescription.png";
import icResult from "../assets/emr-icons/result.png";
import icDiagnosis from "../assets/emr-icons/diagnosis.png";
import icProgress from "../assets/emr-icons/progress-counselling.png";
import icMdata from "../assets/emr-icons/mdata-form.png";
import icOtDoc from "../assets/emr-icons/ot-document.png";
import icAbc from "../assets/emr-icons/abc.png";
import icOtBook from "../assets/emr-icons/ot-booking.png";
import icDischarge from "../assets/emr-icons/discharge-plan.png";
import icRadiology from "../assets/emr-icons/radiology.png";

const TILES = [
  ["General Assessment", icGeneral, "#e6f0ff"], ["Vitals", icVitals, "#ffe9ee"], ["Nursing Care Plan", icNursing, "#fff1de"],
  ["Care Chart", icCareChart, "#f1e8ff"], ["Investigation", icInvestigation, "#e6f0ff"], ["Service Rendered", icService, "#e5f8ea"],
  ["Drug Chart", icDrug, "#e0f8fd"], ["GRBS Chart", icGrbs, "#f1e8ff"], ["Intravenous Fluid", icIv, "#e6f0ff"],
  ["Blood Transfusion", icBlood, "#ffe9ee"], ["Intake / Output Chart", icIntake, "#e0f8fd"], ["ISBAR", icIsbar, "#f1e8ff"],
  ["Diet", icDiet, "#e5f8ea"], ["Equipments", icEquip, "#e6f0ff"], ["Multidisciplinary Care Plan", icMulti, "#f1e8ff"],
  ["Problem List", icProblem, "#fff1de"], ["Doctor Assessment", icDoctor, "#e6f0ff"], ["Prescription", icRx, "#e5f8ea"],
  ["Result", icResult, "#ffe9ee"], ["Diagnosis", icDiagnosis, "#fff1de"], ["Progress Counselling", icProgress, "#e6f0ff"],
  ["MData Form", icMdata, "#e5f8ea"], ["OT Document", icOtDoc, "#fff1de"], ["ABC", icAbc, "#e0f8fd"],
  ["OT Booking Request", icOtBook, "#f6e8fb"], ["Discharge Plan", icDischarge, "#e5f8ea"], ["Radiology", icRadiology, "#e6f0ff"],
];

const WONG_BAKER = [
  { score: 0, label: "Pain Free", color: "#b9e24f" },
  { score: 2, label: "Hurts a Little Bit", color: "#d3e63f" },
  { score: 4, label: "Hurts a Little More", color: "#f5c842" },
  { score: 6, label: "Hurts Even More", color: "#f59a3b" },
  { score: 8, label: "Hurts a Whole Lot", color: "#ee6a32" },
  { score: 10, label: "Worst Pain", color: "#e32320" },
];

/* mouth curve for each face: from smile to frown */
const MOUTHS = [
  "M10 22 Q16 28 22 22", "M10 23 Q16 27 22 23", "M10 24 L22 24",
  "M10 25 Q16 22 22 25", "M10 26 Q16 20 22 26", "M10 27 Q16 19 22 27",
];

function Face({ i, color, on }) {
  return (
    <svg viewBox="0 0 32 32" width="34" height="34" aria-hidden="true" className={on ? "pa-face on" : "pa-face"}>
      <circle cx="16" cy="16" r="14" fill={color} stroke="rgba(0,0,0,.08)" strokeWidth="1" />
      {i === 5 ? (
        <>
          <path d="M8 11 L13 13.5 M24 11 L19 13.5" stroke="#3a1a1a" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="11.5" cy="15" r="1.4" fill="#3a1a1a" /><circle cx="20.5" cy="15" r="1.4" fill="#3a1a1a" />
        </>
      ) : (
        <><circle cx="11.5" cy="13" r="1.6" fill="#3a2a1a" /><circle cx="20.5" cy="13" r="1.6" fill="#3a2a1a" /></>
      )}
      <path d={MOUTHS[i]} fill="none" stroke="#3a2a1a" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

const FALL_ITEMS = [
  "(a) the patient is bound to fall and has a fall risk due to a history of fall",
  "(b) the patient's judgment (confusion or disorientation)",
  "(c) the patient's inability to turn himself from everything function is affected",
  "(d) the patient is aged 65 necessitating frequent toileting (diabetes or geriatric)",
  "(e) does the patient have a combined incontinence",
];

const DEFAULTS = {
  complaints: "", systemic: "", pastHistory: "", allergies: "", social: "",
  temp: "°F", resp: "", sbp: "", height: "kg/m²", abw: "kg/m²", lmp: "", symptoms: "",
  pulse: "", spo2: "", dbp: "", weight: "kg", bsa: "m²", mews: "", rbs: "",
  heightYn: "", rush: "", bleeding: "", purging: "", calm: "", diarrhoea: "", chest: false, chestOther: "", attendants: "",
  riskCategory: "", vCommunicable: false, vCovid: false, vPsych: false, vImmuno: false, vDiabetic: false, vPostSurgery: false,
  vOthers: false, vOthersText: "", riskDetails: "", localExam: "", systemicExam: "",
  pain: "yes", painType: "", painScore: "", painLocation: "",
  fall0: "", fall1: "", fall2: "", fall3: "", fall4: "",
};

const daysBetween = (from, to) => {
  const a = Date.parse(`${from} UTC`), b = Date.parse(`${to} UTC`);
  return Number.isNaN(a) || Number.isNaN(b) ? "-" : Math.max(1, Math.round((b - a) / 86400000));
};

function InfoRow({ icon: Icon, label, children, wide }) {
  return (
    <div className={`pa-info-row${wide ? " wide" : ""}`}>
      <Icon size={17} strokeWidth={1.7} />
      <span className="pa-info-label">{label}</span>
      <span className="pa-info-val">: {children}</span>
    </div>
  );
}

function Card({ icon: Icon, title, children, className = "" }) {
  const [open, setOpen] = useState(true);
  return (
    <section className={`pa-card ${className}`}>
      <header className="pa-card-head">
        <Icon size={18} strokeWidth={1.7} />
        <h2>{title}</h2>
        <button type="button" className={open ? "pa-collapse" : "pa-collapse shut"} onClick={() => setOpen(!open)} aria-expanded={open} aria-label={`${open ? "Collapse" : "Expand"} ${title}`}>
          <ChevronUp size={16} />
        </button>
      </header>
      {open && <div className="pa-card-body">{children}</div>}
    </section>
  );
}

function Accordion({ title, value, onChange }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={open ? "pa-acc open" : "pa-acc"}>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span>{title}</span>{open ? <Minus size={15} /> : <Plus size={15} />}
      </button>
      {open && <textarea className="pa-textarea" rows={3} value={value} onChange={onChange} placeholder={`Enter ${title.toLowerCase()}...`} aria-label={title} />}
    </div>
  );
}

function Pair({ label, children }) {
  return (<div className="pa-pair"><label>{label}</label><div>{children}</div></div>);
}

function YesNo({ label, name, value, onChange }) {
  return (
    <div className="pa-yn">
      <span>{label}</span>
      <div>
        {["Yes", "No"].map((o) => (
          <label key={o}><input type="radio" name={name} value={o} checked={value === o} onChange={onChange} />{o}</label>
        ))}
      </div>
    </div>
  );
}

/* =====================================================================
   SCREEN: Vitals  (Patient Vital Chart + "Enter New Values" form)
===================================================================== */
/* demo readings (time is 24h "HH:MM"); any field may be missing on a reading */
const VITAL_SEED = [
  { id: "r1", t: "00:00", sys: 124, dia: 82, temp: 98.8, pulse: 80, spo2: 98 },
  { id: "r2", t: "03:00", sys: 122, dia: 81, temp: 98.7, pulse: 78, spo2: 98 },
  { id: "r3", t: "06:00", sys: 120, dia: 80, temp: 98.6, pulse: 76, spo2: 97 },
  { id: "r4", t: "08:00", sys: 121, dia: 80, temp: 98.5, pulse: 74, spo2: 98 },
  { id: "r5", t: "11:30", sys: 108, dia: 74, temp: 98.4, pulse: 70, spo2: 99 },
  { id: "r6", t: "14:00", sys: 125, dia: 83, temp: 98.6, pulse: 90, spo2: 98 },
];

const SERIES = [
  { key: "sys", name: "BP-Sys", color: "#279b82", axis: "g" },
  { key: "dia", name: "BP-Dia", color: "#279b82", axis: "g", dash: "5 4" },
  { key: "temp", name: "BT °F", color: "#e0705f", axis: "g" },
  { key: "pulse", name: "Pulse", color: "#3687c8", axis: "b" },
];

/* rows of the "Enter New Values" form (numeric rows carry a valid range) */
const NUM_ROWS = [
  { k: "temp", label: "Temperature", unit: "°F", lo: 90, hi: 110, step: "0.1" },
  { k: "pulse", label: "Pulse", unit: "rate/min", lo: 20, hi: 250 },
  { k: "resp", label: "Respiration", unit: "breaths/min", lo: 4, hi: 60 },
  { k: "sys", label: "BP - Systolic", unit: "mmHg", lo: 50, hi: 260 },
  { k: "dia", label: "BP - Diastolic", unit: "mmHg", lo: 30, hi: 160 },
  { k: "spo2", label: "SPO₂", unit: "%", lo: 50, hi: 100 },
];
const AVPU = ["Alert", "Verbal", "Pain", "Unresponsive"];
const ALL_KEYS = ["temp", "pulse", "resp", "sys", "dia", "spo2", "o2", "avpu", "mews"];

const nowHHMM = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };
const blankForm = () => {
  const t = nowHHMM();
  return {
    vals: { temp: "", pulse: "", resp: "", sys: "", dia: "", spo2: "", mews: "", o2: "", avpu: "" },
    scores: Object.fromEntries(ALL_KEYS.map((k) => [k, ""])),
    times: Object.fromEntries(ALL_KEYS.map((k) => [k, t])),
  };
};

const toHour = (t) => { const [h, m] = t.split(":").map(Number); return h + m / 60; };
const to12h = (t) => { const [h, m] = t.split(":").map(Number); return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`; };
const fmtDate = (s) => {
  const d = new Date(`${s} UTC`);
  return Number.isNaN(d.getTime()) ? "-" : `${String(d.getUTCDate()).padStart(2, "0")}/${String(d.getUTCMonth() + 1).padStart(2, "0")}/${d.getUTCFullYear()}`;
};
const chipDate = (s) => { const d = new Date(`${s} UTC`); return Number.isNaN(d.getTime()) ? "" : `${d.getUTCDate()}/${d.getUTCMonth() + 1}`; };
const has = (v) => typeof v === "number" && Number.isFinite(v);
const avgOf = (readings, key) => { const v = readings.map((r) => r[key]).filter(has); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
const niceMax = (v, min) => Math.max(min, Math.ceil(v / 20) * 20);
const dash = (v, fmt = (n) => n) => (has(v) ? fmt(v) : "-");

/* chart geometry */
const W = 900, H = 340, L = 84, R = 884, T = 14, B = 296;
const X_LABELS = Array.from({ length: 25 }, (_, i) => `${i % 12 || 12} ${i % 24 < 12 ? "AM" : "PM"}`);

function PatientVitalChart({ patient }) {
  const { toast } = useNurse();
  const storeKey = `bl-vitals-${patient.id}`;
  const [readings, setReadings] = useState(VITAL_SEED);
  const [view, setView] = useState("chart");
  const [adding, setAdding] = useState(false);
  const [full, setFull] = useState(false);
  const [navH, setNavH] = useState(0);
  const [form, setForm] = useState(blankForm);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storeKey) || "null");
      setReadings(Array.isArray(saved) && saved.length ? saved : VITAL_SEED);
    } catch { setReadings(VITAL_SEED); }
  }, [storeKey]);

  useEffect(() => {
    if (!adding) return undefined;
    const onKey = (e) => { if (e.key === "Escape") setAdding(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [adding]);

  const persist = (next) => {
    setReadings(next);
    try { localStorage.setItem(storeKey, JSON.stringify(next)); } catch { /* storage unavailable */ }
  };

  const stats = useMemo(() => {
    const s = avgOf(readings, "sys"), d = avgOf(readings, "dia"), hr = avgOf(readings, "pulse"), o = avgOf(readings, "spo2"), t = avgOf(readings, "temp");
    return {
      bp: s != null && d != null ? `${Math.round(s)}/${Math.round(d)}` : "-",
      hr: hr != null ? Math.round(hr) : "-", spo2: o != null ? Math.round(o) : "-", temp: t != null ? t.toFixed(1) : "-", total: readings.length,
    };
  }, [readings]);

  /* two value axes: blue (pulse) and green (BP + temperature) */
  const blueMax = niceMax(Math.max(0, ...readings.map((r) => r.pulse).filter(has)), 200);
  const greenMax = niceMax(Math.max(0, ...readings.flatMap((r) => [r.sys, r.dia, r.temp]).filter(has)), 120);
  const x = (t) => L + (toHour(t) / 24) * (R - L);
  const y = (v, axis) => B - (v / (axis === "b" ? blueMax : greenMax)) * (B - T);
  const blueTicks = Array.from({ length: blueMax / 20 + 1 }, (_, i) => i * 20);
  const greenTicks = Array.from({ length: greenMax / 20 + 1 }, (_, i) => i * 20);

  const openAdd = () => { setForm(blankForm()); setErrors({}); setFull(false); setNavH(0); setAdding(true); };
  /* full screen keeps the navbar usable: the overlay starts just below it */
  const toggleFull = () => {
    const bar = document.querySelector(".bl-header");
    setNavH(!full && bar ? Math.round(bar.getBoundingClientRect().bottom) : 0);
    setFull(!full);
  };
  const setVal = (k) => (e) => setForm((f) => ({ ...f, vals: { ...f.vals, [k]: e.target.value } }));
  const setScore = (k) => (e) => setForm((f) => ({ ...f, scores: { ...f.scores, [k]: e.target.value } }));
  const setTime = (k) => (e) => setForm((f) => ({ ...f, times: { ...f.times, [k]: e.target.value } }));

  const submit = () => {
    const err = {};
    let filled = 0;
    NUM_ROWS.forEach(({ k, label, lo, hi }) => {
      if (form.vals[k] === "") return;
      filled += 1;
      const n = Number(form.vals[k]);
      if (Number.isNaN(n) || n < lo || n > hi) err[k] = `${label}: ${lo}–${hi}`;
    });
    if (form.vals.mews !== "") { filled += 1; if (Number.isNaN(Number(form.vals.mews)) || Number(form.vals.mews) < 0 || Number(form.vals.mews) > 20) err.mews = "MEWS: 0–20"; }
    if (form.vals.o2) filled += 1;
    if (form.vals.avpu) filled += 1;
    ALL_KEYS.forEach((k) => { if (form.vals[k] !== "" && !form.times[k]) err[`t_${k}`] = "Time required"; });
    if (!filled) err.form = "Enter at least one value";
    setErrors(err);
    if (Object.keys(err).length) return;

    /* rows that share a time become one reading */
    const groups = {};
    ALL_KEYS.forEach((k) => {
      if (form.vals[k] === "") return;
      const t = form.times[k];
      groups[t] = groups[t] || {};
      const numeric = !["o2", "avpu"].includes(k);
      groups[t][k] = numeric ? Number(form.vals[k]) : form.vals[k];
      if (form.scores[k] !== "") groups[t][`score_${k}`] = form.scores[k];
    });
    let next = [...readings];
    Object.entries(groups).forEach(([t, fields]) => {
      const i = next.findIndex((r) => r.t === t);
      if (i >= 0) next[i] = { ...next[i], ...fields };
      else next.push({ id: `r${Date.now()}${t}`, t, ...fields });
    });
    next.sort((a, b) => toHour(a.t) - toHour(b.t));
    persist(next);
    toast("Vital values saved");
    setAdding(false);
  };

  const STATS = [
    ["Avg. BP", stats.bp, "mmHg"], ["Avg. Heart Rate", stats.hr, "bpm"], ["Avg. SpO₂", stats.spo2, "%"],
    ["Avg. Temp.", stats.temp, "°F"], ["Total Readings", stats.total, "Entries"],
  ];

  const renderTimeCell = (k) => (
    <div className="pv-cell">
      <input className="pv-f" type="time" value={form.times[k]} onChange={setTime(k)} aria-label={`${k} time`} />
      {errors[`t_${k}`] && <span className="pv-err">{errors[`t_${k}`]}</span>}
    </div>
  );

  const dialog = adding && (
    <div className="pv-overlay" style={full ? { top: navH } : undefined} onMouseDown={(e) => { if (e.target === e.currentTarget) setAdding(false); }}>
      <div className={full ? "pv-dialog full" : "pv-dialog"} role="dialog" aria-modal="true" aria-label="Enter new vital values">
        <div className="pv-dlg-top">
          <button type="button" className="pv-back-btn" onClick={() => setAdding(false)}><ArrowLeft size={14} /> Back</button>
          <button type="button" className="pv-full-btn" onClick={toggleFull} aria-pressed={full}>
            {full ? <Minimize2 size={13} /> : <Maximize2 size={13} />}{full ? "Exit Full Screen" : "Full Screen"}
          </button>
        </div>

        <div className="pv-dlg-body">
          <div className="pv-grid-form">
            <div className="pv-row pv-headrow">
              <div className="pv-gh plain">Activities</div><div className="pv-gh">Value</div><div className="pv-gh">Score</div><div className="pv-gh">Time</div>
            </div>

            {NUM_ROWS.map(({ k, label, unit, step }) => (
              <div className="pv-row" key={k}>
                <label className="pv-lbl" htmlFor={`pvv-${k}`}>{k === "spo2" ? <>SPO<sub>2</sub></> : label}</label>
                <div className="pv-cell">
                  <input id={`pvv-${k}`} className="pv-f" type="number" step={step} value={form.vals[k]} onChange={setVal(k)} />
                  <span className="pv-unit">{unit}</span>
                  {errors[k] && <span className="pv-err">{errors[k]}</span>}
                </div>
                <div className="pv-cell"><input className="pv-f" value={form.scores[k]} onChange={setScore(k)} aria-label={`${label} score`} /></div>
                {renderTimeCell(k)}
              </div>
            ))}

            <div className="pv-row">
              <span className="pv-lbl">Any Supplemental Oxygen</span>
              <div className="pv-cell pv-radios">
                {["Yes", "No"].map((o) => (
                  <label key={o}><input type="radio" name="pv-o2" value={o} checked={form.vals.o2 === o} onChange={setVal("o2")} />{o}</label>
                ))}
              </div>
              <div className="pv-cell"><input className="pv-f" value={form.scores.o2} onChange={setScore("o2")} aria-label="Supplemental oxygen score" /></div>
              {renderTimeCell("o2")}
            </div>

            <div className="pv-row">
              <span className="pv-lbl">AVPU</span>
              <div className="pv-cell pv-radios two-col">
                {AVPU.map((o) => (
                  <label key={o}><input type="radio" name="pv-avpu" value={o} checked={form.vals.avpu === o} onChange={setVal("avpu")} />{o}</label>
                ))}
              </div>
              <div className="pv-cell"><input className="pv-f" value={form.scores.avpu} onChange={setScore("avpu")} aria-label="AVPU score" /></div>
              {renderTimeCell("avpu")}
            </div>

            <div className="pv-row pv-mews">
              <label className="pv-lbl" htmlFor="pvv-mews">MEWS</label>
              <div className="pv-cell">
                <input id="pvv-mews" className="pv-f wide" type="number" value={form.vals.mews} onChange={setVal("mews")} />
                {errors.mews && <span className="pv-err">{errors.mews}</span>}
              </div>
              <div className="pv-cell"><input className="pv-f" value={form.scores.mews} onChange={setScore("mews")} aria-label="MEWS score" /></div>
              {renderTimeCell("mews")}
            </div>
          </div>
          {errors.form && <p className="pv-form-err" role="alert">{errors.form}</p>}
        </div>

        <div className="pv-dlg-foot">
          <button type="button" className="pv-btn danger" onClick={() => setAdding(false)}>Cancel</button>
          <button type="button" className="pv-btn primary" onClick={submit}>Save changes</button>
        </div>
      </div>
    </div>
  );

  return (
    <section className="pv-card" aria-label="Patient vital chart">
      <header className="pv-head">
        <span className="pv-head-ic"><UserRound size={17} strokeWidth={1.8} /></span>
        <h2>Patient Vital Chart</h2>
      </header>

      <div className="pv-bar">
        <div className="pv-date">
          <span>Admission Date : {fmtDate(patient.admitted)}</span>
          <b className="pv-chip">{chipDate(NURSE.date)}</b>
        </div>
        <div className="pv-tools">
          <button type="button" className={view === "table" ? "pv-icon on" : "pv-icon"} onClick={() => setView("table")} aria-label="Table view" aria-pressed={view === "table"}><LayoutGrid size={14} /></button>
          <button type="button" className={view === "chart" ? "pv-icon on" : "pv-icon"} onClick={() => setView("chart")} aria-label="Chart view" aria-pressed={view === "chart"}><ChartLine size={14} /></button>
          <button type="button" className="nd-btn primary pv-enter" onClick={openAdd}><Plus size={13} /> Enter New Values</button>
        </div>
      </div>

      {view === "chart" ? (
        <div className="pv-chart-wrap">
          <ul className="pv-legend" aria-label="Legend">
            {SERIES.map((s) => (<li key={s.key}><i className={s.dash ? "dash" : ""} style={{ "--c": s.color }} />{s.name}</li>))}
          </ul>
          <div className="pv-scroll">
            <svg viewBox={`0 0 ${W} ${H}`} className="pv-svg" role="img" aria-label="Line chart of blood pressure, temperature and pulse over 24 hours">
              {blueTicks.map((v) => {
                const yy = B - (v / blueMax) * (B - T);
                return (
                  <g key={`b${v}`}>
                    <line x1={L} x2={R} y1={yy} y2={yy} className="pv-grid" />
                    <text x={42} y={yy + 3} textAnchor="end" className="pv-ax blue">{v}</text>
                  </g>
                );
              })}
              {greenTicks.map((v) => (
                <text key={`g${v}`} x={76} y={y(v, "g") + 3} textAnchor="end" className="pv-ax green">{v}</text>
              ))}
              {X_LABELS.map((l, i) => (
                <text key={i} x={L + (i / 24) * (R - L)} y={B + 16} textAnchor="middle" className="pv-xl">{l}</text>
              ))}
              {SERIES.map((s) => {
                const pts = readings.filter((r) => has(r[s.key])).map((r) => ({ r, px: x(r.t), py: y(r[s.key], s.axis) }));
                return (
                  <g key={s.key}>
                    <polyline points={pts.map((p) => `${p.px},${p.py}`).join(" ")} fill="none" stroke={s.color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" strokeDasharray={s.dash} />
                    {pts.map((p) => (
                      <circle key={p.r.id} cx={p.px} cy={p.py} r="3.4" fill={s.color} stroke="#fff" strokeWidth="1.5">
                        <title>{`${s.name}: ${p.r[s.key]} at ${to12h(p.r.t)}`}</title>
                      </circle>
                    ))}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      ) : (
        <div className="pv-table-wrap">
          <table className="pv-table">
            <thead><tr><th>Time</th><th>BP (mmHg)</th><th>Pulse (bpm)</th><th>Resp (/min)</th><th>SpO₂ (%)</th><th>Temp (°F)</th><th>MEWS</th></tr></thead>
            <tbody>
              {readings.map((r) => (
                <tr key={r.id}>
                  <td>{to12h(r.t)}</td>
                  <td>{has(r.sys) && has(r.dia) ? `${r.sys}/${r.dia}` : "-"}</td>
                  <td>{dash(r.pulse)}</td><td>{dash(r.resp)}</td><td>{dash(r.spo2)}</td><td>{dash(r.temp, (n) => n.toFixed(1))}</td><td>{dash(r.mews)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="pv-stats">
        {STATS.map(([label, val, unit]) => (
          <div className="pv-stat" key={label}>
            <span>{label}</span>
            <div className="pv-val"><b>{val}</b><small>{unit}</small></div>
          </div>
        ))}
      </div>

      {dialog && createPortal(dialog, document.body)}
    </section>
  );
}

/* =====================================================================
   SCREEN: Nursing Care Plan
===================================================================== */
/* demo entries shown for every patient until the nurse adds her own */
const CARE_SEED = [
  { id: "n1", date: "25/07/2026", time: "00:16", problem: "fear and anxiety related to decrease condition", goal: "fear and anxiety related to decrease condition", intervention: "provides psychological support", outcome: "fear and anxiety reduced", by: "Aritha M" },
  { id: "n2", date: "25/07/2026", time: "00:48", problem: "Acute pain related to expulsion of fetus", goal: "Patient will report pain <3/10 within 48 hrs", intervention: "Assess pain every 4 hrs; administer prescribed analgesics; encourage deep breathing; position for comfort", outcome: "Patient reports pain 2/10 and appears relaxed", by: "Parameswari" },
];

const FIELDS = [
  { k: "problem", label: "Problems / Needs" },
  { k: "goal", label: "Goals" },
  { k: "intervention", label: "Nursing interventions" },
];

/* today's real date from the device clock, as DD/MM/YYYY */
const todayDDMMYYYY = () => {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
};

function NursingCarePlan({ patient }) {
  const navigate = useNavigate();
  const { toast } = useNurse();
  const storeKey = `bl-careplan-${patient.id}`;
  const [rows, setRows] = useState(CARE_SEED);
  const [form, setForm] = useState({ problem: "", goal: "", intervention: "" });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storeKey) || "null");
      setRows(Array.isArray(saved) && saved.length ? saved : CARE_SEED);
    } catch { setRows(CARE_SEED); }
  }, [storeKey]);

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: "" }));
  };

  const save = () => {
    const err = {};
    FIELDS.forEach(({ k, label }) => { if (!form[k].trim()) err[k] = `${label} is required`; });
    setErrors(err);
    if (Object.keys(err).length) return;
    const entry = {
      id: `n${Date.now()}`, date: todayDDMMYYYY(), time: nowHHMM(),
      problem: form.problem.trim(), goal: form.goal.trim(), intervention: form.intervention.trim(), outcome: "-", by: NURSE.name,
    };
    const next = [...rows, entry];
    setRows(next);
    try { localStorage.setItem(storeKey, JSON.stringify(next)); } catch { /* storage unavailable */ }
    setForm({ problem: "", goal: "", intervention: "" });
    toast("Nursing care plan saved");
  };

  return (
    <div className="ncp">
      <section className="ncp-table-card" aria-label="Nursing care plan entries">
        <div className="ncp-scroll">
          <table className="ncp-table">
            <colgroup>
              <col style={{ width: "7.5%" }} /><col style={{ width: "5.5%" }} /><col style={{ width: "17%" }} /><col style={{ width: "17%" }} />
              <col style={{ width: "22%" }} /><col style={{ width: "19%" }} /><col style={{ width: "12%" }} />
            </colgroup>
            <thead>
              <tr>
                <th>Date</th><th>Time</th><th>Problems / Needs</th><th>Goals</th><th>Nursing Interventions</th><th>Outcome / Evaluation</th><th>Created By</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{r.date}</td><td>{r.time}</td><td>{r.problem}</td><td>{r.goal}</td><td>{r.intervention}</td><td>{r.outcome}</td><td>{r.by}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="ncp-form-card" aria-label="Add nursing care plan">
        {FIELDS.map(({ k, label }) => (
          <div className="ncp-field" key={k}>
            <label htmlFor={`ncp-${k}`}>{label}</label>
            <div>
              <textarea id={`ncp-${k}`} className="ncp-textarea" rows={3} value={form[k]} onChange={set(k)} aria-invalid={!!errors[k]} />
              {errors[k] && <span className="ncp-err" role="alert">{errors[k]}</span>}
            </div>
          </div>
        ))}
      </section>

      <div className="pa-actions">
        <button type="button" className="nd-btn outline pa-btn" onClick={() => navigate("/ip-patient-list")}><Eye size={16} /> View List</button>
        <button type="button" className="nd-btn primary pa-btn" onClick={save}><Save size={16} /> Save</button>
      </div>
    </div>
  );
}

/* =====================================================================
   SCREEN: Care Chart  (tick the cares given, save, add extra cares)
===================================================================== */
const CARE_BASE = [
  "Bath", "Mouth care", "Hair care", "Eye care", "perineal care", "Nail & Foot care", "Tracheostomy care", "Peripheral IV cannula care",
  "Cvc care", "Urinary catheter care", "Back care", "Drain care", "Stoma care", "ICD care", "Pinsite care",
];
const CARE_OPTIONS_KEY = "bl-care-options"; /* extra cares added by nurses, shared by all patients */
const CHART_SEED = [
  { id: "c1", date: "25/07/2026", time: "00:19", cares: "Bath, Mouth care, Hair care, Eye care, perineal care, Back care", remarks: "", by: "Anitha M" },
];

function CareChart({ patient }) {
  const { toast } = useNurse();
  const storeKey = `bl-carechart-${patient.id}`;
  const [extra, setExtra] = useState([]);
  const [rows, setRows] = useState(CHART_SEED);
  const [picked, setPicked] = useState([]);
  const [newCare, setNewCare] = useState("");
  const [addErr, setAddErr] = useState("");
  const [saveErr, setSaveErr] = useState("");

  const cares = [...CARE_BASE, ...extra];

  useEffect(() => {
    try {
      const savedRows = JSON.parse(localStorage.getItem(storeKey) || "null");
      setRows(Array.isArray(savedRows) && savedRows.length ? savedRows : CHART_SEED);
      const savedExtra = JSON.parse(localStorage.getItem(CARE_OPTIONS_KEY) || "null");
      setExtra(Array.isArray(savedExtra) ? savedExtra : []);
    } catch { setRows(CHART_SEED); setExtra([]); }
    setPicked([]);
  }, [storeKey]);

  const toggle = (name) => {
    setPicked((p) => (p.includes(name) ? p.filter((n) => n !== name) : [...p, name]));
    setSaveErr("");
  };

  const addCare = () => {
    const name = newCare.trim();
    if (!name) { setAddErr("Enter a care name"); return; }
    if (cares.some((c) => c.toLowerCase() === name.toLowerCase())) { setAddErr("This care already exists"); return; }
    const next = [...extra, name];
    setExtra(next);
    try { localStorage.setItem(CARE_OPTIONS_KEY, JSON.stringify(next)); } catch { /* storage unavailable */ }
    setPicked((p) => [...p, name]);
    setNewCare("");
    setAddErr("");
    setSaveErr("");
  };

  const save = () => {
    if (!picked.length) { setSaveErr("Select at least one care"); return; }
    /* keep the list order of the chart, not the order of ticking */
    const chosen = cares.filter((c) => picked.includes(c));
    const entry = { id: `c${Date.now()}`, date: todayDDMMYYYY(), time: nowHHMM(), cares: chosen.join(", "), remarks: "", by: NURSE.name };
    const next = [...rows, entry];
    setRows(next);
    try { localStorage.setItem(storeKey, JSON.stringify(next)); } catch { /* storage unavailable */ }
    setPicked([]);
    setSaveErr("");
    toast("Care chart saved");
  };

  return (
    <div className="cc">
      <section className="ncp-table-card" aria-label="Care chart entries">
        <div className="ncp-scroll">
          <table className="ncp-table">
            <colgroup>
              <col style={{ width: "9%" }} /><col style={{ width: "7%" }} /><col style={{ width: "46%" }} /><col style={{ width: "20%" }} /><col style={{ width: "18%" }} />
            </colgroup>
            <thead><tr><th>Date</th><th>Time</th><th>Care Chart</th><th>Remarks</th><th>Created By</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}><td>{r.date}</td><td>{r.time}</td><td>{r.cares}</td><td>{r.remarks}</td><td>{r.by}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="cc-details" aria-label="Care chart details">
        <header className="cc-details-head">
          <span className="cc-details-ic"><FileText size={15} strokeWidth={1.8} /></span>
          <h2>Care Chart Details</h2>
        </header>

        <div className="cc-list-wrap">
          <table className="cc-list">
            <thead><tr><th className="cc-num"><span className="cc-sr">No.</span></th><th>Care Chart</th></tr></thead>
            <tbody>
              {cares.map((name, i) => {
                const on = picked.includes(name);
                return (
                  <tr key={name} className={on ? "on" : ""}>
                    <td className="cc-num">{i + 1}.</td>
                    <td className="cc-care-cell">
                      <label className="cc-care">
                        <span>{name}</span>
                        <input type="checkbox" checked={on} onChange={() => toggle(name)} aria-label={name} />
                      </label>
                    </td>
                  </tr>
                );
              })}
              <tr className="cc-add-row">
                <td className="cc-num">{cares.length + 1}.</td>
                <td>
                  <div className="cc-add">
                    <input
                      className="cc-add-in" placeholder="Add care" value={newCare} aria-label="Add care" aria-invalid={!!addErr}
                      onChange={(e) => { setNewCare(e.target.value); setAddErr(""); }}
                      onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addCare(); } }}
                    />
                    <button type="button" className="cc-add-btn" onClick={addCare}><Plus size={14} /> Add</button>
                  </div>
                  {addErr && <span className="cc-err" role="alert">{addErr}</span>}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <div className="cc-actions">
        <button type="button" className="nd-btn primary cc-save" onClick={save}><Save size={15} /> Save</button>
        {picked.length > 0 && <span className="cc-count">{picked.length} selected</span>}
        {saveErr && <span className="cc-err" role="alert">{saveErr}</span>}
      </div>
    </div>
  );
}

/* =====================================================================
   SCREEN: Investigation  (Services Requested + Service List / Favorites List)
===================================================================== */
const SERVICES = [
  { code: "100004", name: "Dr Vijayalakshmi GS (Consultations)", cat: "Consultations" },
  { code: "100005", name: "Dr Prabu doss GS (Consultations)", cat: "Consultations" },
  { code: "100006", name: "Dr Kavitha Gauthum (Consultations)", cat: "Consultations" },
  { code: "200001", name: "Complete Blood Count", cat: "Pathology" },
  { code: "200002", name: "RBS", cat: "Pathology" },
  { code: "200003", name: "Urine Routine", cat: "Pathology" },
  { code: "200004", name: "Lipid Profile", cat: "Pathology" },
  { code: "200005", name: "Liver Function Test", cat: "Pathology" },
  { code: "200006", name: "Renal Function Test", cat: "Pathology" },
  { code: "200007", name: "Serum Electrolytes", cat: "Pathology" },
  { code: "300001", name: "X-Ray Chest PA View", cat: "Radiology" },
  { code: "300002", name: "USG Abdomen and Pelvis", cat: "Radiology" },
  { code: "300003", name: "CT Brain Plain", cat: "Radiology" },
  { code: "400001", name: "ECG", cat: "Cardiology" },
  { code: "400002", name: "2D Echo", cat: "Cardiology" },
  { code: "400003", name: "TMT", cat: "Cardiology" },
];
const SERVICE_CATS = ["All", ...Array.from(new Set(SERVICES.map((x) => x.cat)))];
const FAV_KEY = "bl-fav-services"; /* favourite service codes, shared by all patients */
const encounterOf = (p) => `9026073${String(p.bed).padStart(5, "0")}`;
const STATUS_CLASS = { Completed: "done", Requested: "req", Cancelled: "cancelled" };

/* ---- shared by Investigation and Service Rendered -------------------------------------------
   Investigation stores every request with its services (items). Service Rendered lists one row
   per service and keeps the Ack / Bill / Cancel marks in its own per-patient key. */
const nowHHMMSS = () => `${nowHHMM()}:${String(new Date().getSeconds()).padStart(2, "0")}`;
const SR_FLAGS_KEY = (id) => `bl-svcrendered-${id}`;
const loadFlags = (id) => {
  try { const f = JSON.parse(localStorage.getItem(SR_FLAGS_KEY(id)) || "null"); return f && typeof f === "object" ? f : {}; } catch { return {}; }
};
const investigationSeed = (patient) => [{
  id: "i1", reqDate: "13/07/2026", reqTime: "09:15:00", reqBy: "Anitha M", enc: encounterOf(patient), services: "Complete Blood Count, RBS, Urine Routine", dept: "Pathology", svcDate: "13/07/2026", status: "Completed", by: patient.doctor,
  items: [
    { name: "Complete Blood Count", cat: "Pathology", sid: "90400740011" }, { name: "RBS", cat: "Pathology", sid: "90400740012" }, { name: "Urine Routine", cat: "Pathology", sid: "90400740013" },
  ],
}];
/* services of one request (older saved requests only have the joined text) */
const itemsOf = (r) => (Array.isArray(r.items) && r.items.length ? r.items : String(r.services || "").split(", ").filter(Boolean).map((name, i) => ({
  name, cat: r.dept || "Services", sid: `9040074${String((Number(String(r.id).replace(/\D/g, "").slice(-4)) || 0) + i).padStart(4, "0")}`,
})));
const itemFlags = (r, i, flags) => {
  const o = flags[`${r.id}:${i}`] || {};
  const done = r.status === "Completed";
  return { req: true, ack: o.ack ?? done, bill: o.bill ?? done, cancel: r.status === "Cancelled" || !!o.cancel };
};
const statusOf = (r, flags) => {
  if (r.status === "Cancelled") return "Cancelled";
  const live = itemsOf(r).map((_, i) => itemFlags(r, i, flags)).filter((f) => !f.cancel);
  if (!live.length) return "Cancelled";
  return live.every((f) => f.bill) ? "Completed" : "Requested";
};

function Investigation({ patient }) {
  const { patients, toast } = useNurse();
  const storeKey = `bl-investigation-${patient.id}`;
  const seed = useMemo(() => investigationSeed(patient), [patient]);
  const doctors = useMemo(() => Array.from(new Set([patient.doctor, ...patients.map((x) => x.doctor)].filter(Boolean))), [patients, patient.doctor]);

  const [reqs, setReqs] = useState(seed);
  const [tab, setTab] = useState("list");
  const [category, setCategory] = useState("All");
  const [consultant, setConsultant] = useState(patient.doctor);
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState([]);
  const [favs, setFavs] = useState([]);
  const [err, setErr] = useState("");
  const [flags, setFlags] = useState({});

  useEffect(() => {
    setFlags(loadFlags(patient.id));
    try {
      const saved = JSON.parse(localStorage.getItem(storeKey) || "null");
      setReqs(Array.isArray(saved) && saved.length ? saved : seed);
      const f = JSON.parse(localStorage.getItem(FAV_KEY) || "null");
      setFavs(Array.isArray(f) ? f : []);
    } catch { setReqs(seed); setFavs([]); }
    setPicked([]); setConsultant(patient.doctor);
  }, [storeKey, seed, patient.doctor]);

  const persistReqs = (next) => {
    setReqs(next);
    try { localStorage.setItem(storeKey, JSON.stringify(next)); } catch { /* storage unavailable */ }
  };

  const visible = SERVICES.filter((x) => {
    if (tab === "fav" && !favs.includes(x.code)) return false;
    if (category !== "All" && x.cat !== category) return false;
    const q = query.trim().toLowerCase();
    return !q || x.name.toLowerCase().includes(q) || x.code.includes(q);
  });

  const toggleFav = (code) => {
    const next = favs.includes(code) ? favs.filter((c) => c !== code) : [...favs, code];
    setFavs(next);
    try { localStorage.setItem(FAV_KEY, JSON.stringify(next)); } catch { /* storage unavailable */ }
  };
  const togglePick = (code) => { setPicked((p) => (p.includes(code) ? p.filter((c) => c !== code) : [...p, code])); setErr(""); };

  const request = () => {
    if (!picked.length) { setErr("Select at least one service"); return; }
    const chosen = SERVICES.filter((x) => picked.includes(x.code));
    const entry = {
      id: `i${Date.now()}`, reqDate: todayDDMMYYYY(), reqTime: nowHHMMSS(), reqBy: NURSE.name, enc: encounterOf(patient), services: chosen.map((x) => x.name).join(", "),
      items: chosen.map((x, i) => ({ name: x.name, cat: x.cat, sid: `9040074${String((Date.now() + i) % 10000).padStart(4, "0")}` })),
      dept: Array.from(new Set(chosen.map((x) => x.cat === "Consultations" ? "Consultation" : x.cat))).join(", "), svcDate: todayDDMMYYYY(), status: "Requested", by: consultant,
    };
    persistReqs([...reqs, entry]);
    setPicked([]); setErr("");
    toast(`${chosen.length} service${chosen.length > 1 ? "s" : ""} requested`);
  };

  const cancel = (id) => {
    persistReqs(reqs.map((r) => (r.id === id ? { ...r, status: "Cancelled" } : r)));
    toast("Service request cancelled");
  };

  return (
    <div className="inv">
      <section className="inv-card" aria-label="Services requested">
        <h2 className="inv-chip">Services Requested</h2>
        <div className="ncp-table-card inv-req">
          <div className="ncp-scroll">
            <table className="ncp-table">
              <colgroup>
                <col style={{ width: "11%" }} /><col style={{ width: "13%" }} /><col style={{ width: "28%" }} /><col style={{ width: "14%" }} /><col style={{ width: "12%" }} /><col style={{ width: "11%" }} /><col style={{ width: "11%" }} />
              </colgroup>
              <thead>
                <tr><th>Request Date</th><th>Encounter No</th><th>Services</th><th>Department Name</th><th>Date Of Service</th><th className="inv-c">Status</th><th className="inv-c">Cancel</th></tr>
              </thead>
              <tbody>
                {reqs.map((r) => {
                  const st = statusOf(r, flags);
                  const locked = itemsOf(r).some((_, i) => itemFlags(r, i, flags).ack);
                  return (
                    <tr key={r.id}>
                      <td>{r.reqDate}</td><td>{r.enc}</td><td title={r.by ? `Requested under ${r.by}` : undefined}>{r.services}</td><td>{r.dept}</td><td>{r.svcDate}</td>
                      <td className="inv-c"><span className={`inv-pill ${STATUS_CLASS[st] || "req"}`}>{st}</span></td>
                      <td className="inv-c">
                        <button type="button" className="inv-cancel" disabled={st !== "Requested" || locked} title={locked ? "Already acknowledged in Service Rendered" : undefined} onClick={() => cancel(r.id)}><Trash2 size={13} /> Cancel</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="inv-card" aria-label="Service list">
        <div className="inv-tabs" role="tablist">
          {[["list", "Service List"], ["fav", "Favorites List"]].map(([k, label]) => (
            <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{label}</button>
          ))}
        </div>

        <div className="inv-filters">
          <div className="inv-fld">
            <label htmlFor="inv-cat">Choose a Service category</label>
            <select id="inv-cat" className="inv-f inv-sel" value={category} onChange={(e) => setCategory(e.target.value)}>
              {SERVICE_CATS.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="inv-fld">
            <label htmlFor="inv-doc">Consultant</label>
            <select id="inv-doc" className="inv-f inv-sel" value={consultant} onChange={(e) => setConsultant(e.target.value)}>
              {doctors.map((d) => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div className="inv-fld">
            <label htmlFor="inv-q">Search</label>
            <span className="inv-search">
              <input id="inv-q" className="inv-f" placeholder="Search by service name / code" value={query} onChange={(e) => setQuery(e.target.value)} />
              <Search size={14} />
            </span>
          </div>
        </div>

        <div className="inv-list-wrap">
          <table className="inv-list">
            <thead>
              <tr><th className="inv-sno">S. No</th><th className="inv-code">Code</th><th>Services</th><th className="inv-act"><span className="cc-sr">Favourite and select</span></th></tr>
            </thead>
            <tbody>
              {visible.map((x, i) => {
                const on = picked.includes(x.code), fav = favs.includes(x.code);
                return (
                  <tr key={x.code} className={on ? "on" : ""} onClick={() => togglePick(x.code)}>
                    <td className="inv-sno">{i + 1}</td><td className="inv-code">{x.code}</td><td>{x.name}</td>
                    <td className="inv-act">
                      <button type="button" className={fav ? "inv-star on" : "inv-star"} aria-pressed={fav} aria-label={`${fav ? "Remove" : "Add"} ${x.name} ${fav ? "from" : "to"} favourites`}
                        onClick={(e) => { e.stopPropagation(); toggleFav(x.code); }}><Star size={15} /></button>
                      <input type="checkbox" className="inv-tick" checked={on} onChange={() => togglePick(x.code)} onClick={(e) => e.stopPropagation()} aria-label={`Select ${x.name}`} />
                    </td>
                  </tr>
                );
              })}
              {!visible.length && (
                <tr className="inv-empty"><td colSpan={4}>{tab === "fav" && !favs.length ? "No favourites yet. Tap the star on any service to add it here." : "No services found."}</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="cc-actions inv-actions">
          <button type="button" className="nd-btn primary cc-save" onClick={request}><Save size={15} /> Request{picked.length ? ` (${picked.length})` : ""}</button>
          {err && <span className="cc-err" role="alert">{err}</span>}
        </div>
      </section>
    </div>
  );
}

/* =====================================================================
   SCREEN: Service Rendered  (Internal Services In-House; fed by Investigation requests)
===================================================================== */
const SR_SEED = [
  ["25/07/2026", "10:26:27", "90400741333", false, "M. Subha Malini"], ["25/07/2026", "10:04:46", "90400741377", false, "M. Subha Malini"],
  ["25/07/2026", "10:04:46", "90400741378", false, "M. Subha Malini"], ["25/07/2026", "10:04:46", "90400741379", false, "M. Subha Malini"],
  ["25/07/2026", "10:04:46", "90400741380", true, "M. Subha Malini"], ["25/07/2026", "09:53:50", "90400741372", false, "M. Subha Malini"],
  ["25/07/2026", "09:22:28", "90400741365", false, "M. Subha Malini"], ["25/07/2026", "05:09:00", "90400741301", false, "Anitha M"],
  ["25/07/2026", "05:09:00", "90400741302", true, "Anitha M"],
].map(([date, time, sid, bill, by]) => ({ key: `sr-${sid}`, date, time, sid, desc: "IP PHARMACY ISSUES", dept: "Services", units: 1, req: true, ack: false, cancel: false, bill, by }));

const SR_PAGE = 9;
const SR_COLS = [
  { k: "ts", label: "Date", w: "14%" }, { k: "sid", label: "Department ID", w: "11%", plain: true }, { k: "desc", label: "Description", w: "17%" },
  { k: "dept", label: "Department Name", w: "12%" }, { k: "units", label: "Units", w: "6%", c: true }, { k: "req", label: "Req", w: "5%", c: true },
  { k: "ack", label: "Ack", w: "5%", c: true }, { k: "cancel", label: "Cancel", w: "6%", c: true }, { k: "bill", label: "Bill", w: "5%", c: true },
  { k: "by", label: "Requested By", w: "13%" }, { k: "opt", label: "Option", w: "6%", c: true, plain: true },
];
const SR_FILTERS = [["all", "All"], ["ack", "Acknowledged"], ["noack", "Not acknowledged"], ["bill", "Billed"], ["nobill", "Not billed"], ["cancel", "Cancelled"]];
const srTime = (date, time) => { const [d, m, y] = date.split("/"); return Date.parse(`${y}-${m}-${d}T${time}`) || 0; };

function ServiceRendered({ patient }) {
  const { toast } = useNurse();
  const [reqs, setReqs] = useState([]);
  const [flags, setFlags] = useState({});
  const [query, setQuery] = useState("");
  const [showFilter, setShowFilter] = useState(false);
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState({ k: "ts", dir: -1 });
  const [page, setPage] = useState(1);
  const [menu, setMenu] = useState(null);

  /* read what Investigation saved for this patient every time the screen opens */
  useEffect(() => {
    let list = investigationSeed(patient);
    try {
      const saved = JSON.parse(localStorage.getItem(`bl-investigation-${patient.id}`) || "null");
      if (Array.isArray(saved) && saved.length) list = saved;
    } catch { /* storage unavailable */ }
    setReqs(list);
    setFlags(loadFlags(patient.id));
    setMenu(null); setPage(1);
  }, [patient]);

  useEffect(() => {
    if (!menu) return undefined;
    const close = () => setMenu(null);
    const onKey = (e) => { if (e.key === "Escape") close(); };
    const onDown = (e) => { if (!e.target.closest?.(".sr-menu, .sr-opt")) close(); };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    return () => {
      window.removeEventListener("keydown", onKey); window.removeEventListener("mousedown", onDown);
      window.removeEventListener("resize", close); window.removeEventListener("scroll", close, true);
    };
  }, [menu]);

  const rows = useMemo(() => {
    const linked = reqs.flatMap((r) => itemsOf(r).map((it, i) => ({
      key: `${r.id}:${i}`, date: r.reqDate, time: r.reqTime || "00:00:00", sid: it.sid, desc: it.name,
      dept: it.cat === "Consultations" ? "Consultation" : it.cat, units: 1, ...itemFlags(r, i, flags), by: r.reqBy || NURSE.name,
    })));
    const seeded = SR_SEED.map((s) => { const o = flags[s.key] || {}; return { ...s, ack: o.ack ?? s.ack, bill: o.bill ?? s.bill, cancel: o.cancel ?? s.cancel }; });
    return [...linked, ...seeded].map((r) => ({ ...r, ts: srTime(r.date, r.time) }));
  }, [reqs, flags]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = rows.filter((r) => {
      if (q && !`${r.desc} ${r.sid} ${r.dept} ${r.by}`.toLowerCase().includes(q)) return false;
      if (filter === "ack") return r.ack;
      if (filter === "noack") return !r.ack && !r.cancel;
      if (filter === "bill") return r.bill;
      if (filter === "nobill") return !r.bill && !r.cancel;
      if (filter === "cancel") return r.cancel;
      return true;
    });
    return [...list].sort((a, b) => {
      const x = a[sort.k], y = b[sort.k];
      const c = typeof x === "string" ? x.localeCompare(y) : Number(x) - Number(y);
      return c * sort.dir;
    });
  }, [rows, query, filter, sort]);

  const pages = Math.max(1, Math.ceil(shown.length / SR_PAGE));
  const cur = Math.min(page, pages);
  const start = (cur - 1) * SR_PAGE;
  const slice = shown.slice(start, start + SR_PAGE);

  const setFlag = (key, patch, msg) => {
    const next = { ...flags, [key]: { ...flags[key], ...patch } };
    setFlags(next);
    try { localStorage.setItem(SR_FLAGS_KEY(patient.id), JSON.stringify(next)); } catch { /* storage unavailable */ }
    setMenu(null);
    toast(msg);
  };
  const sortBy = (k) => { setSort((s) => (s.k === k ? { k, dir: -s.dir } : { k, dir: 1 })); setPage(1); };
  const openMenu = (key) => (e) => {
    if (menu && menu.key === key) { setMenu(null); return; }
    const b = e.currentTarget.getBoundingClientRect();
    /* open upwards when there is no room below the button */
    const top = b.bottom + 4 + 112 > window.innerHeight ? b.top - 4 - 108 : b.bottom + 4;
    setMenu({ key, top, left: Math.max(8, b.right - 168) });
  };
  const menuRow = menu && rows.find((r) => r.key === menu.key);

  const mark = (on) => (on ? <Check size={15} strokeWidth={3} className="sr-yes" aria-label="Yes" /> : <X size={14} strokeWidth={3} className="sr-no" aria-label="No" />);
  const pageNums = Array.from({ length: pages }, (_, i) => i + 1);

  return (
    <div className="sr">
      <section className="sr-card" aria-label="Internal services">
        <div className="sr-head">
          <span className="sr-head-ic"><Building2 size={16} strokeWidth={1.8} /></span>
          <h2>Internal Services (In-House)</h2>
          <div className="sr-tools">
            <span className="sr-search">
              <input className="inv-f" placeholder="Search service..." value={query} aria-label="Search service" onChange={(e) => { setQuery(e.target.value); setPage(1); }} />
              <Search size={14} />
            </span>
            <button type="button" className={showFilter || filter !== "all" ? "sr-filter on" : "sr-filter"} aria-label="Filter" aria-pressed={showFilter} onClick={() => setShowFilter(!showFilter)}><Funnel size={14} /></button>
          </div>
        </div>

        {showFilter && (
          <div className="sr-filters">
            <div className="inv-fld">
              <label htmlFor="sr-st">Show</label>
              <select id="sr-st" className="inv-f inv-sel" value={filter} onChange={(e) => { setFilter(e.target.value); setPage(1); }}>
                {SR_FILTERS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <button type="button" className="sr-clear" onClick={() => { setFilter("all"); setQuery(""); setPage(1); }}>Clear</button>
          </div>
        )}

        <div className="ncp-table-card sr-table-card">
          <div className="ncp-scroll">
            <table className="ncp-table sr-table">
              <colgroup>{SR_COLS.map((c) => <col key={c.k} style={{ width: c.w }} />)}</colgroup>
              <thead>
                <tr>
                  {SR_COLS.map((c) => (
                    <th key={c.k} className={`${c.c ? "sr-c" : ""}${c.plain ? " sr-plain" : ""}`} aria-sort={sort.k === c.k ? (sort.dir === 1 ? "ascending" : "descending") : undefined}>
                      {c.plain ? c.label : (
                        <button type="button" className={sort.k === c.k ? "sr-sort on" : "sr-sort"} onClick={() => sortBy(c.k)}>{c.label}<ArrowUpDown size={11} /></button>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {slice.map((r) => (
                  <tr key={r.key} className={r.cancel ? "sr-cancelled" : ""}>
                    <td>{r.date} {r.time}</td><td>{r.sid}</td><td>{r.desc}</td><td>{r.dept}</td>
                    <td className="sr-c">{r.units}</td><td className="sr-c">{mark(r.req)}</td><td className="sr-c">{mark(r.ack)}</td>
                    <td className="sr-c">{mark(r.cancel)}</td><td className="sr-c">{mark(r.bill)}</td><td>{r.by}</td>
                    <td className="sr-c">
                      <button type="button" className="sr-opt" aria-label={`Options for ${r.desc}`} aria-haspopup="menu" aria-expanded={menu?.key === r.key} onClick={openMenu(r.key)}><EllipsisVertical size={16} /></button>
                    </td>
                  </tr>
                ))}
                {!slice.length && <tr className="inv-empty"><td colSpan={SR_COLS.length}>No services found.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        <div className="sr-foot">
          <span>{shown.length ? `Showing ${start + 1} to ${start + slice.length} of ${shown.length} entries` : "Showing 0 entries"}</span>
          <div className="sr-pager" role="navigation" aria-label="Pagination">
            <button type="button" aria-label="Previous page" disabled={cur === 1} onClick={() => setPage(cur - 1)}><ChevronLeft size={14} /></button>
            {pageNums.map((n) => <button key={n} type="button" className={n === cur ? "on" : ""} aria-current={n === cur ? "page" : undefined} onClick={() => setPage(n)}>{n}</button>)}
            <button type="button" aria-label="Next page" disabled={cur === pages} onClick={() => setPage(cur + 1)}><ChevronRight size={14} /></button>
          </div>
        </div>
      </section>

      {menu && menuRow && createPortal(
        <div className="sr-menu" role="menu" style={{ top: menu.top, left: menu.left }}>
          <button type="button" role="menuitem" disabled={menuRow.ack || menuRow.cancel} onClick={() => setFlag(menuRow.key, { ack: true }, "Service acknowledged")}><Check size={13} /> Acknowledge</button>
          <button type="button" role="menuitem" disabled={menuRow.bill || menuRow.cancel} onClick={() => setFlag(menuRow.key, { ack: true, bill: true }, "Service marked as billed")}><CreditCard size={13} /> Mark as billed</button>
          <button type="button" role="menuitem" className="danger" disabled={menuRow.ack || menuRow.bill || menuRow.cancel} onClick={() => setFlag(menuRow.key, { cancel: true }, "Service cancelled")}><Trash2 size={13} /> Cancel service</button>
        </div>,
        document.body,
      )}
    </div>
  );
}

/* =====================================================================
   SCREEN: Drug Chart  (filters, patient strip, drug chart list, add order, export)
===================================================================== */
const pad2 = (n) => String(n).padStart(2, "0");
const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; };
const addDaysISO = (iso, n) => { const [y, m, d] = iso.split("-").map(Number); const t = new Date(y, m - 1, d + n); return `${t.getFullYear()}-${pad2(t.getMonth() + 1)}-${pad2(t.getDate())}`; };
const dmy = (iso) => (iso ? iso.split("-").reverse().join("/") : "-");
const t12 = (t) => { const [h, m] = t.split(":").map(Number); return `${pad2(h % 12 || 12)}:${pad2(m)} ${h < 12 ? "AM" : "PM"}`; };

const DRUG_TYPES = ["Medicine", "Injection", "Fluid", "Test"];
const DRUG_TYPE_CLASS = { Medicine: "med", Injection: "inj", Fluid: "fld", Test: "tst" };
const DRUG_ROUTES = ["Tablet (Oral)", "Syrup (Oral)", "Injection (IV)", "Injection (IM)", "IV Fluid", "Blood", "Topical"];
const DRUG_ROUTE_BY_TYPE = { Medicine: "Tablet (Oral)", Injection: "Injection (IV)", Fluid: "IV Fluid", Test: "Blood" };
const DRUG_FREQS = ["OD", "BD", "TDS", "QID", "1-1-1", "When Required", "Once"];
const DRUG_STATUSES = ["Active", "Completed"];

/* demo orders shown for every patient until the nurse changes them; dates count back from today */
const drugSeed = (patient) => {
  const t = todayISO();
  return [
    ["Paracetamol 650mg", "Medicine", "Tablet (Oral)", "650 mg", "1-1-1", -5, "09:00", -2, "09:00", 3, "Active"],
    ["Ceftriaxone 1gm", "Injection", "Injection (IV)", "1 gm", "BD", -5, "10:00", -2, "10:00", 3, "Active"],
    ["Pantoprazole 40mg", "Medicine", "Injection (IV)", "40 mg", "OD", -5, "09:00", -2, "09:00", 3, "Active"],
    ["Diclofenac 75mg", "Medicine", "Tablet (Oral)", "75 mg", "OD", -4, "09:00", -1, "09:00", 4, "Active"],
    ["Normal Saline", "Fluid", "IV Fluid", "500 ml", "When Required", -5, "09:00", 0, "09:00", 5, "Active"],
    ["Vitamin B Complex", "Medicine", "Tablet (Oral)", "1 Tab", "OD", -5, "09:00", 0, "09:00", 5, "Active"],
    ["Blood Sugar (Fasting)", "Test", "Blood", "–", "Once", -5, "07:00", -5, "07:00", 1, "Completed"],
    ["CBC (Complete Blood Count)", "Test", "Blood", "–", "Once", -4, "07:30", -4, "07:30", 1, "Completed"],
  ].map(([name, type, route, dose, freq, so, st, eo, et, days, status], i) => ({
    id: `d${i + 1}`, name, type, route, dose, freq, sd: addDaysISO(t, so), st, ed: addDaysISO(t, eo), et, days, status, by: patient.doctor,
  }));
};
const blankDrug = (patient) => ({ name: "", type: "Medicine", route: "Tablet (Oral)", dose: "", freq: "OD", sd: todayISO(), st: nowHHMM(), days: "3", by: patient.doctor });
const csvCell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;

function DrugChart({ patient }) {
  const { patients, toast } = useNurse();
  const initial = () => ({ from: addDaysISO(todayISO(), -5), to: todayISO(), pid: patient.id, doctor: patient.doctor, ward: "", status: "" });
  const [draft, setDraft] = useState(initial);
  const [applied, setApplied] = useState(initial);
  const [orders, setOrders] = useState([]);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(() => blankDrug(patient));
  const [errors, setErrors] = useState({});

  const cur = patients.find((p) => p.id === applied.pid) || patient;
  const storeKey = `bl-drugchart-${cur.id}`;
  const doctors = useMemo(() => Array.from(new Set(patients.map((p) => p.doctor).filter(Boolean))), [patients]);
  const wards = useMemo(() => Array.from(new Set(patients.map((p) => p.ward).filter(Boolean))), [patients]);
  const patientOptions = patients.filter((p) => !draft.ward || p.ward === draft.ward || p.id === draft.pid);

  /* a different patient opened from the list starts a fresh view */
  useEffect(() => {
    const f = { from: addDaysISO(todayISO(), -5), to: todayISO(), pid: patient.id, doctor: patient.doctor, ward: "", status: "" };
    setDraft(f); setApplied(f); setAdding(false); setErrors({});
  }, [patient]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storeKey) || "null");
      setOrders(Array.isArray(saved) && saved.length ? saved : drugSeed(cur));
    } catch { setOrders(drugSeed(cur)); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeKey]);

  const persist = (next) => {
    setOrders(next);
    try { localStorage.setItem(storeKey, JSON.stringify(next)); } catch { /* storage unavailable */ }
  };

  const setD = (k) => (e) => setDraft((d) => ({ ...d, [k]: e.target.value }));
  const pickWard = (e) => {
    const ward = e.target.value;
    setDraft((d) => {
      const first = ward ? patients.find((p) => p.ward === ward) : null;
      const keep = !ward || patients.find((p) => p.id === d.pid)?.ward === ward;
      return keep || !first ? { ...d, ward } : { ...d, ward, pid: first.id, doctor: first.doctor };
    });
  };
  const pickPatient = (e) => {
    const p = patients.find((x) => x.id === e.target.value);
    setDraft((d) => ({ ...d, pid: e.target.value, doctor: p ? p.doctor : "" }));
  };
  const search = () => {
    if (draft.from && draft.to && draft.from > draft.to) { toast("From Date is after To Date", "error"); return; }
    setApplied(draft); setAdding(false);
  };

  const visible = orders.filter((o) => (
    (!applied.from || o.sd >= applied.from) && (!applied.to || o.sd <= applied.to)
    && (!applied.doctor || o.by === applied.doctor) && (!applied.status || o.status === applied.status)
  ));

  const setF = (k) => (e) => {
    const v = e.target.value;
    setForm((f) => (k === "type" ? { ...f, type: v, route: DRUG_ROUTE_BY_TYPE[v], dose: v === "Test" ? "" : f.dose } : { ...f, [k]: v }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: "" }));
  };
  const openAdd = () => { setForm(blankDrug(cur)); setErrors({}); setAdding(true); };

  const saveOrder = () => {
    const err = {};
    if (!form.name.trim()) err.name = "Medication / test name is required";
    if (!form.sd) err.sd = "Start date is required";
    if (!form.st) err.st = "Start time is required";
    const days = Number(form.days);
    if (!Number.isInteger(days) || days < 1 || days > 90) err.days = "Duration: 1–90 days";
    setErrors(err);
    if (Object.keys(err).length) return;
    const once = form.freq === "Once";
    const entry = {
      id: `d${Date.now()}`, name: form.name.trim(), type: form.type, route: form.route, dose: form.dose.trim() || "–", freq: form.freq,
      sd: form.sd, st: form.st, ed: once ? form.sd : addDaysISO(form.sd, days), et: form.st, days: once ? 1 : days, status: "Active", by: form.by, createdBy: NURSE.name,
    };
    persist([...orders, entry]);
    /* widen the view so the new order is visible */
    const widen = (f) => ({ ...f, from: f.from && f.from < entry.sd ? f.from : entry.sd, to: f.to && f.to > entry.sd ? f.to : entry.sd, doctor: f.doctor && f.doctor !== entry.by ? "" : f.doctor, status: "" });
    setDraft(widen); setApplied(widen);
    setAdding(false);
    toast("Drug order added");
  };

  const toggleStatus = (id) => {
    const o = orders.find((x) => x.id === id);
    if (!o) return;
    const status = o.status === "Active" ? "Completed" : "Active";
    persist(orders.map((x) => (x.id === id ? { ...x, status } : x)));
    toast(`${o.name} marked ${status.toLowerCase()}`);
  };

  const exportCsv = () => {
    if (!visible.length) { toast("Nothing to export", "error"); return; }
    const head = ["S.No", "Medication / Test Name", "Type", "Form / Route", "Dose", "Frequency", "Start Date / Time", "End Date / Time", "Duration", "Prescribed By", "Status"];
    const lines = visible.map((o, i) => [i + 1, o.name, o.type, o.route, o.dose, o.freq, `${dmy(o.sd)} ${t12(o.st)}`, `${dmy(o.ed)} ${t12(o.et)}`, `${o.days} ${o.days === 1 ? "Day" : "Days"}`, o.by, o.status]);
    const csv = [head, ...lines].map((r) => r.map(csvCell).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([`﻿${csv}`], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = `drug-chart-${cur.name.replace(/\s+/g, "-").toLowerCase()}-${todayISO()}.csv`;
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    toast("Drug chart exported");
  };

  const initials = cur.name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div className="dc">
      <div className="dc-title">
        <div>
          <h1>Drug Chart</h1>
          <p>View and manage patient drug charts and medication orders</p>
        </div>
      </div>

      <section className="dc-filter" aria-label="Drug chart filters">
        <div className="dc-fld"><label htmlFor="dc-from">From Date</label><input id="dc-from" type="date" className="inv-f" value={draft.from} onChange={setD("from")} /></div>
        <div className="dc-fld"><label htmlFor="dc-to">To Date</label><input id="dc-to" type="date" className="inv-f" value={draft.to} onChange={setD("to")} /></div>
        <div className="dc-fld"><label htmlFor="dc-pt">Patient Name</label>
          <select id="dc-pt" className="inv-f inv-sel" value={draft.pid} onChange={pickPatient}>{patientOptions.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
        </div>
        <div className="dc-fld"><label htmlFor="dc-doc">Doctor</label>
          <select id="dc-doc" className="inv-f inv-sel" value={draft.doctor} onChange={setD("doctor")}><option value="">All Doctors</option>{doctors.map((d) => <option key={d}>{d}</option>)}</select>
        </div>
        <div className="dc-fld"><label htmlFor="dc-ward">Ward</label>
          <select id="dc-ward" className="inv-f inv-sel" value={draft.ward} onChange={pickWard}><option value="">Select Ward</option>{wards.map((w) => <option key={w} value={w}>{fullWard(w)}</option>)}</select>
        </div>
        <div className="dc-fld"><label htmlFor="dc-st">Status</label>
          <select id="dc-st" className="inv-f inv-sel" value={draft.status} onChange={setD("status")}><option value="">Select Status</option>{DRUG_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        </div>
        <button type="button" className="nd-btn primary dc-search" onClick={search}><Search size={14} /> Search</button>
      </section>

      <section className="dc-pt" aria-label="Patient summary">
        <span className="dc-avatar" aria-hidden="true">{initials}</span>
        <div className="dc-pt-main">
          <b>{cur.gender === "F" ? "Mrs." : "Mr."} {cur.name}</b>
          <span>{cur.age} Y / {cur.gender}</span>
          <span className="dc-phone"><Phone size={11} />{detailsFor(cur).phone}</span>
        </div>
        <div className="dc-pt-col"><small>UHID / Encounter No</small><b>1234-{Number(cur.bed) - 100} / {encounterOf(cur)}</b></div>
        <div className="dc-pt-col"><small>Ward / Bed</small><b>{fullWard(cur.ward)} / {cur.room || "-"} / {cur.bed}</b></div>
        <div className="dc-pt-col"><small>Doctor</small><b>{cur.doctor}</b><span>Consultant</span></div>
        <div className="dc-pt-col"><small>Date Range</small><b>{dmy(applied.from)} - {dmy(applied.to)}</b></div>
      </section>

      <section className="dc-list" aria-label="Drug chart list">
        <header className="dc-list-head">
          <span className="cc-details-ic"><FileText size={15} strokeWidth={1.8} /></span>
          <h2>Drug Chart List</h2>
          <div className="dc-list-tools">
            <button type="button" className="dc-tool" onClick={exportCsv}><Download size={13} /> Export</button>
            <button type="button" className="dc-tool solid" onClick={adding ? () => setAdding(false) : openAdd} aria-expanded={adding}>{adding ? <X size={13} /> : <Plus size={13} />} {adding ? "Close" : "Add Order"}</button>
          </div>
        </header>

        {adding && (
          <div className="dc-form" role="group" aria-label="Add drug order">
            <div className="inv-fld dc-wide"><label htmlFor="dcf-name">Medication / Test Name</label>
              <input id="dcf-name" className="inv-f" value={form.name} onChange={setF("name")} aria-invalid={!!errors.name} placeholder="e.g. Paracetamol 650mg" />
              {errors.name && <span className="cc-err" role="alert">{errors.name}</span>}
            </div>
            <div className="inv-fld"><label htmlFor="dcf-type">Type</label>
              <select id="dcf-type" className="inv-f inv-sel" value={form.type} onChange={setF("type")}>{DRUG_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
            </div>
            <div className="inv-fld"><label htmlFor="dcf-route">Form / Route</label>
              <select id="dcf-route" className="inv-f inv-sel" value={form.route} onChange={setF("route")}>{DRUG_ROUTES.map((t) => <option key={t}>{t}</option>)}</select>
            </div>
            <div className="inv-fld"><label htmlFor="dcf-dose">Dose</label>
              <input id="dcf-dose" className="inv-f" value={form.dose} onChange={setF("dose")} placeholder={form.type === "Test" ? "–" : "e.g. 650 mg"} />
            </div>
            <div className="inv-fld"><label htmlFor="dcf-freq">Frequency</label>
              <select id="dcf-freq" className="inv-f inv-sel" value={form.freq} onChange={setF("freq")}>{DRUG_FREQS.map((t) => <option key={t}>{t}</option>)}</select>
            </div>
            <div className="inv-fld"><label htmlFor="dcf-sd">Start Date</label>
              <input id="dcf-sd" type="date" className="inv-f" value={form.sd} onChange={setF("sd")} aria-invalid={!!errors.sd} />
              {errors.sd && <span className="cc-err" role="alert">{errors.sd}</span>}
            </div>
            <div className="inv-fld"><label htmlFor="dcf-st">Start Time</label>
              <input id="dcf-st" type="time" className="inv-f" value={form.st} onChange={setF("st")} aria-invalid={!!errors.st} />
              {errors.st && <span className="cc-err" role="alert">{errors.st}</span>}
            </div>
            <div className="inv-fld"><label htmlFor="dcf-days">Duration (days)</label>
              <input id="dcf-days" type="number" min="1" max="90" className="inv-f" value={form.days} disabled={form.freq === "Once"} onChange={setF("days")} aria-invalid={!!errors.days} />
              {errors.days && <span className="cc-err" role="alert">{errors.days}</span>}
            </div>
            <div className="inv-fld"><label htmlFor="dcf-by">Prescribed By</label>
              <select id="dcf-by" className="inv-f inv-sel" value={form.by} onChange={setF("by")}>{doctors.map((d) => <option key={d}>{d}</option>)}</select>
            </div>
            <div className="dc-form-actions">
              <button type="button" className="nd-btn ghost cc-save" onClick={() => setAdding(false)}>Cancel</button>
              <button type="button" className="nd-btn primary cc-save" onClick={saveOrder}><Save size={15} /> Save</button>
            </div>
          </div>
        )}

        <div className="ncp-table-card dc-table-card">
          <div className="ncp-scroll">
            <table className="ncp-table dc-table">
              <colgroup>
                <col style={{ width: "4.5%" }} /><col style={{ width: "15%" }} /><col style={{ width: "8%" }} /><col style={{ width: "10%" }} /><col style={{ width: "7%" }} /><col style={{ width: "8.5%" }} />
                <col style={{ width: "10%" }} /><col style={{ width: "10%" }} /><col style={{ width: "7%" }} /><col style={{ width: "12%" }} /><col style={{ width: "8%" }} />
              </colgroup>
              <thead>
                <tr><th>S.No</th><th className="dc-l">Medication / Test Name</th><th>Type</th><th>Form / Route</th><th>Dose</th><th>Frequency</th><th>Start Date / Time</th><th>End Date / Time</th><th>Duration</th><th>Prescribed By</th><th>Status</th></tr>
              </thead>
              <tbody>
                {visible.map((o, i) => (
                  <tr key={o.id} title={o.createdBy ? `Created by ${o.createdBy}` : undefined}>
                    <td>{i + 1}</td><td className="dc-l">{o.name}</td>
                    <td><span className={`dc-type ${DRUG_TYPE_CLASS[o.type] || "med"}`}>{o.type}</span></td>
                    <td>{o.route}</td><td>{o.dose}</td><td>{o.freq}</td>
                    <td><span className="dc-dt">{dmy(o.sd)}</span><span className="dc-dt">{t12(o.st)}</span></td>
                    <td><span className="dc-dt">{dmy(o.ed)}</span><span className="dc-dt">{t12(o.et)}</span></td>
                    <td>{o.days} {o.days === 1 ? "Day" : "Days"}</td><td>{o.by}</td>
                    <td><button type="button" className="inv-pill done dc-status" title={`Click to mark ${o.status === "Active" ? "completed" : "active"}`} onClick={() => toggleStatus(o.id)}>{o.status}</button></td>
                  </tr>
                ))}
                {!visible.length && <tr className="dc-empty"><td colSpan={11}>No drug orders found for the selected filters.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}

/* =====================================================================
   SHARED helpers for the three form screens below (GRBS Chart, Intravenous Fluid, Blood Transfusion)
===================================================================== */
const STAFF = Array.from(new Set([NURSE.name, "Anitha M", "Aritha M", "Parameswari", "M. Subha Malini"]));
const readJSON = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key) || "null"); return v ?? fallback; } catch { return fallback; } };
const writeJSON = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ } };
const useDoctors = () => {
  const { patients } = useNurse();
  return useMemo(() => Array.from(new Set(patients.map((p) => p.doctor).filter(Boolean))), [patients]);
};

function Fld({ id, label, req, err, className = "", children }) {
  return (
    <div className={`fx-fld ${className}`}>
      <label htmlFor={id}>{label}{req && <i className="fx-req"> *</i>}</label>
      {children}
      {err && <span className="cc-err" role="alert">{err}</span>}
    </div>
  );
}

function Sel({ id, value, onChange, options, ph, invalid }) {
  return (
    <select id={id} className="inv-f inv-sel" value={value} onChange={onChange} aria-invalid={invalid || undefined}>
      <option value="">{ph}</option>
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>
  );
}

/* =====================================================================
   SCREEN: GRBS Chart  (Blood Glucose Report: saved readings + one entry row)
===================================================================== */
const GRBS_ORDERS = ["Insulin Regular 4 units", "Insulin Regular 6 units", "Insulin Regular 8 units", "Inj. Dextrose 25% 50 ml", "Oral glucose 15 g"];
const blankGrbs = () => ({ d: todayISO(), t: nowHHMM(), v: "", order: "", by: "", at: "", adm: "" });

function GrbsChart({ patient }) {
  const { toast } = useNurse();
  const doctors = useDoctors();
  const storeKey = `bl-grbs-${patient.id}`;
  const [rows, setRows] = useState([]);
  const [f, setF] = useState(blankGrbs);
  const [errors, setErrors] = useState({});

  useEffect(() => { setRows(readJSON(storeKey, [])); setF(blankGrbs()); setErrors({}); }, [storeKey]);

  const set = (k) => (e) => {
    setF((x) => ({ ...x, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: "" }));
  };

  const save = () => {
    const err = {};
    if (!f.d) err.d = "Required";
    if (!f.t) err.t = "Required";
    const n = Number(f.v);
    if (f.v === "") err.v = "Enter a value";
    else if (!Number.isFinite(n) || n < 20 || n > 600) err.v = "Valid range: 20–600 mg/dL";
    if (f.order && !f.by) err.by = "Select prescriber";
    if (f.at && !f.adm) err.adm = "Select nurse";
    if (f.adm && !f.at) err.at = "Enter time";
    setErrors(err);
    if (Object.keys(err).length) return;
    const next = [...rows, { id: `g${Date.now()}`, d: f.d, t: f.t, v: n, order: f.order, by: f.by, at: f.at, adm: f.adm, createdBy: NURSE.name }];
    setRows(next);
    writeJSON(storeKey, next);
    setF(blankGrbs());
    toast("Blood glucose saved");
  };

  return (
    <div className="fx">
      <section className="fx-card" aria-label="Blood glucose report">
        <header className="fx-top">
          <span className="cc-details-ic"><FileText size={15} strokeWidth={1.8} /></span>
          <div><h2>Blood Glucose Report</h2><p>Enter and manage patient blood glucose values</p></div>
        </header>

        <div className="ncp-table-card fx-inner">
          <div className="ncp-scroll">
            <table className="ncp-table gr-table">
              <colgroup>
                <col style={{ width: "5%" }} /><col style={{ width: "12%" }} /><col style={{ width: "10%" }} /><col style={{ width: "19%" }} />
                <col style={{ width: "15%" }} /><col style={{ width: "13%" }} /><col style={{ width: "13%" }} /><col style={{ width: "13%" }} />
              </colgroup>
              <thead>
                <tr><th>S No</th><th>Date</th><th>Time</th><th>Blood Glucose Value (mg/dL)</th><th>Medication Order</th><th>Prescribed By</th><th>Administered Time</th><th>Administered By</th></tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={r.id} title={r.createdBy ? `Created by ${r.createdBy}` : undefined}>
                    <td>{i + 1}</td><td>{dmy(r.d)}</td><td>{t12(r.t)}</td><td>{r.v} mg/dL</td><td>{r.order || "-"}</td><td>{r.by || "-"}</td><td>{r.at ? t12(r.at) : "-"}</td><td>{r.adm || "-"}</td>
                  </tr>
                ))}
                <tr className="gr-entry">
                  <td>{rows.length + 1}</td>
                  <td>
                    <input type="date" className="inv-f" value={f.d} onChange={set("d")} aria-label="Date" aria-invalid={!!errors.d || undefined} />
                    {errors.d && <span className="cc-err" role="alert">{errors.d}</span>}
                  </td>
                  <td>
                    <input type="time" className="inv-f" value={f.t} onChange={set("t")} aria-label="Time" aria-invalid={!!errors.t || undefined} />
                    {errors.t && <span className="cc-err" role="alert">{errors.t}</span>}
                  </td>
                  <td>
                    <label className="gr-vlabel" htmlFor="gr-v">Blood Sugar value</label>
                    <div className="gr-vrow">
                      <input id="gr-v" type="number" className="inv-f" value={f.v} onChange={set("v")} aria-invalid={!!errors.v || undefined} />
                      <span className="gr-unit">mg/dL</span>
                    </div>
                    {errors.v && <span className="cc-err" role="alert">{errors.v}</span>}
                  </td>
                  <td><Sel value={f.order} onChange={set("order")} options={GRBS_ORDERS} ph="Select" /></td>
                  <td>
                    <Sel value={f.by} onChange={set("by")} options={doctors} ph="Select" invalid={!!errors.by} />
                    {errors.by && <span className="cc-err" role="alert">{errors.by}</span>}
                  </td>
                  <td>
                    <input type="time" className="inv-f" value={f.at} onChange={set("at")} aria-label="Administered time" aria-invalid={!!errors.at || undefined} />
                    {errors.at && <span className="cc-err" role="alert">{errors.at}</span>}
                  </td>
                  <td>
                    <Sel value={f.adm} onChange={set("adm")} options={STAFF} ph="Select" invalid={!!errors.adm} />
                    {errors.adm && <span className="cc-err" role="alert">{errors.adm}</span>}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="cc-actions fx-save">
          <button type="button" className="nd-btn primary cc-save" onClick={save}><Save size={15} /> Save</button>
        </div>
      </section>
    </div>
  );
}

/* =====================================================================
   SCREEN: Intravenous Fluid  (start date, F/P push, volume, duration, additives, dose)
===================================================================== */
const blankIv = () => ({ sd: todayISO(), fp: false, vol: "", dur: "", add: "", dose: "" });

function IntravenousFluid({ patient, onExit }) {
  const { toast } = useNurse();
  const storeKey = `bl-ivfluid-${patient.id}`;
  const [rows, setRows] = useState([]);
  const [f, setF] = useState(blankIv);
  const [errors, setErrors] = useState({});

  useEffect(() => { setRows(readJSON(storeKey, [])); setF(blankIv()); setErrors({}); }, [storeKey]);

  const set = (k) => (e) => {
    setF((x) => ({ ...x, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: "" }));
  };

  const add = () => {
    const err = {};
    if (!f.sd) err.sd = "Required";
    const vol = Number(f.vol), dur = Number(f.dur), dose = Number(f.dose);
    if (f.vol === "") err.vol = "Enter volume"; else if (!Number.isFinite(vol) || vol < 1 || vol > 5000) err.vol = "1–5000 mL";
    if (f.dur === "") err.dur = "Enter duration"; else if (!Number.isFinite(dur) || dur < 0.1 || dur > 72) err.dur = "0.1–72 hr";
    if (f.dose !== "" && (!Number.isFinite(dose) || dose <= 0 || dose > 100000)) err.dose = "Enter a valid dose";
    setErrors(err);
    if (Object.keys(err).length) return;
    const entry = { id: `v${Date.now()}`, sd: f.sd, st: nowHHMM(), fp: f.fp, vol, dur, add: f.add.trim(), dose: f.dose === "" ? "" : dose, by: NURSE.name };
    const next = [...rows, entry];
    setRows(next);
    writeJSON(storeKey, next);
    setF(blankIv());
    toast("Intravenous fluid added");
  };

  const remove = (id) => {
    const next = rows.filter((r) => r.id !== id);
    setRows(next);
    writeJSON(storeKey, next);
    toast("Intravenous fluid removed");
  };

  const exit = () => { setF(blankIv()); setErrors({}); onExit(); };
  const inv = (k) => (errors[k] ? true : undefined);

  return (
    <div className="fx">
      <section className="fx-card" aria-label="Intravenous fluid">
        <header className="fx-top fx-bar-head">
          <h2 className="fx-bar">Intravenous Fluid</h2>
          <button type="button" className="fx-exit" onClick={exit}><CircleX size={14} /> Cancel / Exit</button>
        </header>

        <div className="iv-form">
          <Fld id="iv-sd" label="Start Date" err={errors.sd}>
            <input id="iv-sd" type="date" className="inv-f" value={f.sd} onChange={set("sd")} aria-invalid={inv("sd")} />
          </Fld>
          <div className="fx-fld iv-fp">
            <label htmlFor="iv-fp">F / P Push</label>
            <input id="iv-fp" type="checkbox" className="inv-tick" checked={f.fp} onChange={set("fp")} />
          </div>
          <Fld id="iv-vol" label="Volume" err={errors.vol}>
            <span className="fx-suffix"><input id="iv-vol" type="number" step="any" className="inv-f" value={f.vol} onChange={set("vol")} aria-invalid={inv("vol")} /><i>mL</i></span>
          </Fld>
          <Fld id="iv-dur" label="Duration" err={errors.dur}>
            <span className="fx-suffix"><input id="iv-dur" type="number" step="any" className="inv-f" value={f.dur} onChange={set("dur")} aria-invalid={inv("dur")} /><i>hr</i></span>
          </Fld>
          <Fld id="iv-add" label="Additives">
            <input id="iv-add" className="inv-f" value={f.add} onChange={set("add")} />
          </Fld>
          <Fld id="iv-dose" label="Dose" err={errors.dose}>
            <span className="fx-suffix"><input id="iv-dose" type="number" step="any" className="inv-f" value={f.dose} onChange={set("dose")} aria-invalid={inv("dose")} /><i>mg</i></span>
          </Fld>
        </div>
        <div className="fx-add">
          <button type="button" className="nd-btn primary fx-addbtn" onClick={add}><Plus size={14} /> Add</button>
        </div>
      </section>

      {rows.length > 0 && (
        <section className="fx-card" aria-label="Intravenous fluids added">
          <header className="fx-top">
            <span className="cc-details-ic"><FileText size={15} strokeWidth={1.8} /></span>
            <div><h2>Intravenous Fluids Added</h2></div>
          </header>
          <div className="ncp-table-card fx-inner">
            <div className="ncp-scroll">
              <table className="ncp-table iv-table">
                <colgroup>
                  <col style={{ width: "6%" }} /><col style={{ width: "15%" }} /><col style={{ width: "9%" }} /><col style={{ width: "12%" }} /><col style={{ width: "11%" }} />
                  <col style={{ width: "19%" }} /><col style={{ width: "10%" }} /><col style={{ width: "10%" }} /><col style={{ width: "8%" }} />
                </colgroup>
                <thead>
                  <tr><th>S No</th><th>Start Date / Time</th><th>F / P Push</th><th>Volume</th><th>Duration</th><th>Additives</th><th>Dose</th><th>Created By</th><th className="inv-c">Remove</th></tr>
                </thead>
                <tbody>
                  {rows.map((r, i) => (
                    <tr key={r.id}>
                      <td>{i + 1}</td><td>{dmy(r.sd)} {t12(r.st)}</td><td>{r.fp ? "Yes" : "No"}</td><td>{r.vol} mL</td><td>{r.dur} hr</td>
                      <td>{r.add || "-"}</td><td>{r.dose === "" ? "-" : `${r.dose} mg`}</td><td>{r.by}</td>
                      <td className="inv-c"><button type="button" className="inv-cancel" aria-label={`Remove entry ${i + 1}`} onClick={() => remove(r.id)}><Trash2 size={13} /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

/* =====================================================================
   SCREEN: Blood Transfusion  (details, pre-transfusion vitals, monitoring, outcome, nursing notes)
===================================================================== */
const BT_TIMES = ["15 min", "30 min", "1 Hour", "2 Hour", "4 Hour", "Completion"];
const BT_INDICATIONS = ["Anaemia", "Acute blood loss", "Pre-operative", "Thrombocytopenia", "Coagulopathy", "Post-partum haemorrhage", "Other"];
const BT_COMPONENTS = ["Packed Red Cells (PRBC)", "Whole Blood", "Platelet Concentrate", "Fresh Frozen Plasma (FFP)", "Cryoprecipitate"];
const BT_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const BT_DONORS = ["Voluntary", "Replacement", "Autologous"];
const BT_UNITS = ["1", "2", "3", "4"];
const BT_REACTIONS = ["None", "Febrile non-haemolytic", "Allergic / urticarial", "Haemolytic", "Anaphylaxis", "Other"];
const BT_OUTCOMES = ["Completed without reaction", "Completed with reaction", "Stopped midway", "Discontinued"];
const BT_RULES = { pulse: [20, 250], temp: [90, 110], spo2: [50, 100] };
const blankMon = () => ({ bp: "", pulse: "", temp: "", spo2: "", rem: "" });
const blankBt = () => ({
  date: todayISO(), time: nowHHMM(), indication: "", component: "", group: "", unit: "", donor: "", cross: "", expiry: "", by: "", verified: "",
  bp: "", pulse: "", temp: "", spo2: "", vremarks: "", mon: BT_TIMES.map(blankMon),
  units: "", doneDate: "", doneTime: "", reaction: "", details: "", action: "", outcome: "", notes: "",
});
const bpBad = (v) => {
  if (v === "") return false;
  const m = v.trim().match(/^(\d{2,3})\/(\d{2,3})$/);
  return !(m && Number(m[1]) >= 50 && Number(m[1]) <= 260 && Number(m[2]) >= 30 && Number(m[2]) <= 160);
};
const vitalBad = (k, v) => {
  if (v === "") return false;
  if (k === "bp") return bpBad(v);
  const [lo, hi] = BT_RULES[k]; const n = Number(v);
  return !Number.isFinite(n) || n < lo || n > hi;
};

function BloodTransfusion({ patient }) {
  const { toast } = useNurse();
  const doctors = useDoctors();
  const storeKey = `bl-transfusion-${patient.id}`;
  const draftKey = `bl-transfusion-draft-${patient.id}`;
  const [records, setRecords] = useState([]);
  const [f, setF] = useState(blankBt);
  const [errors, setErrors] = useState({});
  const [note, setNote] = useState("");

  useEffect(() => {
    setRecords(readJSON(storeKey, []));
    const draft = readJSON(draftKey, null);
    setF(draft ? { ...blankBt(), ...draft } : blankBt());
    setNote(draft ? "Saved draft restored" : "");
    setErrors({});
  }, [storeKey, draftKey]);

  const set = (k) => (e) => {
    setF((x) => ({ ...x, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: "" }));
  };
  const setMon = (i, k) => (e) => {
    const v = e.target.value;
    setF((x) => ({ ...x, mon: x.mon.map((r, j) => (j === i ? { ...r, [k]: v } : r)) }));
    if (errors[`m${i}${k}`]) setErrors((x) => ({ ...x, [`m${i}${k}`]: "" }));
  };
  const bad = (k) => (errors[k] ? true : undefined);

  const validate = () => {
    const err = {};
    [["date", "Required"], ["time", "Required"], ["indication", "Select indication"], ["component", "Select component"], ["group", "Select blood group"],
      ["unit", "Enter unit / bag no."], ["expiry", "Required"], ["by", "Select doctor"], ["verified", "Select staff"]].forEach(([k, m]) => { if (!String(f[k]).trim()) err[k] = m; });
    if (f.expiry && f.date && f.expiry < f.date) err.expiry = "Expires before transfusion date";
    ["bp", "pulse", "temp", "spo2"].forEach((k) => { if (vitalBad(k, f[k])) err[k] = "Check value"; });
    f.mon.forEach((r, i) => ["bp", "pulse", "temp", "spo2"].forEach((k) => { if (vitalBad(k, r[k])) err[`m${i}${k}`] = "Check value"; }));
    if (f.reaction && f.reaction !== "None" && !f.details.trim()) err.details = "Specify the reaction";
    return err;
  };

  const saveDraft = () => {
    writeJSON(draftKey, f);
    setNote("Draft saved");
    toast("Transfusion draft saved");
  };

  const submit = () => {
    const err = validate();
    setErrors(err);
    if (Object.keys(err).length) { setNote(""); return; }
    const entry = { id: `b${Date.now()}`, createdOn: `${todayISO()} ${nowHHMM()}`, createdBy: NURSE.name, status: "Submitted", ...f };
    const next = [...records, entry];
    setRecords(next);
    writeJSON(storeKey, next);
    try { localStorage.removeItem(draftKey); } catch { /* storage unavailable */ }
    setF(blankBt());
    setNote("");
    toast("Blood transfusion submitted");
  };

  /* Cancel drops unsaved edits and goes back to the saved draft (or a blank form) */
  const cancel = () => {
    const draft = readJSON(draftKey, null);
    setF(draft ? { ...blankBt(), ...draft } : blankBt());
    setNote(draft ? "Saved draft restored" : "");
    setErrors({});
  };

  const errCount = Object.values(errors).filter(Boolean).length;
  const mon = (i, k, ph) => (
    <input className="inv-f" value={f.mon[i][k]} onChange={setMon(i, k)} placeholder={ph} aria-label={`${BT_TIMES[i]} ${ph}`} aria-invalid={bad(`m${i}${k}`)} />
  );

  return (
    <div className="bt">
      <div className="bt-grid">
        <div className="bt-col">
          <section className="fx-card" aria-label="Transfusion details">
            <header className="bt-head"><span className="cc-details-ic"><Droplets size={15} strokeWidth={1.8} /></span><h2>1. Transfusion Details</h2></header>
            <div className="bt-two">
              <Fld id="bt-date" label="Transfusion Date & Time" req err={errors.date || errors.time}>
                <div className="bt-pair">
                  <input id="bt-date" type="date" className="inv-f" value={f.date} onChange={set("date")} aria-invalid={bad("date")} />
                  <input type="time" className="inv-f" value={f.time} onChange={set("time")} aria-label="Transfusion time" aria-invalid={bad("time")} />
                </div>
              </Fld>
              <Fld id="bt-ind" label="Indication for Transfusion" req err={errors.indication}>
                <Sel id="bt-ind" value={f.indication} onChange={set("indication")} options={BT_INDICATIONS} ph="Select Indication" invalid={!!errors.indication} />
              </Fld>
              <Fld id="bt-comp" label="Type of Component" req err={errors.component}>
                <Sel id="bt-comp" value={f.component} onChange={set("component")} options={BT_COMPONENTS} ph="Select Component" invalid={!!errors.component} />
              </Fld>
              <Fld id="bt-grp" label="Blood Group" req err={errors.group}>
                <Sel id="bt-grp" value={f.group} onChange={set("group")} options={BT_GROUPS} ph="Select Blood Group" invalid={!!errors.group} />
              </Fld>
              <Fld id="bt-unit" label="Unit / Bag No." req err={errors.unit}>
                <input id="bt-unit" className="inv-f" value={f.unit} onChange={set("unit")} placeholder="Enter Unit / Bag No." aria-invalid={bad("unit")} />
              </Fld>
              <Fld id="bt-donor" label="Donor Type">
                <Sel id="bt-donor" value={f.donor} onChange={set("donor")} options={BT_DONORS} ph="Select Donor Type" />
              </Fld>
              <Fld id="bt-cross" label="Cross Match No.">
                <input id="bt-cross" className="inv-f" value={f.cross} onChange={set("cross")} placeholder="Enter Cross Match No." />
              </Fld>
              <Fld id="bt-exp" label="Expiry Date" req err={errors.expiry}>
                <input id="bt-exp" type="date" className="inv-f" value={f.expiry} onChange={set("expiry")} aria-invalid={bad("expiry")} />
              </Fld>
              <Fld id="bt-by" label="Prescribed By" req err={errors.by}>
                <Sel id="bt-by" value={f.by} onChange={set("by")} options={doctors} ph="Select Doctor" invalid={!!errors.by} />
              </Fld>
              <Fld id="bt-ver" label="Verified By" req err={errors.verified}>
                <Sel id="bt-ver" value={f.verified} onChange={set("verified")} options={STAFF} ph="Select Staff" invalid={!!errors.verified} />
              </Fld>
            </div>
          </section>

          <section className="fx-card" aria-label="Transfusion outcome">
            <header className="bt-head"><span className="cc-details-ic"><ShieldCheck size={15} strokeWidth={1.8} /></span><h2>4. Transfusion Outcome</h2></header>
            <div className="bt-three">
              <Fld id="bt-units" label="Total Units Transfused">
                <Sel id="bt-units" value={f.units} onChange={set("units")} options={BT_UNITS} ph="Select Units" />
              </Fld>
              <Fld id="bt-done" label="Transfusion Completed On">
                <div className="bt-pair">
                  <input id="bt-done" type="date" className="inv-f" value={f.doneDate} onChange={set("doneDate")} />
                  <input type="time" className="inv-f" value={f.doneTime} onChange={set("doneTime")} aria-label="Completed time" />
                </div>
              </Fld>
              <Fld id="bt-react" label="Reaction / Complication">
                <Sel id="bt-react" value={f.reaction} onChange={set("reaction")} options={BT_REACTIONS} ph="Select Reaction" />
              </Fld>
              <Fld id="bt-details" label="If Yes, Specify" err={errors.details}>
                <textarea id="bt-details" className="ncp-textarea bt-ta" rows={2} value={f.details} onChange={set("details")} placeholder="Enter details" aria-invalid={bad("details")} />
              </Fld>
              <Fld id="bt-action" label="Action Taken">
                <textarea id="bt-action" className="ncp-textarea bt-ta" rows={2} value={f.action} onChange={set("action")} placeholder="Enter action taken" />
              </Fld>
              <Fld id="bt-out" label="Outcome">
                <Sel id="bt-out" value={f.outcome} onChange={set("outcome")} options={BT_OUTCOMES} ph="Select Outcome" />
              </Fld>
            </div>
          </section>
        </div>

        <div className="bt-col">
          <section className="fx-card" aria-label="Pre-transfusion vital signs">
            <header className="bt-head"><span className="cc-details-ic"><Activity size={15} strokeWidth={1.8} /></span><h2>2. Pre-Transfusion Vital Signs</h2></header>
            <div className="bt-four">
              <Fld id="bt-bp" label="BP (mmHg)" err={errors.bp}><input id="bt-bp" className="inv-f" value={f.bp} onChange={set("bp")} placeholder="Enter BP" aria-invalid={bad("bp")} /></Fld>
              <Fld id="bt-pulse" label="Pulse (bpm)" err={errors.pulse}><input id="bt-pulse" className="inv-f" inputMode="numeric" value={f.pulse} onChange={set("pulse")} placeholder="Enter Pulse" aria-invalid={bad("pulse")} /></Fld>
              <Fld id="bt-temp" label="Temperature (°F)" err={errors.temp}><input id="bt-temp" className="inv-f" inputMode="decimal" value={f.temp} onChange={set("temp")} placeholder="Enter Temp" aria-invalid={bad("temp")} /></Fld>
              <Fld id="bt-spo2" label="SpO₂ (%)" err={errors.spo2}><input id="bt-spo2" className="inv-f" inputMode="numeric" value={f.spo2} onChange={set("spo2")} placeholder="Enter SpO₂" aria-invalid={bad("spo2")} /></Fld>
            </div>
            <Fld id="bt-vrem" label="Remarks" className="bt-gap">
              <textarea id="bt-vrem" className="ncp-textarea bt-ta" rows={3} value={f.vremarks} onChange={set("vremarks")} placeholder="Enter remarks" />
            </Fld>
          </section>

          <section className="fx-card" aria-label="Transfusion monitoring">
            <header className="bt-head"><span className="cc-details-ic"><ClipboardList size={15} strokeWidth={1.8} /></span><h2>3. Transfusion Monitoring</h2></header>
            <div className="bt-mon-wrap">
              <table className="bt-mon">
                <colgroup><col style={{ width: "14%" }} /><col style={{ width: "17%" }} /><col style={{ width: "17%" }} /><col style={{ width: "17%" }} /><col style={{ width: "17%" }} /><col style={{ width: "18%" }} /></colgroup>
                <thead><tr><th>Time</th><th>BP (mmHg)</th><th>Pulse (bpm)</th><th>Temp (°F)</th><th>SpO₂ (%)</th><th>Remarks</th></tr></thead>
                <tbody>
                  {BT_TIMES.map((t, i) => (
                    <tr key={t}>
                      <th scope="row">{t}</th>
                      <td>{mon(i, "bp", "Enter BP")}</td><td>{mon(i, "pulse", "Enter Pulse")}</td><td>{mon(i, "temp", "Enter Temp")}</td><td>{mon(i, "spo2", "Enter SpO₂")}</td><td>{mon(i, "rem", "Enter remarks")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>

      <section className="fx-card" aria-label="Nursing notes">
        <header className="bt-head"><span className="cc-details-ic"><StickyNote size={15} strokeWidth={1.8} /></span><h2>Nursing Notes</h2></header>
        <div className="bt-notes">
          <textarea id="bt-notes" className="ncp-textarea bt-ta" rows={2} value={f.notes} onChange={set("notes")} placeholder="Enter nursing notes" aria-label="Nursing notes" />
          <div className="bt-actions">
            {errCount > 0 && <span className="cc-err" role="alert">{errCount} field{errCount > 1 ? "s need" : " needs"} attention</span>}
            {!errCount && note && <span className="bt-note">{note}</span>}
            <button type="button" className="bt-btn grey" onClick={cancel}>Cancel</button>
            <button type="button" className="bt-btn grey" onClick={saveDraft}>Save as Draft</button>
            <button type="button" className="bt-btn solid" onClick={submit}>Save & Submit</button>
          </div>
        </div>
      </section>

      {records.length > 0 && (
        <section className="fx-card" aria-label="Transfusion records">
          <header className="bt-head"><span className="cc-details-ic"><FileText size={15} strokeWidth={1.8} /></span><h2>Transfusion Records</h2></header>
          <div className="ncp-table-card fx-inner">
            <div className="ncp-scroll">
              <table className="ncp-table bt-rec">
                <colgroup>
                  <col style={{ width: "5%" }} /><col style={{ width: "14%" }} /><col style={{ width: "17%" }} /><col style={{ width: "8%" }} /><col style={{ width: "11%" }} />
                  <col style={{ width: "13%" }} /><col style={{ width: "13%" }} /><col style={{ width: "10%" }} /><col style={{ width: "9%" }} />
                </colgroup>
                <thead><tr><th>S No</th><th>Date / Time</th><th>Component</th><th>Group</th><th>Unit / Bag No.</th><th>Indication</th><th>Outcome</th><th>Created By</th><th className="inv-c">Status</th></tr></thead>
                <tbody>
                  {records.map((r, i) => (
                    <tr key={r.id}>
                      <td>{i + 1}</td><td>{dmy(r.date)} {t12(r.time)}</td><td>{r.component}</td><td>{r.group}</td><td>{r.unit}</td><td>{r.indication}</td><td>{r.outcome || "-"}</td><td>{r.createdBy}</td>
                      <td className="inv-c"><span className="inv-pill done">{r.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

/* =====================================================================
   SCREEN: Intake / Output Chart  (day table with block totals + one entry row + doctor instructions)
===================================================================== */
const IO_COLS = [9.2, 7.4, 4.2, 6, 6.2, 5.4, 5.4, 5.2, 3.6, 3.6, 3.6, 5.2, 5.2, 4.8, 5.2, 5.8, 5.4, 8.6];
const IO_FLUID_NOS = ["1", "2", "3", "4", "5"];
const IO_FLUID_TYPES = ["NIL", "Normal Saline", "Ringer Lactate", "DNS", "Dextrose 5%"];
const IO_INFUSED = ["NIL", "50", "100", "250", "500", "1000"];
const IO_ALI_TYPES = ["Oral", "RT feed", "PEG feed"];
const IO_VOMIT = ["NIL", "Present"];
const IO_STOOL = ["nil", "passed"];
const IO_NG = ["nil", "Aspirate present"];
const IO_URINE = ["nil", "passed", "Catheter"];
const IO_DRAINS = ["NIL", "Abdominal drain", "Chest tube", "Wound drain"];
const IO_RULES = { t: [90, 110, "Temperature 90-110 °F"], p: [20, 250, "Pulse 20-250"], r: [4, 60, "Resp 4-60"] };
const ioNum = (v) => { const n = parseFloat(v); return Number.isFinite(n) ? n : 0; };
const blankIo = () => ({ d: todayISO(), t: nowHHMM(), fno: "", ftype: "", total: "", infused: "", atype: "", amount: "", T: "", P: "", R: "", vomit: "", stool: "", ng: "", urine: "", dtype: "", damt: "", sign: NURSE.name });
const ioSeed = () => [{ id: "io-seed", seed: true, d: todayISO(), t: "08:19", fno: "1", ftype: "NIL", total: "NIL", infused: "NIL", atype: "Oral", amount: "100", T: "", P: "80", R: "", vomit: "NIL", stool: "passed", ng: "nil", urine: "passed", dtype: "NIL", damt: "0", sign: "Anitha M" }];

function IoGroupHead() {
  return (
    <thead>
      <tr className="io-grp">
        <th rowSpan={3} className="io-c">Date</th><th rowSpan={3} className="io-c">Time</th>
        <th colSpan={6} className="io-c">INTAKE (in ml)</th><th colSpan={3} rowSpan={2} className="io-c">Post Op Obser</th>
        <th colSpan={7} rowSpan={2} className="io-c">OUTPUT (in ml)</th>
      </tr>
      <tr><th colSpan={4} className="io-c">Intravenous</th><th colSpan={2} className="io-c">Alimentary</th></tr>
      <tr>
        <th className="io-c">Fluid No</th><th className="io-c">Type</th><th className="io-c">Total in Bottle/Burette</th><th className="io-c">Infused</th><th className="io-c">Type</th><th className="io-c">Amount</th>
        <th className="io-c">T</th><th className="io-c">P</th><th className="io-c">R</th>
        <th className="io-c">Vomit</th><th className="io-c">Stool</th><th className="io-c">N.G</th><th className="io-c">Urine</th><th className="io-c">Drains Type</th><th className="io-c">Drains Amount</th><th className="io-c">Sign</th>
      </tr>
    </thead>
  );
}

function IoCols() {
  return <colgroup>{IO_COLS.map((w, i) => <col key={i} style={{ width: `${w}%` }} />)}</colgroup>;
}

function IntakeOutput({ patient }) {
  const { toast } = useNurse();
  const storeKey = `bl-intakeoutput-${patient.id}`;
  const noteKey = `bl-intakeoutput-note-${patient.id}`;
  const [rows, setRows] = useState([]);
  const [note, setNote] = useState("");
  const [savedNote, setSavedNote] = useState("");
  const [from, setFrom] = useState(todayISO);
  const [to, setTo] = useState(todayISO);
  const [f, setF] = useState(blankIo);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setRows(readJSON(storeKey, []));
    const n = readJSON(noteKey, "");
    setNote(n); setSavedNote(n);
    setF(blankIo()); setErrors({});
    setFrom(todayISO()); setTo(todayISO());
  }, [storeKey, noteKey]);

  const set = (k) => (e) => {
    setF((x) => ({ ...x, [k]: e.target.value }));
    if (errors[k] || errors.any) setErrors((x) => ({ ...x, [k]: "", any: "" }));
  };

  const all = useMemo(() => [...ioSeed(), ...rows], [rows]);
  const inRange = (r) => (!from || r.d >= from) && (!to || r.d <= to);
  const sorted = (list) => list.filter(inRange).sort((a, b) => `${a.d}${a.t}`.localeCompare(`${b.d}${b.t}`));
  const blocks = [sorted(all.filter((r) => r.seed)), sorted(all.filter((r) => !r.seed))].filter((b) => b.length);
  const intakeOf = (b) => b.reduce((n, r) => n + ioNum(r.infused) + ioNum(r.amount), 0);
  const outputOf = (b) => b.reduce((n, r) => n + ioNum(r.damt), 0);

  const save = () => {
    const err = {};
    if (!f.d) err.d = "Required";
    if (!f.t) err.t = "Required";
    Object.entries(IO_RULES).forEach(([k, [lo, hi, msg]]) => {
      if (f[k.toUpperCase()] !== "" && !(Number(f[k.toUpperCase()]) >= lo && Number(f[k.toUpperCase()]) <= hi)) err[k.toUpperCase()] = msg;
    });
    ["total", "amount", "damt"].forEach((k) => { if (f[k] !== "" && !(Number(f[k]) >= 0)) err[k] = "Enter 0 or more"; });
    const filled = ["fno", "ftype", "total", "infused", "atype", "amount", "T", "P", "R", "vomit", "stool", "ng", "urine", "dtype", "damt"].some((k) => f[k] !== "");
    const noteChanged = note.trim() !== savedNote.trim();
    if (!filled && !noteChanged && !Object.keys(err).length) err.any = "Enter at least one intake, output or observation value";
    setErrors(err);
    if (Object.keys(err).length) return;
    if (filled) {
      const entry = { id: `io${Date.now()}`, ...f, sign: f.sign || NURSE.name, createdBy: NURSE.name };
      const next = [...rows, entry];
      setRows(next); writeJSON(storeKey, next);
      if (f.d < from) setFrom(f.d);
      if (f.d > to) setTo(f.d);
      setF(blankIo());
    }
    if (noteChanged) { writeJSON(noteKey, note.trim()); setSavedNote(note.trim()); }
    toast(filled ? "Intake / output saved" : "Doctor instructions saved");
  };

  const remove = (id) => {
    const next = rows.filter((r) => r.id !== id);
    setRows(next); writeJSON(storeKey, next);
    toast("Entry removed");
  };

  const cell = (v) => (v === "" || v == null ? "" : v);
  const err = (k) => errors[k] && <span className="cc-err" role="alert">{errors[k]}</span>;
  const numIn = (k, label, extra = {}) => (
    <input type="number" className="inv-f" value={f[k]} onChange={set(k)} aria-label={label} aria-invalid={!!errors[k] || undefined} title={errors[k] || undefined} {...extra} />
  );
  const pick = (k, label, opts) => (
    <select className="inv-f inv-sel" value={f[k]} onChange={set(k)} aria-label={label}>
      <option value=""></option>{opts.map((o) => <option key={o}>{o}</option>)}
    </select>
  );

  return (
    <div className="fx io">
      <section className="fx-card" aria-label="Intake and output chart">
        <header className="fx-top io-top">
          <span className="cc-details-ic"><ClipboardList size={15} strokeWidth={1.8} /></span>
          <div><h2>Intake &amp; Output Chart</h2><p>Record patient intake and output details</p></div>
          <div className="io-range">
            <span>Previous Date &amp; 6 AM to Current Date 6 AM</span>
            <div className="io-range-box">
              <input type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} aria-label="From date" />
              <b>-</b>
              <input type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} aria-label="To date" />
              <Calendar size={14} />
            </div>
          </div>
        </header>

        <div className="ncp-table-card fx-inner">
          <div className="ncp-scroll">
            <div className="io-sheet">
            <table className="ncp-table io-table">
              <IoCols />
              <IoGroupHead />
              {blocks.length === 0 && (
                <tbody><tr className="inv-empty"><td colSpan={18} className="io-empty">No intake or output recorded for the selected dates.</td></tr></tbody>
              )}
              {blocks.map((b, bi) => (
                <tbody key={bi}>
                  {b.map((r) => (
                    <tr key={r.id} className={r.seed ? "" : "io-new"} title={r.createdBy ? `Created by ${r.createdBy}` : undefined}>
                      <td className="io-c">{dmy(r.d)}</td><td className="io-c">{r.t}</td>
                      <td className="io-c">{cell(r.fno)}</td><td className="io-c">{cell(r.ftype)}</td><td className="io-c">{cell(r.total)}</td><td className="io-c">{cell(r.infused)}</td>
                      <td className="io-c">{cell(r.atype)}</td><td className="io-c">{cell(r.amount)}</td>
                      <td className="io-c">{cell(r.T)}</td><td className="io-c">{cell(r.P)}</td><td className="io-c">{cell(r.R)}</td>
                      <td className="io-c">{cell(r.vomit)}</td><td className="io-c">{cell(r.stool)}</td><td className="io-c">{cell(r.ng)}</td><td className="io-c">{cell(r.urine)}</td>
                      <td className="io-c">{cell(r.dtype)}</td><td className="io-c">{cell(r.damt)}</td>
                      <td className="io-c io-sign"><span>{r.sign}</span>
                        {!r.seed && <button type="button" className="io-del" onClick={() => remove(r.id)} aria-label={`Remove entry at ${r.t}`}><X size={11} strokeWidth={3} /></button>}
                      </td>
                    </tr>
                  ))}
                  <tr className="io-tot"><td colSpan={7}>TOTAL INTAKE (A)</td><td className="io-c">{intakeOf(b)}</td><td colSpan={8}>TOTAL OUTPUT (B)</td><td className="io-c">{outputOf(b)}</td><td /></tr>
                  <tr className="io-tot"><td colSpan={7}>Difference(A-B)=</td><td className="io-c">{intakeOf(b) - outputOf(b)}</td><td colSpan={10} /></tr>
                </tbody>
              ))}
            </table>

            <table className="ncp-table io-table io-entry">
              <IoCols />
              <IoGroupHead />
              <tbody>
                <tr className="io-form">
                  <td><input type="date" className="inv-f" value={f.d} onChange={set("d")} aria-label="Date" aria-invalid={!!errors.d || undefined} />{err("d")}</td>
                  <td><input type="time" className="inv-f" value={f.t} onChange={set("t")} aria-label="Time" aria-invalid={!!errors.t || undefined} />{err("t")}</td>
                  <td>{pick("fno", "Fluid No", IO_FLUID_NOS)}</td>
                  <td>{pick("ftype", "Fluid type", IO_FLUID_TYPES)}</td>
                  <td>{numIn("total", "Total in bottle or burette", { min: 0 })}{err("total")}</td>
                  <td>{pick("infused", "Infused", IO_INFUSED)}</td>
                  <td>{pick("atype", "Alimentary type", IO_ALI_TYPES)}</td>
                  <td>{numIn("amount", "Alimentary amount", { min: 0 })}{err("amount")}</td>
                  <td>{numIn("T", "Temperature", { step: "0.1" })}{err("T")}</td>
                  <td>{numIn("P", "Pulse")}{err("P")}</td>
                  <td>{numIn("R", "Respiration")}{err("R")}</td>
                  <td>{pick("vomit", "Vomit", IO_VOMIT)}</td>
                  <td>{pick("stool", "Stool", IO_STOOL)}</td>
                  <td>{pick("ng", "N.G", IO_NG)}</td>
                  <td>{pick("urine", "Urine", IO_URINE)}</td>
                  <td>{pick("dtype", "Drains type", IO_DRAINS)}</td>
                  <td>{numIn("damt", "Drains amount", { min: 0 })}{err("damt")}</td>
                  <td>{pick("sign", "Sign", STAFF)}</td>
                </tr>
              </tbody>
            </table>
            </div>
          </div>
          <div className="io-doc">
            <label htmlFor="io-note">Doctor instructions:</label>
            <textarea id="io-note" className="ncp-textarea" rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
        </div>

        <div className="cc-actions fx-save">
          <button type="button" className="io-btn" onClick={save}><Save size={15} /> Save</button>
          {errors.any && <span className="cc-err" role="alert">{errors.any}</span>}
        </div>
      </section>
    </div>
  );
}

/* =====================================================================
   SCREEN: ISBAR  (handover list + Type of handoff / S / B / A + vitals snapshot)
===================================================================== */
const ISBAR_TYPES = ["Shift to shift handover", "Ward to ward transfer", "Transfer to ICU", "Transfer to OT / procedure", "Referral"];
const ISBAR_VITALS = [
  { k: "temp", label: "Temperature", unit: "°F", icon: Thermometer },
  { k: "pulse", label: "Pulse", unit: "rate/min", icon: HeartPulse },
  { k: "resp", label: "Respiration", unit: "breaths/min", icon: Wind },
  { k: "sys", label: "Systolic", unit: "mmHg", icon: Stethoscope },
  { k: "dia", label: "Diastolic", unit: "mmHg", icon: Stethoscope },
  { k: "spo2", label: "SpO₂", unit: "%", icon: Droplets },
];
const ISBAR_SBA = [["s", "Situation"], ["b", "Background"], ["a", "Assessment"]];
const isbarSeed = () => [
  { id: "is1", seed: true, d: todayISO(), t: "07:10", to: "Anitha M", comments: "patient vitals stable", rn: "Paramesvari", type: "", s: "", b: "", a: "", v: { temp: 98.2, pulse: 86, resp: 20, sys: 110, dia: 70, spo2: 98 } },
  { id: "is2", seed: true, d: todayISO(), t: "13:12", to: "Surya R", comments: "vital stable", rn: "Paramesvari", type: "", s: "", b: "", a: "", v: { temp: 98.4, pulse: 82, resp: 18, sys: 112, dia: 72, spo2: 98 } },
];
const blankIsbar = () => ({ to: "", comments: "", rn: "", type: "", s: "", b: "", a: "" });

function Isbar({ patient }) {
  const { toast } = useNurse();
  const storeKey = `bl-isbar-${patient.id}`;
  const [rows, setRows] = useState([]);
  const [sel, setSel] = useState(null);
  const [f, setF] = useState(blankIsbar);
  const [errors, setErrors] = useState({});
  const [latest, setLatest] = useState({});

  useEffect(() => {
    setRows(readJSON(storeKey, [])); setSel(null); setF(blankIsbar()); setErrors({});
    const rd = readJSON(`bl-vitals-${patient.id}`, VITAL_SEED);
    const last = [...(Array.isArray(rd) ? rd : [])].sort((a, b) => toHour(a.t || "00:00") - toHour(b.t || "00:00")).pop() || {};
    const pickLast = (k) => [...rd].reverse().find((r) => has(r[k]))?.[k];
    setLatest({ temp: pickLast("temp"), pulse: pickLast("pulse"), resp: pickLast("resp"), sys: last.sys ?? pickLast("sys"), dia: last.dia ?? pickLast("dia"), spo2: pickLast("spo2") });
  }, [storeKey, patient.id]);

  const list = useMemo(() => [...isbarSeed(), ...rows], [rows]);
  const viewing = sel ? list.find((r) => r.id === sel) : null;
  const vit = viewing ? viewing.v : latest;
  const set = (k) => (e) => {
    setF((x) => ({ ...x, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: "" }));
  };

  const save = () => {
    const err = {};
    if (!f.to) err.to = "Select";
    if (!f.rn) err.rn = "Select";
    if (!f.type) err.type = "Select the type of handoff";
    setErrors(err);
    if (Object.keys(err).length) return;
    const entry = { id: `is${Date.now()}`, d: todayISO(), t: nowHHMM(), ...f, comments: f.comments.trim(), s: f.s.trim(), b: f.b.trim(), a: f.a.trim(), v: { ...latest }, createdBy: NURSE.name };
    const next = [...rows, entry];
    setRows(next); writeJSON(storeKey, next); setF(blankIsbar());
    toast("ISBAR handoff saved");
  };

  const fieldErr = (k) => errors[k] && <span className="cc-err" role="alert">{errors[k]}</span>;

  return (
    <div className="fx isb">
      <section className="fx-card" aria-label="ISBAR handoff">
        <header className="fx-top">
          <span className="cc-details-ic"><ClipboardList size={15} strokeWidth={1.8} /></span>
          <div><h2>ISBAR</h2><p>Identify, Situation, Background, Assessment, Recommendation handoff</p></div>
        </header>

        <div className="ncp-table-card fx-inner">
          <div className="ncp-scroll">
            <table className="ncp-table isb-table">
              <colgroup><col style={{ width: "12%" }} /><col style={{ width: "9%" }} /><col style={{ width: "20%" }} /><col style={{ width: "27%" }} /><col style={{ width: "22%" }} /><col style={{ width: "10%" }} /></colgroup>
              <thead><tr><th>Date</th><th>Time</th><th>Handing over to</th><th>Receiving Nurse Comments</th><th>Receiving Nurse</th><th className="inv-c">View</th></tr></thead>
              <tbody>
                {list.map((r) => (
                  <tr key={r.id} className={sel === r.id ? "isb-on" : ""} title={r.createdBy ? `Created by ${r.createdBy}` : undefined}>
                    <td>{dmy(r.d)}</td><td>{r.t}</td><td>{r.to}</td><td>{r.comments || "-"}</td><td>{r.rn}</td>
                    <td className="inv-c">
                      <button type="button" className="isb-eye" aria-pressed={sel === r.id} aria-label={`View handoff at ${r.t}`} onClick={() => setSel(sel === r.id ? null : r.id)}><Eye size={14} /></button>
                    </td>
                  </tr>
                ))}
                <tr className="isb-entry">
                  <td>{dmy(todayISO())}</td><td>{nowHHMM()}</td>
                  <td><Sel value={f.to} onChange={set("to")} options={STAFF} ph="Select" invalid={!!errors.to} />{fieldErr("to")}</td>
                  <td><input className="inv-f" value={f.comments} onChange={set("comments")} placeholder="Comments" aria-label="Receiving nurse comments" disabled={!!viewing} /></td>
                  <td><Sel value={f.rn} onChange={set("rn")} options={STAFF} ph="Select" invalid={!!errors.rn} />{fieldErr("rn")}</td>
                  <td />
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="isb-panel">
          <div className="isb-row">
            <span>Type of handoff</span>
            <div>
              <select className="inv-f inv-sel" value={viewing ? viewing.type : f.type} onChange={set("type")} disabled={!!viewing} aria-label="Type of handoff" aria-invalid={!!errors.type || undefined}>
                <option value="">Select</option>{ISBAR_TYPES.map((o) => <option key={o}>{o}</option>)}
              </select>
              {fieldErr("type")}
            </div>
          </div>
          {ISBAR_SBA.map(([k, label]) => (
            <div className="isb-row" key={k}>
              <span>{label}</span>
              <div>
                {viewing ? <p>{viewing[k] || "-"}</p> : <textarea className="ncp-textarea isb-ta" rows={1} value={f[k]} onChange={set(k)} placeholder="-" aria-label={label} />}
              </div>
            </div>
          ))}
        </div>

        <div className="isb-vitals">
          {ISBAR_VITALS.map(({ k, label, unit, icon: Ic }) => (
            <div className="isb-v" key={k}>
              <span className="isb-v-l"><i><Ic size={15} strokeWidth={1.8} /></i><b>{label}</b></span>
              <span className="isb-v-n">{has(vit?.[k]) ? vit[k] : "-"}</span>
              <span className="isb-v-u">{unit}</span>
            </div>
          ))}
        </div>

        <div className="cc-actions fx-save">
          <button type="button" className="io-btn" onClick={save} disabled={!!viewing}><Save size={15} /> Save</button>
          {viewing && <span className="bt-note">Viewing a saved handoff. Click the eye again to record a new one.</span>}
        </div>
      </section>
    </div>
  );
}

/* =====================================================================
   SCREEN: Diet  (Diet Chart: diet form, diet type + meal cards, schedule, NPO / attender, food items, remarks)
===================================================================== */
const DT_FORMS = ["Standard Diet Form", "Therapeutic Diet Form", "Paediatric Diet Form", "Post-operative Diet Form"];
const DT_TOP_TYPES = ["Normal Diet", "Therapeutic Diet", "Special Diet"];
const DT_DIET_FORMS = ["Normal Diet", "Soft Diet", "Semi-solid Diet", "Liquid Diet", "Clear Liquid Diet", "Tube Feed"];
const DT_DIET_TYPES = ["Low Salt Diet", "Diabetic Diet", "Low Fat Diet", "Low Cholesterol Diet", "High Protein Diet", "Renal Diet", "Bland Diet"];
const DT_PREFS = [
  { label: "Vegetarian", icon: Leaf, bg: "#d9f7e5", fg: "#087b4b" },
  { label: "Non-Vegetarian", icon: Drumstick, bg: "#ffd8dc", fg: "#c8222a" },
  { label: "Eggetarian", icon: Egg, bg: "#fff0b8", fg: "#946200" },
];
const DT_MEALS = [
  { label: "Breakfast", icon: Sun, bg: "#fff1de", fg: "#946200" },
  { label: "Early Morning", icon: Sunrise, bg: "#fff1de", fg: "#c8222a" },
  { label: "Mid Morning", icon: Coffee, bg: "#fff1de", fg: "#946200" },
  { label: "Lunch", icon: ConciergeBell, bg: "#d9f7e5", fg: "#087b4b" },
  { label: "Evening Services", icon: CupSoda, bg: "#e0f8fd", fg: "#078fbe" },
  { label: "Dinner", icon: Soup, bg: "#f1e8ff", fg: "#7a4bd1" },
];
const DT_MAX = 500;
const dietSeed = () => ({
  form: "Standard Diet Form", top: "Normal Diet", pref: "Vegetarian", date: todayISO(), dietForm: "Soft Diet", dietType: "Low Salt Diet",
  npo: false, att: false, remarks: "Provide low salt diet.",
  items: [{ id: "df1", meal: "Breakfast", food: "Oatmeal Porridge, Boiled Egg, Fresh Fruits", qty: "1 Bowl, 1 No, 1 Cup", rem: "" }],
  savedAt: "", savedBy: "",
});
const blankFood = (meal) => ({ meal: meal || "Breakfast", food: "", qty: "", rem: "" });

function DietChart({ patient, onExit }) {
  const { toast } = useNurse();
  const storeKey = `bl-diet-${patient.id}`;
  const [d, setD] = useState(dietSeed);
  const [meal, setMeal] = useState("");
  const [adding, setAdding] = useState(false);
  const [nf, setNf] = useState(blankFood());
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const saved = readJSON(storeKey, null);
    setD(saved && typeof saved === "object" ? { ...dietSeed(), ...saved } : dietSeed());
    setMeal(""); setAdding(false); setNf(blankFood()); setErrors({});
  }, [storeKey]);

  const upd = (k, v) => { setD((x) => ({ ...x, [k]: v })); if (errors[k]) setErrors((x) => ({ ...x, [k]: "" })); };
  const sel = (k) => (e) => upd(k, e.target.value);
  const shown = meal ? d.items.filter((i) => i.meal === meal) : d.items;

  const openAdd = () => { setNf(blankFood(meal)); setErrors((x) => ({ ...x, food: "" })); setAdding(true); };
  const addFood = () => {
    if (!nf.food.trim()) { setErrors((x) => ({ ...x, food: "Enter the food items" })); return; }
    setD((x) => ({ ...x, items: [...x.items, { id: `df${Date.now()}`, meal: nf.meal, food: nf.food.trim(), qty: nf.qty.trim(), rem: nf.rem.trim() }] }));
    setAdding(false); setNf(blankFood(meal)); setErrors((x) => ({ ...x, food: "" }));
  };
  const removeFood = (id) => setD((x) => ({ ...x, items: x.items.filter((i) => i.id !== id) }));

  const save = () => {
    const err = {};
    if (!d.pref) err.pref = "Select a diet type";
    if (!d.date) err.date = "Select the schedule date";
    setErrors(err);
    if (Object.keys(err).length) return;
    const next = { ...d, remarks: d.remarks.trim(), savedAt: `${todayDDMMYYYY()} ${nowHHMM()}`, savedBy: NURSE.name };
    setD(next); writeJSON(storeKey, next);
    toast("Diet chart saved");
  };

  const sw = (k, label) => (
    <div className="dt-sw">
      <button type="button" role="switch" aria-checked={d[k]} aria-label={label} className={d[k] ? "dt-switch on" : "dt-switch"} onClick={() => upd(k, !d[k])}><i /></button>
      <span>{d[k] ? "Yes" : "No"}</span>
    </div>
  );
  const optCard = (o, on, onClick) => {
    const Ic = o.icon;
    return (
      <button key={o.label} type="button" className={on ? "dt-opt on" : "dt-opt"} aria-pressed={on} onClick={onClick}>
        <span className="dt-opt-ic" style={{ background: o.bg, color: o.fg }}><Ic size={16} strokeWidth={1.9} /></span>
        <span className="dt-opt-l">{o.label}</span>
        {on && <span className="dt-opt-ck"><Check size={12} strokeWidth={3} /></span>}
      </button>
    );
  };

  return (
    <div className="fx dt">
      <section className="fx-card" aria-label="Diet chart">
        <header className="fx-top dt-top">
          <span className="cc-details-ic"><Utensils size={15} strokeWidth={1.8} /></span>
          <div><h2>Diet Chart</h2><p>View and manage patient diet information</p></div>
          <button type="button" className="dt-back" onClick={onExit}><ArrowLeft size={14} /> Back</button>
        </header>

        <div className="dt-two">
          <div className="dt-lr"><label htmlFor="dt-form">Select Diet Forms</label><Sel id="dt-form" value={d.form} onChange={sel("form")} options={DT_FORMS} ph="Select" /></div>
          <div className="dt-lr"><label htmlFor="dt-top">Diet Type</label><Sel id="dt-top" value={d.top} onChange={sel("top")} options={DT_TOP_TYPES} ph="Select" /></div>
        </div>

        <div className="dt-block">
          <span className="dt-lbl">Diet Type <i className="fx-req">*</i></span>
          <div className="dt-grid" role="group" aria-label="Diet type and meal">
            {DT_PREFS.map((o) => optCard(o, d.pref === o.label, () => upd("pref", o.label)))}
            {DT_MEALS.map((o) => optCard(o, meal === o.label, () => setMeal(meal === o.label ? "" : o.label)))}
          </div>
        </div>
        {errors.pref && <span className="cc-err dt-err" role="alert">{errors.pref}</span>}

        <div className="dt-fields">
          <div className="dt-lr"><label htmlFor="dt-date">Schedule Date</label>
            <div>
              <input id="dt-date" type="date" className="inv-f" value={d.date} onChange={sel("date")} aria-invalid={!!errors.date || undefined} />
              {errors.date && <span className="cc-err" role="alert">{errors.date}</span>}
            </div>
          </div>
          <div className="dt-lr"><label htmlFor="dt-df">Diet Forms</label><Sel id="dt-df" value={d.dietForm} onChange={sel("dietForm")} options={DT_DIET_FORMS} ph="Select" /></div>
          <div className="dt-lr"><label htmlFor="dt-dt">Diet Types</label><Sel id="dt-dt" value={d.dietType} onChange={sel("dietType")} options={DT_DIET_TYPES} ph="Select" /></div>
          <div className="dt-lr"><label>NPO By Mouth</label>{sw("npo", "NPO by mouth")}</div>
          <div className="dt-lr"><label>Attender Diet</label>{sw("att", "Attender diet")}</div>
        </div>

        <div className="ncp-table-card dt-food">
          <div className="dt-food-head"><span className="cc-details-ic"><ClipboardList size={14} strokeWidth={1.8} /></span><h3>Food Items for Selected Meal{meal ? ` - ${meal}` : ""}</h3></div>
          <div className="ncp-scroll">
            <table className="ncp-table dt-table">
              <colgroup><col style={{ width: "16%" }} /><col style={{ width: "36%" }} /><col style={{ width: "22%" }} /><col style={{ width: "20%" }} /><col style={{ width: "6%" }} /></colgroup>
              <thead><tr><th>Meal Time</th><th>Food Items</th><th>Quantity</th><th>Remarks</th><th /></tr></thead>
              <tbody>
                {shown.length === 0 && !adding && <tr className="inv-empty"><td colSpan={5} className="io-empty">No food items added{meal ? ` for ${meal}` : ""}.</td></tr>}
                {shown.map((r) => (
                  <tr key={r.id}>
                    <td>{r.meal}</td><td>{r.food}</td><td>{r.qty || "-"}</td><td>{r.rem || "-"}</td>
                    <td className="inv-c"><button type="button" className="dt-del" onClick={() => removeFood(r.id)} aria-label={`Remove ${r.food}`}><Trash2 size={14} /></button></td>
                  </tr>
                ))}
                {adding && (
                  <tr className="dt-newrow">
                    <td><Sel value={nf.meal} onChange={(e) => setNf((x) => ({ ...x, meal: e.target.value }))} options={DT_MEALS.map((m) => m.label)} ph="Meal" /></td>
                    <td>
                      <input className="inv-f" value={nf.food} onChange={(e) => { setNf((x) => ({ ...x, food: e.target.value })); if (errors.food) setErrors((x) => ({ ...x, food: "" })); }} placeholder="Food items" aria-label="Food items" aria-invalid={!!errors.food || undefined} autoFocus />
                      {errors.food && <span className="cc-err" role="alert">{errors.food}</span>}
                    </td>
                    <td><input className="inv-f" value={nf.qty} onChange={(e) => setNf((x) => ({ ...x, qty: e.target.value }))} placeholder="Quantity" aria-label="Quantity" /></td>
                    <td><input className="inv-f" value={nf.rem} onChange={(e) => setNf((x) => ({ ...x, rem: e.target.value }))} placeholder="Remarks" aria-label="Item remarks" /></td>
                    <td className="inv-c dt-rowbtns">
                      <button type="button" className="dt-ok" onClick={addFood} aria-label="Add this food item"><Check size={14} strokeWidth={2.4} /></button>
                      <button type="button" className="dt-no" onClick={() => { setAdding(false); setErrors((x) => ({ ...x, food: "" })); }} aria-label="Cancel"><X size={14} strokeWidth={2.4} /></button>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="dt-food-foot">
            <button type="button" className="dt-add" onClick={openAdd} disabled={d.npo || adding} title={d.npo ? "Patient is NPO by mouth" : undefined}><Plus size={14} /> Add Food Item</button>
            {d.npo && <span className="bt-note">Patient is NPO by mouth. Turn it off to add food items.</span>}
          </div>
        </div>

        <div className="dt-lr dt-rem">
          <label htmlFor="dt-rem">Remarks</label>
          <div className="dt-ta">
            <textarea id="dt-rem" className="ncp-textarea" rows={3} maxLength={DT_MAX} value={d.remarks} onChange={sel("remarks")} />
            <span>{d.remarks.length} / {DT_MAX}</span>
          </div>
        </div>

        <div className="cc-actions fx-save dt-save">
          <button type="button" className="io-btn" onClick={save}><Save size={15} /> Save</button>
          {d.savedAt && <span className="bt-note">Last saved {d.savedAt} by {d.savedBy}</span>}
        </div>
      </section>
    </div>
  );
}

/* =====================================================================
   SCREEN: Equipments  (Equipment Details form + Instruments log with Start / Stop)
===================================================================== */
const EQ_CATEGORIES = ["Infusion Device", "Monitoring Device", "Ventilation Device", "Diagnostic Device", "Surgical Equipment", "Mobility Aid"];
const EQ_STATUSES = ["In Use", "Available", "Under Maintenance", "Out of Service"];
const EQ_STATUS_CLASS = { "In Use": "ok", Available: "ok", "Under Maintenance": "warn", "Out of Service": "bad" };
const EQ_CONDITIONS = ["Good", "Fair", "Needs Repair"];
const equipSeed = (patient) => {
  const t0 = new Date(Date.now() - 30 * 60000); /* sample pump started 30 minutes ago */
  const startT = `${pad2(t0.getHours())}:${pad2(t0.getMinutes())}:${pad2(t0.getSeconds())}`;
  const startD = `${t0.getFullYear()}-${pad2(t0.getMonth() + 1)}-${pad2(t0.getDate())}`;
  return {
  details: {
    name: "Infusion Pump", id: "EQP000123", brand: "B. Braun", model: "Infusomat Space", serial: "SN123456789", mfg: "2023-06-15",
    category: "Infusion Device", dept: fullWard(patient.ward), location: `${fullWard(patient.ward)} - Bed ${patient.bed}`, supplier: "Meditech Solutions",
    install: "2023-06-20", warranty: "2025-06-19", status: "In Use", condition: "Good", lastMaint: addDaysISO(todayISO(), -30), nextMaint: addDaysISO(todayISO(), 60), remarks: "Working properly",
  },
  instruments: [{ id: "eq1", name: "Infusion Pump", sd: startD, st: startT, ed: "", et: "", by: NURSE.name }],
  savedAt: "", savedBy: "",
  };
};

function Equipments({ patient }) {
  const { toast } = useNurse();
  const storeKey = `bl-equipment-${patient.id}`;
  const [d, setD] = useState(() => equipSeed(patient));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const saved = readJSON(storeKey, null);
    const seed = equipSeed(patient);
    setD(saved && typeof saved === "object" ? { ...seed, ...saved, details: { ...seed.details, ...(saved.details || {}) } } : seed);
    setErrors({});
  }, [storeKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const det = d.details;
  const running = d.instruments.some((i) => !i.ed);
  const setDet = (k) => (e) => {
    setD((x) => ({ ...x, details: { ...x.details, [k]: e.target.value } }));
    if (errors[k] || errors.start) setErrors((x) => ({ ...x, [k]: "", start: "" }));
  };
  const persist = (next) => { setD(next); writeJSON(storeKey, next); };

  const save = () => {
    const err = {};
    if (!det.name.trim()) err.name = "Equipment name is required";
    if (!det.id.trim()) err.id = "Equipment ID is required";
    setErrors(err);
    if (Object.keys(err).length) return;
    persist({ ...d, savedAt: `${todayDDMMYYYY()} ${nowHHMM()}`, savedBy: NURSE.name });
    toast("Equipment details saved");
  };

  const start = () => {
    const err = {};
    if (!det.name.trim()) err.name = "Equipment name is required";
    else if (d.instruments.some((i) => !i.ed && i.name.toLowerCase() === det.name.trim().toLowerCase())) err.start = `${det.name.trim()} is already running`;
    else if (det.status === "Under Maintenance" || det.status === "Out of Service") err.start = `Cannot start: equipment is ${det.status}`;
    setErrors(err);
    if (Object.keys(err).length) return;
    const row = { id: `eq${Date.now()}`, name: det.name.trim(), sd: todayISO(), st: nowHHMMSS(), ed: "", et: "", by: NURSE.name };
    persist({ ...d, details: { ...det, status: "In Use" }, instruments: [...d.instruments, row] });
    toast(`${row.name} started`);
  };

  const stop = (id) => {
    const r = d.instruments.find((i) => i.id === id);
    const ed = todayISO(), et = nowHHMMSS();
    if (r && `${r.sd} ${r.st}` > `${ed} ${et}`) { setErrors((x) => ({ ...x, start: "Start time is later than now, so it cannot be stopped yet" })); return; }
    const instruments = d.instruments.map((i) => (i.id === id ? { ...i, ed, et } : i));
    const stillRunning = instruments.some((i) => !i.ed);
    persist({ ...d, instruments, details: { ...det, status: !stillRunning && det.status === "In Use" ? "Available" : det.status } });
    setErrors((x) => ({ ...x, start: "" }));
    toast(`${r?.name || "Instrument"} stopped`);
  };

  const editRow = (id, k) => (e) => setD((x) => ({ ...x, instruments: x.instruments.map((i) => (i.id === id ? { ...i, [k]: e.target.value } : i)) }));

  const text = (k, label, id) => (
    <div className="fx-fld">
      <label htmlFor={`eq-${k}`}>{label}</label>
      <input id={`eq-${k}`} className="inv-f" value={det[k]} onChange={setDet(k)} aria-invalid={!!errors[k] || undefined} />
      {errors[k] && <span className="cc-err" role="alert">{errors[k]}</span>}
    </div>
  );
  const pick = (k, label, opts, cls = "") => (
    <div className="fx-fld">
      <label htmlFor={`eq-${k}`}>{label}</label>
      <select id={`eq-${k}`} className={`inv-f inv-sel ${cls}`} value={det[k]} onChange={setDet(k)}>
        {!opts.includes(det[k]) && <option>{det[k]}</option>}
        {opts.map((o) => <option key={o}>{o}</option>)}
      </select>
    </div>
  );
  const date = (k, label) => (
    <div className="fx-fld">
      <label htmlFor={`eq-${k}`}>{label}</label>
      <input id={`eq-${k}`} type="date" className="inv-f" value={det[k]} onChange={setDet(k)} />
    </div>
  );

  return (
    <div className="fx eq">
      <section className="fx-card" aria-label="Equipment details">
        <header className="fx-top">
          <span className="cc-details-ic"><ClipboardList size={15} strokeWidth={1.8} /></span>
          <div><h2>Equipment Details</h2></div>
        </header>
        <div className="eq-grid">
          <div className="eq-col">
            {text("name", "Equipment Name")}{text("id", "Equipment ID")}{text("brand", "Brand")}{text("model", "Model")}{text("serial", "Serial Number")}{date("mfg", "Manufacture Date")}
          </div>
          <div className="eq-col">
            {pick("category", "Category", EQ_CATEGORIES)}{text("dept", "Department")}{text("location", "Location")}{text("supplier", "Supplier")}{date("install", "Installation Date")}{date("warranty", "Warranty Expiry")}
          </div>
          <div className="eq-col">
            {pick("status", "Status", EQ_STATUSES, `eq-status ${EQ_STATUS_CLASS[det.status] || "ok"}`)}
            {pick("condition", "Condition", EQ_CONDITIONS)}
            {date("lastMaint", "Last Maintenance Date")}{date("nextMaint", "Next Maintenance Due")}
            <div className="fx-fld eq-rem">
              <label htmlFor="eq-remarks">Remarks</label>
              <textarea id="eq-remarks" className="ncp-textarea" value={det.remarks} onChange={setDet("remarks")} />
            </div>
          </div>
        </div>
      </section>

      <section className="fx-card eq-inst" aria-label="Instruments">
        <header className="fx-top eq-inst-head">
          <span className="cc-details-ic"><LayoutGrid size={15} strokeWidth={1.8} /></span>
          <div><h2>Instruments</h2></div>
          {running && <span className="eq-live">In use</span>}
        </header>
        <div className="ncp-table-card fx-inner">
          <div className="ncp-scroll">
            <table className="ncp-table eq-table">
              <colgroup><col style={{ width: "24%" }} /><col style={{ width: "17%" }} /><col style={{ width: "15%" }} /><col style={{ width: "17%" }} /><col style={{ width: "15%" }} /><col style={{ width: "12%" }} /></colgroup>
              <thead><tr><th>Instruments Name</th><th>Start Date</th><th>Start Time</th><th>End Date</th><th>End Time</th><th className="inv-c">Stop</th></tr></thead>
              <tbody>
                {d.instruments.length === 0 && <tr className="inv-empty"><td colSpan={6} className="io-empty">No instruments started yet.</td></tr>}
                {d.instruments.map((r) => (
                  <tr key={r.id} title={r.by ? `Created by ${r.by}` : undefined}>
                    <td>{r.name}</td>
                    <td>{r.ed ? dmy(r.sd) : <input type="date" className="inv-f" value={r.sd} onChange={editRow(r.id, "sd")} aria-label="Start date" />}</td>
                    <td>{r.ed ? r.st : <input type="time" step="1" className="inv-f" value={r.st} onChange={editRow(r.id, "st")} aria-label="Start time" />}</td>
                    <td>{r.ed ? dmy(r.ed) : ""}</td>
                    <td>{r.et || ""}</td>
                    <td className="inv-c">
                      <button type="button" className="eq-stop" disabled={!!r.ed} onClick={() => stop(r.id)} aria-label={r.ed ? `${r.name} already stopped` : `Stop ${r.name}`} title={r.ed ? "Already stopped" : "Stop"}><Square size={12} fill="currentColor" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="cc-actions fx-save eq-actions">
          <button type="button" className="io-btn" onClick={start}><Play size={14} fill="currentColor" /> Start</button>
          <button type="button" className="io-btn outline" onClick={save}><Save size={15} /> Save</button>
          {errors.start && <span className="cc-err" role="alert">{errors.start}</span>}
          {!errors.start && d.savedAt && <span className="bt-note">Last saved {d.savedAt} by {d.savedBy}</span>}
        </div>
      </section>
    </div>
  );
}

/* =====================================================================
   SCREEN: Problem List  (Problem History: add / edit form + saved list)
===================================================================== */
const PL_SOURCES = ["Patient", "Relative / Attendant", "Doctor", "Previous Records"];
const PL_TYPES = ["Current Problem", "Past Problem"];
const PL_STATUS = ["Active", "History"];
const PL_NURSES = ["Anitha M (Staff Nurse)", "Parameswari (Staff Nurse)"];
const PL_PAGE = 5;
const PL_MAX = { desc: 500, act: 300, out: 300 };
const PROBLEM_SEED = [
  { id: "p1", d: "2026-07-25", t: "15:23", source: "Patient", type: "Current Problem", problem: "High grade fever", onset: "2026-07-24", status: "Active", desc: "Patient having high grade fever with chills and body ache since yesterday.", act: "", out: "", by: PL_NURSES[0] },
  { id: "p2", d: "2026-07-25", t: "14:10", source: "Patient", type: "Current Problem", problem: "Shortness of breath", onset: "2026-07-25", status: "Active", desc: "Complaints of breathlessness on exertion. SpO2 92% on room air.", act: "", out: "", by: PL_NURSES[0] },
  { id: "p3", d: "2026-07-24", t: "22:45", source: "Patient", type: "Past Problem", problem: "Hypertension", onset: "", status: "History", desc: "Known case of hypertension for 2 years, on medication.", act: "", out: "", by: PL_NURSES[1] },
  { id: "p4", d: "2026-07-24", t: "20:30", source: "Patient", type: "Current Problem", problem: "Dry cough", onset: "2026-07-24", status: "Active", desc: "Dry cough associated with sore throat since 2 days.", act: "", out: "", by: PL_NURSES[1] },
  { id: "p5", d: "2026-07-24", t: "18:15", source: "Patient", type: "Past Problem", problem: "Diabetes Mellitus", onset: "", status: "History", desc: "Type 2 DM for 5 years, on oral medication.", act: "", out: "", by: PL_NURSES[1] },
];
const blankProblem = () => ({ d: todayISO(), t: nowHHMM(), source: "Patient", type: "Current Problem", problem: "", onset: "", status: "Active", desc: "", act: "", out: "", by: PL_NURSES[0] });
const plStamp = (r) => `${r.d} ${r.t}`; /* ISO date + HH:MM sorts as text */

function ProblemList({ patient }) {
  const { toast } = useNurse();
  const storeKey = `bl-problems-${patient.id}`;
  const formRef = useRef(null);
  const [rows, setRows] = useState(PROBLEM_SEED);
  const [f, setF] = useState(blankProblem);
  const [errors, setErrors] = useState({});
  const [editId, setEditId] = useState(null);
  const [page, setPage] = useState(1);
  const [del, setDel] = useState(null);

  useEffect(() => {
    const saved = readJSON(storeKey, null);
    setRows(Array.isArray(saved) ? saved : PROBLEM_SEED);
    setF(blankProblem()); setErrors({}); setEditId(null); setPage(1); setDel(null);
  }, [storeKey]);

  const set = (k) => (e) => {
    const v = e.target.value;
    setF((x) => ({ ...x, [k]: v }));
    const clear = k === "d" || k === "t" ? "dt" : k;
    if (errors[clear]) setErrors((x) => ({ ...x, [clear]: "" }));
  };
  const inv = (k) => (errors[k] ? true : undefined);

  const reset = () => { setF(blankProblem()); setErrors({}); setEditId(null); };

  const save = () => {
    const err = {};
    if (!f.d || !f.t) err.dt = "Required";
    if (!f.source) err.source = "Required";
    if (!f.type) err.type = "Required";
    if (!f.problem.trim()) err.problem = "Enter problem";
    if (f.onset && f.onset > f.d) err.onset = "After record date";
    if (!f.status) err.status = "Required";
    if (!f.desc.trim()) err.desc = "Enter description";
    if (!f.by) err.by = "Required";
    setErrors(err);
    if (Object.keys(err).length) return;
    const entry = { ...f, id: editId || `p${Date.now()}`, problem: f.problem.trim(), desc: f.desc.trim(), act: f.act.trim(), out: f.out.trim() };
    const merged = editId ? rows.map((r) => (r.id === editId ? entry : r)) : [entry, ...rows];
    const next = [...merged].sort((a, b) => plStamp(b).localeCompare(plStamp(a)));
    setRows(next);
    writeJSON(storeKey, next);
    toast(editId ? "Problem updated" : "Problem saved");
    setPage(1);
    reset();
  };

  const edit = (r) => {
    setF({ d: r.d, t: r.t, source: r.source, type: r.type, problem: r.problem, onset: r.onset, status: r.status, desc: r.desc, act: r.act || "", out: r.out || "", by: r.by });
    setEditId(r.id);
    setErrors({});
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const remove = (r) => {
    const next = rows.filter((x) => x.id !== r.id);
    setRows(next);
    writeJSON(storeKey, next);
    if (editId === r.id) reset();
    toast("Problem deleted");
  };

  const pages = Math.max(1, Math.ceil(rows.length / PL_PAGE));
  const cur = Math.min(page, pages);
  const start = (cur - 1) * PL_PAGE;
  const slice = rows.slice(start, start + PL_PAGE);
  const pageNums = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => Math.abs(n - cur) <= 2);

  return (
    <div className="fx pl">
      <header className="pl-head">
        <span className="pl-head-ic"><ClipboardList size={18} strokeWidth={1.8} /></span>
        <div><h2>Problem History</h2><p>Record and manage patient problem history</p></div>
      </header>

      {/* add / edit form */}
      <section className="fx-card" ref={formRef} aria-label="Add problem history">
        <header className="fx-top">
          <span className="cc-details-ic"><SquarePlus size={15} strokeWidth={1.8} /></span>
          <div><h2>{editId ? "Edit Problem History" : "Add Problem History"}</h2></div>
        </header>

        <div className="pl-form">
          <div className="pl-grid1">
            <Fld id="pl-d" label="Date & Time" req err={errors.dt}>
              <div className="pl-dt">
                <input id="pl-d" type="date" className="inv-f" value={f.d} onChange={set("d")} aria-invalid={inv("dt")} />
                <input id="pl-t" type="time" className="inv-f" value={f.t} onChange={set("t")} aria-label="Time" aria-invalid={inv("dt")} />
              </div>
            </Fld>
            <Fld id="pl-source" label="Source" req err={errors.source}>
              <Sel id="pl-source" value={f.source} onChange={set("source")} options={PL_SOURCES} ph="Select source" invalid={inv("source")} />
            </Fld>
            <Fld id="pl-type" label="Type" req err={errors.type}>
              <Sel id="pl-type" value={f.type} onChange={set("type")} options={PL_TYPES} ph="Select type" invalid={inv("type")} />
            </Fld>
            <Fld id="pl-problem" label="Problem" req err={errors.problem}>
              <input id="pl-problem" className="inv-f" placeholder="Enter problem" maxLength={120} value={f.problem} onChange={set("problem")} aria-invalid={inv("problem")} />
            </Fld>
            <Fld id="pl-onset" label="Onset Date" err={errors.onset}>
              <input id="pl-onset" type="date" className="inv-f" value={f.onset} onChange={set("onset")} aria-invalid={inv("onset")} />
            </Fld>
            <Fld id="pl-status" label="Status" req err={errors.status}>
              <Sel id="pl-status" value={f.status} onChange={set("status")} options={PL_STATUS} ph="Select status" invalid={inv("status")} />
            </Fld>
          </div>

          <Fld id="pl-desc" label="Description / Details" req err={errors.desc}>
            <div className="pl-ta">
              <textarea id="pl-desc" className="pl-textarea" rows={2} maxLength={PL_MAX.desc} placeholder="Enter problem description, signs, symptoms, and relevant details..." value={f.desc} onChange={set("desc")} aria-invalid={inv("desc")} />
              <span className="pl-count">{f.desc.length} / {PL_MAX.desc}</span>
            </div>
          </Fld>

          <div className="pl-grid3">
            <Fld id="pl-act" label="Interventions / Actions Taken">
              <div className="pl-ta">
                <textarea id="pl-act" className="pl-textarea tall" rows={3} maxLength={PL_MAX.act} placeholder="Enter interventions or actions taken..." value={f.act} onChange={set("act")} />
                <span className="pl-count">{f.act.length} / {PL_MAX.act}</span>
              </div>
            </Fld>
            <Fld id="pl-out" label="Outcome / Response">
              <div className="pl-ta">
                <textarea id="pl-out" className="pl-textarea tall" rows={3} maxLength={PL_MAX.out} placeholder="Enter outcome or patient response..." value={f.out} onChange={set("out")} />
                <span className="pl-count">{f.out.length} / {PL_MAX.out}</span>
              </div>
            </Fld>
            <Fld id="pl-by" label="Recorded By" req err={errors.by}>
              <Sel id="pl-by" value={f.by} onChange={set("by")} options={PL_NURSES} ph="Select nurse" invalid={inv("by")} />
            </Fld>
          </div>

          <div className="pl-actions">
            <button type="button" className="nd-btn ghost" onClick={reset}><RotateCcw size={14} /> Reset</button>
            <button type="button" className="nd-btn primary" onClick={save}><Save size={14} /> {editId ? "Update" : "Save"}</button>
          </div>
        </div>
      </section>

      {/* problem history list */}
      <section className="fx-card" aria-label="Problem history list">
        <header className="fx-top">
          <span className="cc-details-ic"><FileText size={15} strokeWidth={1.8} /></span>
          <div><h2>Problem History List</h2></div>
        </header>

        <div className="ncp-table-card fx-inner">
          <div className="ncp-scroll">
            <table className="ncp-table pl-table">
              <colgroup>
                <col style={{ width: "5%" }} /><col style={{ width: "11%" }} /><col style={{ width: "10%" }} /><col style={{ width: "12%" }} /><col style={{ width: "9%" }} />
                <col style={{ width: "8%" }} /><col style={{ width: "26%" }} /><col style={{ width: "11%" }} /><col style={{ width: "8%" }} />
              </colgroup>
              <thead>
                <tr>
                  <th>S. No.</th><th>Date &amp; Time</th><th>Type</th><th>Problem</th><th>Onset Date</th><th>Status</th><th>Description / Details</th><th>Recorded By</th><th className="pl-c">Action</th>
                </tr>
              </thead>
              <tbody>
                {slice.map((r, i) => (
                  <tr key={r.id}>
                    <td>{start + i + 1}</td>
                    <td>{dmy(r.d)} {r.t}</td>
                    <td>{r.type}</td>
                    <td>{r.problem}</td>
                    <td>{r.onset ? dmy(r.onset) : "--"}</td>
                    <td><span className={`pl-pill ${r.status === "Active" ? "active" : "history"}`}>{r.status}</span></td>
                    <td>{r.desc}</td>
                    <td>{r.by}</td>
                    <td className="pl-c">
                      <div className="pl-acts">
                        <button type="button" className="pl-act edit" onClick={() => edit(r)} aria-label={`Edit ${r.problem}`}><Pencil size={13} /></button>
                        <button type="button" className="pl-act del" onClick={() => setDel(r)} aria-label={`Delete ${r.problem}`}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!slice.length && <tr><td colSpan={9} className="pl-none">No problems recorded yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        <div className="sr-foot">
          <span>{rows.length ? `Showing ${start + 1} to ${start + slice.length} of ${rows.length} entries` : "Showing 0 entries"}</span>
          <div className="sr-pager" role="navigation" aria-label="Pagination">
            <button type="button" aria-label="Previous page" disabled={cur === 1} onClick={() => setPage(cur - 1)}><ChevronLeft size={14} /></button>
            {pageNums.map((n) => <button key={n} type="button" className={n === cur ? "on" : ""} aria-current={n === cur ? "page" : undefined} onClick={() => setPage(n)}>{n}</button>)}
            <button type="button" aria-label="Next page" disabled={cur === pages} onClick={() => setPage(cur + 1)}><ChevronRight size={14} /></button>
          </div>
        </div>
      </section>

      {del && createPortal(
        <ConfirmDialog title="Delete problem" message={`Delete "${del.problem}" from the problem history?`} confirmLabel="Delete" danger onConfirm={() => remove(del)} onClose={() => setDel(null)} />,
        document.body,
      )}
    </div>
  );
}

/* =====================================================================
   SCREEN: Doctor Assessment  (assessment form + Assessment History list)
===================================================================== */
const DA_TYPES = ["Daily Assessment", "Admission Assessment", "Initial Assessment", "Follow-up Assessment", "Pre-operative Assessment", "Discharge Assessment"];
const DA_PRIORITY = ["Normal", "Urgent", "Critical"];
const DA_PAGE = 5;
const DA_MAX = 500;
/* sample text shown in the form the first time the screen opens (set these to "" to start empty) */
const DA_SAMPLE = {
  subj: "Patient complains of high grade fever, chills and body ache since yesterday.",
  obj: "Temp: 100.4°F, Pulse: 102/min, BP: 128/84 mmHg, SpO2: 92% on room air. Chest clear.",
  assess: "Acute febrile illness, likely viral fever.\nRule out infection.",
  plan: "1. Paracetamol 650 mg SOS\n2. Oral fluids\n3. CBC, CRP, Dengue NS1\n4. Review tomorrow",
  advice: "Adequate rest, plenty of fluids.\nReturn if fever persists or worsens.",
};
const blankAssess = (patient, withSample = false) => ({
  d: todayISO(), t: nowHHMM(), consultant: patient.doctor, type: "Daily Assessment", priority: "Normal",
  subj: withSample ? DA_SAMPLE.subj : "", obj: withSample ? DA_SAMPLE.obj : "", assess: withSample ? DA_SAMPLE.assess : "",
  plan: withSample ? DA_SAMPLE.plan : "", advice: withSample ? DA_SAMPLE.advice : "",
  review: withSample ? addDaysISO(todayISO(), 1) : "", by: patient.doctor,
});
const assessSeed = (p) => [
  { id: "a1", d: "2026-07-25", t: "16:45", type: "Daily Assessment", priority: "Normal", subj: "High grade fever, chills and body ache.", obj: "Temp: 100.4°F, Pulse: 102/min, BP: 128/84, SpO2: 92%", assess: "Acute febrile illness, likely viral fever.", plan: "Paracetamol\nOral fluids\nTests & Review tomorrow", advice: "", review: "", consultant: p.doctor, by: p.doctor },
  { id: "a2", d: "2026-07-25", t: "09:30", type: "Daily Assessment", priority: "Normal", subj: "Fever since morning, headache.", obj: "BP: 126/86, Pulse: 98/min, SpO2: 94%", assess: "Viral fever", plan: "Tab. Paracetamol SOS\nOral fluids\nRest", advice: "", review: "", consultant: p.doctor, by: p.doctor },
  { id: "a3", d: "2026-07-24", t: "20:15", type: "Admission Assessment", priority: "Normal", subj: "Fever, sore throat, cough since 1 day.", obj: "Temp: 102°F, Pulse: 104/min, BP: 132/88, SpO2: 93%", assess: "Acute febrile illness", plan: "Admit\nIV fluids\nParacetamol\nInvestigations", advice: "", review: "", consultant: p.doctor, by: p.doctor },
  { id: "a4", d: "2026-07-24", t: "10:40", type: "Initial Assessment", priority: "Normal", subj: "Fever, sore throat, weakness.", obj: "Temp: 100.2°F, BP: 120/78, SpO2: 95%", assess: "Suspected viral infection", plan: "Symptomatic treatment\nObservation", advice: "", review: "", consultant: p.doctor, by: p.doctor },
];
/* one-line summary of the plan for the list: numbering removed, lines joined with commas */
const daSummary = (plan) => {
  const s = String(plan || "").split("\n").map((l) => l.replace(/^\s*\d+[.)]\s*/, "").trim()).filter(Boolean).join(", ");
  return !s ? "-" : s.length > 90 ? `${s.slice(0, 87)}…` : s;
};

function DoctorAssessment({ patient, onExit }) {
  const { toast } = useNurse();
  const doctors = useDoctors();
  const storeKey = `bl-doctor-assess-${patient.id}`;
  const formRef = useRef(null);
  const [rows, setRows] = useState(() => assessSeed(patient));
  const [f, setF] = useState(() => blankAssess(patient, true));
  const [errors, setErrors] = useState({});
  const [editId, setEditId] = useState(null);
  const [page, setPage] = useState(1);
  const [del, setDel] = useState(null);

  useEffect(() => {
    const saved = readJSON(storeKey, null);
    setRows(Array.isArray(saved) ? saved : assessSeed(patient));
    setF(blankAssess(patient, true)); setErrors({}); setEditId(null); setPage(1); setDel(null);
  }, [storeKey]);

  const name = `${patient.gender === "F" ? "Mrs." : "Mr."} ${patient.name}`;
  const bedNo = Number(patient.bed);
  const info = {
    pid: `IP250724${String(bedNo - 100).padStart(3, "0")}`, name, uhid: `1234-${bedNo - 100}`,
    ag: `${patient.age} Y / ${patient.gender}`, enc: encounterOf(patient),
  };
  const docOptions = Array.from(new Set([patient.doctor, ...doctors].filter(Boolean)));

  const set = (k) => (e) => {
    const v = e.target.value;
    setF((x) => ({ ...x, [k]: v }));
    const clear = k === "d" || k === "t" ? "dt" : ["subj", "obj", "assess"].includes(k) ? "clin" : k;
    if (errors[clear]) setErrors((x) => ({ ...x, [clear]: "" }));
  };
  const inv = (k) => (errors[k] ? true : undefined);

  const reset = () => { setF(blankAssess(patient)); setErrors({}); setEditId(null); };

  const save = () => {
    const err = {};
    if (!f.d || !f.t) err.dt = "Required";
    if (!f.consultant) err.consultant = "Required";
    if (!f.type) err.type = "Required";
    if (!f.priority) err.priority = "Required";
    if (!f.subj.trim() && !f.obj.trim() && !f.assess.trim()) err.clin = "Enter subjective, objective or assessment details";
    if (f.review && f.review < f.d) err.review = "Before assessment date";
    if (!f.by) err.by = "Required";
    setErrors(err);
    if (Object.keys(err).length) return;
    const entry = { ...f, id: editId || `a${Date.now()}`, subj: f.subj.trim(), obj: f.obj.trim(), assess: f.assess.trim(), plan: f.plan.trim(), advice: f.advice.trim() };
    const merged = editId ? rows.map((r) => (r.id === editId ? entry : r)) : [entry, ...rows];
    const next = [...merged].sort((a, b) => plStamp(b).localeCompare(plStamp(a)));
    setRows(next);
    writeJSON(storeKey, next);
    toast(editId ? "Assessment updated" : "Assessment saved");
    setPage(1);
    reset();
  };

  const edit = (r) => {
    setF({ d: r.d, t: r.t, consultant: r.consultant || patient.doctor, type: r.type, priority: r.priority || "Normal", subj: r.subj, obj: r.obj, assess: r.assess, plan: r.plan, advice: r.advice || "", review: r.review || "", by: r.by });
    setEditId(r.id);
    setErrors({});
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const remove = (r) => {
    const next = rows.filter((x) => x.id !== r.id);
    setRows(next);
    writeJSON(storeKey, next);
    if (editId === r.id) reset();
    toast("Assessment deleted");
  };

  const pages = Math.max(1, Math.ceil(rows.length / DA_PAGE));
  const cur = Math.min(page, pages);
  const start = (cur - 1) * DA_PAGE;
  const slice = rows.slice(start, start + DA_PAGE);
  const pageNums = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => Math.abs(n - cur) <= 2);

  const area = (k, label, max = DA_MAX, ph = "") => (
    <Fld id={`da-${k}`} label={label}>
      <div className="pl-ta">
        <textarea id={`da-${k}`} className="pl-textarea tall" rows={4} maxLength={max} placeholder={ph} value={f[k]} onChange={set(k)} aria-invalid={k === "subj" || k === "obj" || k === "assess" ? inv("clin") : undefined} />
        <span className="pl-count">{f[k].length} / {max}</span>
      </div>
    </Fld>
  );

  return (
    <div className="fx pl da">
      <div className="pl-top">
        <button type="button" className="fx-exit" onClick={onExit}><ArrowLeft size={14} /> Back to Patient Details</button>
      </div>

      <header className="pl-head">
        <span className="pl-head-ic"><Stethoscope size={18} strokeWidth={1.8} /></span>
        <div><h2>Doctor Assessment</h2><p>Record and manage doctor assessments</p></div>
      </header>

      {/* assessment form */}
      <section className="fx-card" ref={formRef} aria-label={editId ? "Edit doctor assessment" : "New doctor assessment"}>
        <div className="pl-form">
          <div className="da-grid1">
            <Fld id="da-pid" label="Patient ID"><input id="da-pid" className="inv-f da-ro" readOnly value={info.pid} /></Fld>
            <Fld id="da-pname" label="Patient Name"><input id="da-pname" className="inv-f da-ro" readOnly value={info.name} /></Fld>
            <Fld id="da-uhid" label="UHID No."><input id="da-uhid" className="inv-f da-ro" readOnly value={info.uhid} /></Fld>
            <Fld id="da-ag" label="Age / Gender"><input id="da-ag" className="inv-f da-ro" readOnly value={info.ag} /></Fld>
            <Fld id="da-d" label="Date" err={errors.dt}>
              <input id="da-d" type="date" className="inv-f" value={f.d} onChange={set("d")} aria-invalid={inv("dt")} />
            </Fld>
            <Fld id="da-t" label="Time">
              <input id="da-t" type="time" className="inv-f" value={f.t} onChange={set("t")} aria-invalid={inv("dt")} />
            </Fld>
          </div>

          <div className="da-grid2">
            <Fld id="da-enc" label="Encounter No."><input id="da-enc" className="inv-f da-ro" readOnly value={info.enc} /></Fld>
            <Fld id="da-consultant" label="Consultant" err={errors.consultant}>
              <Sel id="da-consultant" value={f.consultant} onChange={set("consultant")} options={docOptions} ph="Select consultant" invalid={inv("consultant")} />
            </Fld>
            <Fld id="da-type" label="Assessment Type" err={errors.type}>
              <Sel id="da-type" value={f.type} onChange={set("type")} options={DA_TYPES} ph="Select type" invalid={inv("type")} />
            </Fld>
            <Fld id="da-priority" label="Priority" err={errors.priority}>
              <Sel id="da-priority" value={f.priority} onChange={set("priority")} options={DA_PRIORITY} ph="Select priority" invalid={inv("priority")} />
            </Fld>
          </div>

          <div className="da-grid3">
            {area("subj", "Subjective (Patient Complaints)")}
            {area("obj", "Objective (Clinical Findings)")}
            {area("assess", "Assessment / Diagnosis")}
          </div>
          {errors.clin && <span className="cc-err" role="alert">{errors.clin}</span>}

          <div className="da-grid3">
            {area("plan", "Plan")}
            {area("advice", "Advice / Instructions")}
            <div className="da-side">
              <Fld id="da-review" label="Next Review Date" err={errors.review}>
                <input id="da-review" type="date" className="inv-f" value={f.review} onChange={set("review")} aria-invalid={inv("review")} />
              </Fld>
              <Fld id="da-by" label="Recorded By" err={errors.by}>
                <Sel id="da-by" value={f.by} onChange={set("by")} options={docOptions} ph="Select doctor" invalid={inv("by")} />
              </Fld>
            </div>
          </div>

          <div className="pl-actions">
            <button type="button" className="nd-btn ghost" onClick={reset}><RotateCcw size={14} /> Reset</button>
            <button type="button" className="nd-btn primary" onClick={save}><Save size={14} /> {editId ? "Update Assessment" : "Save Assessment"}</button>
          </div>
        </div>
      </section>

      {/* assessment history */}
      <section className="fx-card" aria-label="Assessment history">
        <header className="fx-top">
          <span className="cc-details-ic"><ClipboardList size={15} strokeWidth={1.8} /></span>
          <div><h2>Assessment History</h2></div>
        </header>

        <div className="ncp-table-card fx-inner">
          <div className="ncp-scroll">
            <table className="ncp-table pl-table da-table">
              <colgroup>
                <col style={{ width: "5%" }} /><col style={{ width: "10%" }} /><col style={{ width: "10%" }} /><col style={{ width: "14%" }} /><col style={{ width: "17%" }} />
                <col style={{ width: "12%" }} /><col style={{ width: "15%" }} /><col style={{ width: "9%" }} /><col style={{ width: "8%" }} />
              </colgroup>
              <thead>
                <tr>
                  <th>S. No.</th><th>Date &amp; Time</th><th>Assessment Type</th><th>Subjective (Complaints)</th><th>Objective (Findings)</th>
                  <th>Assessment / Diagnosis</th><th>Plan (Summary)</th><th>Recorded By</th><th className="pl-c">Action</th>
                </tr>
              </thead>
              <tbody>
                {slice.map((r, i) => (
                  <tr key={r.id}>
                    <td>{start + i + 1}</td>
                    <td>{dmy(r.d)} {r.t}</td>
                    <td>{r.type}</td>
                    <td>{r.subj || "-"}</td>
                    <td>{r.obj || "-"}</td>
                    <td>{r.assess || "-"}</td>
                    <td>{daSummary(r.plan)}</td>
                    <td>{r.by}</td>
                    <td className="pl-c">
                      <div className="pl-acts">
                        <button type="button" className="pl-act edit" onClick={() => edit(r)} aria-label={`Edit assessment of ${dmy(r.d)} ${r.t}`}><Pencil size={13} /></button>
                        <button type="button" className="pl-act del" onClick={() => setDel(r)} aria-label={`Delete assessment of ${dmy(r.d)} ${r.t}`}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!slice.length && <tr><td colSpan={9} className="pl-none">No assessments recorded yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        <div className="sr-foot">
          <span>{rows.length ? `Showing ${start + 1} to ${start + slice.length} of ${rows.length} entries` : "Showing 0 entries"}</span>
          <div className="sr-pager" role="navigation" aria-label="Pagination">
            <button type="button" aria-label="Previous page" disabled={cur === 1} onClick={() => setPage(cur - 1)}><ChevronLeft size={14} /></button>
            {pageNums.map((n) => <button key={n} type="button" className={n === cur ? "on" : ""} aria-current={n === cur ? "page" : undefined} onClick={() => setPage(n)}>{n}</button>)}
            <button type="button" aria-label="Next page" disabled={cur === pages} onClick={() => setPage(cur + 1)}><ChevronRight size={14} /></button>
          </div>
        </div>
      </section>

      {del && createPortal(
        <ConfirmDialog title="Delete assessment" message={`Delete the ${del.type} of ${dmy(del.d)} ${del.t}?`} confirmLabel="Delete" danger onConfirm={() => remove(del)} onClose={() => setDel(null)} />,
        document.body,
      )}
    </div>
  );
}

/* =====================================================================
   SCREEN: Multidisciplinary Care Plan
   Team filter chips, team table, care plan, night plan and vitals trend.
   (Vitals Trend card lives in PatientVitalChart.jsx.)
===================================================================== */
const MDT_FILTERS = [
  { key: "All", tone: "all", icon: null },
  { key: "Doctor", tone: "doctor", icon: Stethoscope },
  { key: "Nurse", tone: "nurse", icon: HeartPulse },
  { key: "Dietician", tone: "dietician", icon: Apple },
  { key: "Physiotherapist", tone: "physio", icon: PersonStanding },
];
const MDT_TEAM = [
  { id: "m1", group: "Doctor", role: "Consultant", name: "Dr. Kavitha Gautham K S", dept: "General Medicine", desig: "Consultant Physician", at: "24/07/2026 20:06" },
  { id: "m2", group: "Doctor", role: "Doctor", name: "Dr. Aravindh R", dept: "Pulmonology", desig: "Resident Medical Officer", at: "25/07/2026 09:15" },
  { id: "m3", group: "Nurse", role: "Nurse", name: "Anitha M", dept: "Nursing", desig: "Staff Nurse", at: "24/07/2026 20:10" },
  { id: "m4", group: "Nurse", role: "Nurse", name: "Parameswari", dept: "Nursing", desig: "Staff Nurse", at: "25/07/2026 20:10" },
  { id: "m5", group: "Dietician", role: "Dietician", name: "Surya R", dept: "Diet & Nutrition", desig: "Dietician", at: "25/07/2026 11:30" },
  { id: "m6", group: "Physiotherapist", role: "Physiotherapist", name: "Kavitha S", dept: "Physiotherapy", desig: "Physiotherapist", at: "25/07/2026 11:30" },
];
const MDT_TONE = { Doctor: "doctor", Nurse: "nurse", Dietician: "dietician", Physiotherapist: "physio" };

const MDT_CARE_ROWS = [
  {
    id: "c1", date: "25/07/2026",
    assessment: ["High grade fever,", "cough,", "breathlessness"],
    diagnosis: ["Pneumonia"],
    objectives: ["Improve oxygenation", "Reduce fever", "Prevent complications"],
    plan: ["IV antibiotics", "Oxygen therapy", "Hydration"],
    action: ["Vitals monitoring", "Medication given", "Encouraged fluids"],
    evaluation: ["Fever reduced", "SPO2 improved to 96%", "Patient stable"],
    by: "Anitha M",
  },
  {
    id: "c2", date: "26/07/2026",
    assessment: ["Improved", "breathing,", "appetite fair"],
    diagnosis: ["Pneumonia", "(Improving)"],
    objectives: ["Maintain stability", "Improve nutrition", "Early mobilization"],
    plan: ["Continue medications", "High protein diet", "Breathing exercises"],
    action: ["Assisted ambulation", "Diet given", "Incentive spirometry"],
    evaluation: ["Fever improving", "No distress", "Patient stable"],
    by: "Parameswari",
  },
  {
    id: "c3", date: "27/07/2026",
    assessment: ["No fever, mild cough"],
    diagnosis: ["Pneumonia", "(Recovering)"],
    objectives: ["Continue recovery", "Discharge planning"],
    plan: ["Oral medication", "Review and plan discharge"],
    action: ["Education given", "Discharge instructions"],
    evaluation: ["Cough reducing", "Possible discharge tomorrow"],
    by: "Dr. Aravindh R",
  },
];
const MDT_NIGHT = [
  ["20:00", "Vitals monitoring"], ["22:00", "Medication - IV Antibiotics"], ["00:00", "Vitals monitoring"],
  ["02:00", "SPO2 monitoring"], ["04:00", "Vitals monitoring"], ["06:00", "Morning blood sample"],
];

function Lines({ items }) {
  return items.map((t, i) => <div key={i}>{t}</div>);
}

function MultidisciplinaryCarePlan() {
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);

  const counts = useMemo(() => {
    const c = { All: MDT_TEAM.length };
    MDT_TEAM.forEach((m) => { c[m.group] = (c[m.group] || 0) + 1; });
    return c;
  }, []);
  const rows = filter === "All" ? MDT_TEAM : MDT_TEAM.filter((m) => m.group === filter);

  const dialog = selected && (
    <Modal
      title={selected.name}
      subtitle={`${selected.role} · ${selected.dept}`}
      width={460}
      onClose={() => setSelected(null)}
      footer={<button type="button" className="nd-btn ghost" onClick={() => setSelected(null)}>Close</button>}
    >
      <dl className="mdt-detail">
        <dt>Role</dt><dd><span className={`mdt-role ${MDT_TONE[selected.group]}`}>{selected.role}</span></dd>
        <dt>Name</dt><dd>{selected.name}</dd>
        <dt>Department</dt><dd>{selected.dept}</dd>
        <dt>Designation</dt><dd>{selected.desig}</dd>
        <dt>Assigned On</dt><dd>{selected.at}</dd>
      </dl>
    </Modal>
  );

  return (
    <div className="mdt">
      {/* team filter chips */}
      <div className="mdt-filters" role="group" aria-label="Filter team by role">
        {MDT_FILTERS.map(({ key, tone, icon: Icon }) => (
          <button
            key={key}
            type="button"
            className={`mdt-chip ${tone}${filter === key ? " on" : ""}`}
            aria-pressed={filter === key}
            onClick={() => setFilter(key)}
          >
            <span className="mdt-chip-l">{Icon && <Icon size={16} strokeWidth={1.8} />}{key}</span>
            <span className="mdt-badge">{counts[key] || 0}</span>
          </button>
        ))}
      </div>

      {/* multidisciplinary team */}
      <section className="pa-card" aria-label="Multidisciplinary team">
        <header className="pa-card-head"><Users size={18} strokeWidth={1.7} /><h2>Multidisciplinary Team</h2></header>
        <div className="pa-card-body mdt-flush">
          <div className="mdt-scroll">
            <table className="mdt-table mdt-team">
              <colgroup>
                <col style={{ width: "13%" }} /><col style={{ width: "20%" }} /><col style={{ width: "17%" }} />
                <col style={{ width: "19%" }} /><col style={{ width: "21%" }} /><col style={{ width: "10%" }} />
              </colgroup>
              <thead>
                <tr><th>Role</th><th>Name</th><th>Department</th><th>Designation</th><th>Assigned On</th><th className="c">Action</th></tr>
              </thead>
              <tbody>
                {rows.map((m) => (
                  <tr key={m.id}>
                    <td><span className={`mdt-role ${MDT_TONE[m.group]}`}>{m.role}</span></td>
                    <td>{m.name}</td>
                    <td>{m.dept}</td>
                    <td>{m.desig}</td>
                    <td>{m.at}</td>
                    <td className="c">
                      <button type="button" className="mdt-eye" onClick={() => setSelected(m)} aria-label={`View ${m.name}`}><Eye size={15} /></button>
                    </td>
                  </tr>
                ))}
                {!rows.length && <tr><td colSpan={6} className="mdt-none">No team members found.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* care plan + night plan */}
      <div className="mdt-row">
        <section className="pa-card" aria-label="Care plan">
          <header className="pa-card-head"><ClipboardList size={18} strokeWidth={1.7} /><h2>Care Plan</h2></header>
          <div className="pa-card-body mdt-flush">
            <div className="mdt-scroll">
              <table className="mdt-table mdt-care">
                <colgroup>
                  <col style={{ width: "9%" }} /><col style={{ width: "13%" }} /><col style={{ width: "11%" }} /><col style={{ width: "14%" }} />
                  <col style={{ width: "14%" }} /><col style={{ width: "14%" }} /><col style={{ width: "15%" }} /><col style={{ width: "10%" }} />
                </colgroup>
                <thead>
                  <tr>
                    <th className="c">Date</th><th className="c">Assessment</th><th className="c">Diagnosis / Problem</th><th className="c">Care Objectives</th>
                    <th className="c">Plan Of Care</th><th className="c">Nursing Action / Implementation</th><th className="c">Evaluation / Progress Note</th><th className="c">Name</th>
                  </tr>
                </thead>
                <tbody>
                  {MDT_CARE_ROWS.map((r) => (
                    <tr key={r.id}>
                      <td className="c">{r.date}</td>
                      <td><Lines items={r.assessment} /></td>
                      <td className="c"><Lines items={r.diagnosis} /></td>
                      <td><Lines items={r.objectives} /></td>
                      <td><Lines items={r.plan} /></td>
                      <td><Lines items={r.action} /></td>
                      <td><Lines items={r.evaluation} /></td>
                      <td className="c">{r.by}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="pa-card" aria-label="Night plan">
          <header className="pa-card-head"><Moon size={18} strokeWidth={1.7} /><h2>Night Plan</h2></header>
          <div className="pa-card-body mdt-flush">
            <table className="mdt-table mdt-night">
              <colgroup><col style={{ width: "30%" }} /><col style={{ width: "70%" }} /></colgroup>
              <thead><tr><th>Time</th><th>Plan / Action</th></tr></thead>
              <tbody>
                {MDT_NIGHT.map(([time, plan]) => <tr key={time}><td>{time}</td><td>{plan}</td></tr>)}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* vitals trend (component is in PatientVitalChart.jsx) */}
      <VitalsTrend />

      {dialog && createPortal(dialog, document.body)}
    </div>
  );
}

/* =====================================================================
   SCREEN: Prescription  (order entry, Current / Favourites / History / Drug Request tabs, 3-day adherence grid)
===================================================================== */

const RX_CATALOG = [
  { name: "Paracetamol", product: "Tab. Paracetamol 650 mg", dosage: "650", unit: "mg", route: "Oral", instr: "After food", freq: "TDS" },
  { name: "Insulin Regular", product: "Inj. Insulin Regular 100 IU/ml", dosage: "10", unit: "units", route: "Subcutaneous", instr: "Before food", freq: "TDS" },
  { name: "Ceftriaxone", product: "Inj. Ceftriaxone 1 gm", dosage: "1", unit: "gm", route: "IV", instr: "Slow IV push", freq: "BD" },
  { name: "Amlodipine", product: "Tab. Amlodipine 5 mg", dosage: "5", unit: "mg", route: "Oral", instr: "After breakfast", freq: "OD" },
  { name: "Pantoprazole", product: "Tab. Pantoprazole 40 mg", dosage: "40", unit: "mg", route: "Oral", instr: "Before breakfast", freq: "OD" },
  { name: "Metformin", product: "Tab. Metformin 500 mg", dosage: "500", unit: "mg", route: "Oral", instr: "After food", freq: "BD" },
  { name: "Ondansetron", product: "Inj. Ondansetron 4 mg", dosage: "4", unit: "mg", route: "IV", instr: "When nauseated", freq: "TDS" },
  { name: "Atorvastatin", product: "Tab. Atorvastatin 20 mg", dosage: "20", unit: "mg", route: "Oral", instr: "At bedtime", freq: "HS" },
  { name: "Enoxaparin", product: "Inj. Enoxaparin 40 mg", dosage: "40", unit: "mg", route: "Subcutaneous", instr: "Rotate sites", freq: "OD" },
  { name: "Furosemide", product: "Inj. Furosemide 20 mg/2 ml", dosage: "40", unit: "mg", route: "IV", instr: "Slow IV push", freq: "BD" },
  { name: "Azithromycin", product: "Tab. Azithromycin 500 mg", dosage: "500", unit: "mg", route: "Oral", instr: "1 hour before food", freq: "OD" },
  { name: "Salbutamol", product: "Neb. Salbutamol 2.5 mg", dosage: "2.5", unit: "mg", route: "Inhalation", instr: "Nebulise 10 min", freq: "SOS" },
];
const RX_UNITS = ["mg", "gm", "mcg", "ml", "units", "tablet", "drops"];
const RX_ROUTES = ["Oral", "IV", "IM", "Subcutaneous", "Topical", "Inhalation", "Sublingual"];
const RX_INSTR = ["After food", "Before food", "With food", "At bedtime", "Slow IV push", "When required"];
const RX_FREQS = ["OD", "BD", "TDS", "QID", "HS", "SOS"];
const RX_FREQ_SLOTS = { OD: ["morning"], BD: ["morning", "evening"], TDS: ["morning", "afternoon", "night"], QID: ["morning", "afternoon", "evening", "night"], HS: ["night"], SOS: [] };
const RX_SLOTS = ["morning", "afternoon", "evening", "night"];
const RX_TABS = ["Current Prescription", "Favorite Medications", "Prescription History", "Drug Request Form"];
const RX_FAV_KEY = "bl-fav-meds"; /* favourite medicines, shared by all patients */
const RX_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const rxLongDate = (iso) => { const [y, m, d] = iso.split("-").map(Number); return `${d} ${RX_MONTHS[m - 1]} ${y}`; };
const RX_ADH_SEED = [
  { id: "a1", name: "Paracetamol", dosage: "650 mg", slots: ["morning", "afternoon", "evening", "night"] },
  { id: "a2", name: "Insulin", dosage: "10 Units", slots: ["morning", "evening"] },
  { id: "a3", name: "Ceftriaxone", dosage: "1 gm IV", slots: ["morning", "evening"] },
  { id: "a4", name: "Amlodipine", dosage: "5 mg", slots: ["morning"] },
  { id: "a5", name: "Pantoprazole", dosage: "40 mg", slots: ["morning"] },
];
const rxSeed = () => {
  const y = addDaysISO(todayISO(), -1);
  const marks = {};
  RX_ADH_SEED.forEach((m) => m.slots.forEach((s) => { marks[`${m.id}|${y}|${s}`] = "taken"; }));
  marks[`a1|${y}|evening`] = "missed";
  return { active: [], history: [], requests: [], marks };
};
const blankRx = () => ({ drug: "", dosage: "", unit: "", route: "", instr: "", days: "", pat: "", freq: "", st: nowHHMM(), qty: "", notes: "", disch: false, product: "" });
const blankReq = () => ({ drug: "", qty: "", priority: "Routine", reason: "" });
const splitDose = (s) => { const m = String(s || "").match(/^([\d.]+)\s*(.*)$/); return m ? [m[1], m[2]] : ["", ""]; };

function RxOpt({ icon: Icon, label, onClick, danger }) {
  return <button type="button" className={`sr-opt${danger ? " rx-del" : ""}`} onClick={onClick} aria-label={label} title={label}><Icon size={14} /></button>;
}

function Prescription({ patient }) {
  const { toast } = useNurse();
  const storeKey = `bl-prescription-${patient.id}`;
  const [d, setD] = useState(() => rxSeed());
  const [f, setF] = useState(blankRx);
  const [req, setReq] = useState(blankReq);
  const [errors, setErrors] = useState({});
  const [tab, setTab] = useState(RX_TABS[0]);
  const [sugOpen, setSugOpen] = useState(false);
  const [favs, setFavs] = useState([]);
  const [del, setDel] = useState(null);
  const topRef = useRef(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    const saved = readJSON(storeKey, null);
    setD(saved && typeof saved === "object" ? { ...rxSeed(), ...saved } : rxSeed());
    setF(blankRx()); setReq(blankReq()); setErrors({}); setTab(RX_TABS[0]);
  }, [storeKey]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const v = readJSON(RX_FAV_KEY, []); setFavs(Array.isArray(v) ? v : []); }, []);

  const persist = (next) => { setD(next); writeJSON(storeKey, next); };
  const today = todayISO();
  const days3 = [[addDaysISO(today, -1), "Yesterday"], [today, "Today"], [addDaysISO(today, 1), "Tomorrow"]];

  const setField = (k) => (e) => {
    const v = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setF((x) => ({ ...x, [k]: v, ...(k === "drug" ? { product: "" } : {}) }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: "" }));
  };
  const matches = useMemo(() => {
    const q = f.drug.trim().toLowerCase();
    return RX_CATALOG.filter((c) => !q || c.name.toLowerCase().includes(q) || c.product.toLowerCase().includes(q)).slice(0, 6);
  }, [f.drug]);
  const isFav = (name) => favs.some((x) => x.name === name);
  const toggleFav = (c) => {
    const next = isFav(c.name) ? favs.filter((x) => x.name !== c.name) : [...favs, c];
    setFavs(next); writeJSON(RX_FAV_KEY, next);
    toast(isFav(c.name) ? `${c.name} removed from favorites` : `${c.name} added to favorites`);
  };
  const fillFrom = (c) => { setF((x) => ({ ...x, drug: c.name, product: c.product || "", dosage: c.dosage, unit: c.unit, route: c.route, instr: c.instr, freq: c.freq })); setErrors({}); };
  const pick = (c) => { fillFrom(c); setSugOpen(false); };
  const reset = () => { setF(blankRx()); setErrors({}); setSugOpen(false); };

  const add = () => {
    const name = f.drug.trim();
    const err = {};
    if (!name) err.drug = "Drug name is required";
    if (!f.freq) err.freq = "Frequency is required";
    if (f.dosage && !(Number(f.dosage) > 0)) err.dosage = "Enter a valid dosage";
    if (f.days && !(Number.isInteger(Number(f.days)) && Number(f.days) > 0)) err.days = "Whole days only";
    if (f.qty && !(Number(f.qty) > 0)) err.qty = "Invalid quantity";
    if (!err.drug && d.active.some((r) => r.drug.toLowerCase() === name.toLowerCase() && r.freq === f.freq)) err.drug = `${name} (${f.freq}) is already prescribed`;
    setErrors(err);
    if (Object.keys(err).length) return;
    const dose = f.dosage ? `${f.dosage}${f.unit ? ` ${f.unit}` : ""}` : "-";
    const cat = RX_CATALOG.find((c) => c.name.toLowerCase() === name.toLowerCase());
    const row = {
      id: `rx${Date.now()}`, drug: name, product: f.product || cat?.product || `${name}${f.dosage ? ` ${f.dosage}${f.unit ? ` ${f.unit}` : ""}` : ""}`,
      instr: f.instr || "-", dosage: dose, freq: f.freq, sd: today, st: f.st || nowHHMM(), days: f.days, route: f.route || "-", notes: f.notes.trim(),
      disch: f.disch, qty: f.qty, by: patient.doctor, createdBy: NURSE.name, slots: RX_FREQ_SLOTS[f.freq] || [],
      end: f.days ? addDaysISO(today, Number(f.days)) : "",
    };
    persist({ ...d, active: [row, ...d.active] });
    reset();
    toast(`${name} prescribed for ${patient.name}`);
  };

  const stopRx = (r) => {
    persist({ ...d, active: d.active.filter((x) => x.id !== r.id), history: [{ ...r, stopped: `${dmy(today)} ${nowHHMM()}` }, ...d.history] });
    toast(`${r.drug} moved to history`);
  };
  const removeRx = (list, r) => {
    persist({ ...d, [list]: d[list].filter((x) => x.id !== r.id) });
    setDel(null);
    toast(`${r.drug} deleted`);
  };
  const reorder = (r) => {
    const [dosage, unit] = splitDose(r.dosage);
    setF({ ...blankRx(), drug: r.drug, product: r.product, dosage, unit, route: r.route === "-" ? "" : r.route, instr: r.instr === "-" ? "" : r.instr, freq: r.freq, days: r.days || "" });
    setTab(RX_TABS[0]);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const useFav = (c) => { fillFrom(c); setTab(RX_TABS[0]); topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }); };

  const submitReq = () => {
    const err = {};
    if (!req.drug.trim()) err.rdrug = "Drug name is required";
    if (!(Number(req.qty) > 0)) err.rqty = "Enter a quantity";
    if (!req.reason.trim()) err.rreason = "Reason is required";
    setErrors(err);
    if (Object.keys(err).length) return;
    const row = { id: `rq${Date.now()}`, drug: req.drug.trim(), qty: req.qty, priority: req.priority, reason: req.reason.trim(), by: NURSE.name, at: `${dmy(today)} ${nowHHMM()}`, status: "Requested" };
    persist({ ...d, requests: [row, ...d.requests] });
    setReq(blankReq());
    toast(`Drug request sent for ${row.drug}`);
  };
  const cancelReq = (r) => persist({ ...d, requests: d.requests.map((x) => (x.id === r.id ? { ...x, status: "Cancelled" } : x)) });

  /* adherence */
  const adhMeds = useMemo(() => [...RX_ADH_SEED, ...d.active.map((r) => ({ id: r.id, name: r.drug, dosage: r.dosage, slots: r.slots, sd: r.sd, end: r.end }))], [d.active]);
  const cellState = (m, iso, slot) => {
    if (!m.slots.includes(slot)) return "none";
    if ((m.sd && iso < m.sd) || (m.end && iso >= m.end)) return "none";
    const mk = d.marks[`${m.id}|${iso}|${slot}`];
    if (mk) return mk;
    return iso < today ? "missed" : "pending";
  };
  const cycle = (m, iso, slot) => {
    if (iso > today) return;
    const cur = cellState(m, iso, slot);
    if (cur === "none") return;
    const key = `${m.id}|${iso}|${slot}`;
    const marks = { ...d.marks };
    if (cur === "taken") marks[key] = "missed";
    else if (cur === "missed" && iso === today) delete marks[key];
    else marks[key] = "taken";
    persist({ ...d, marks });
  };
  const editMed = (m) => {
    const [dosage, unit] = splitDose(m.dosage);
    setF({ ...blankRx(), drug: m.name, dosage, unit });
    setTab(RX_TABS[0]);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    toast(`${m.name} loaded into the prescription form`);
  };

  const scrollTable = (dx) => scrollRef.current?.scrollBy({ left: dx, behavior: "smooth" });
  const emptyRow = (cols, msg, sub) => (
    <tr className="inv-empty"><td colSpan={cols} className="rx-empty-td">
      <div className="rx-empty"><span className="rx-empty-ic"><FileText size={26} strokeWidth={1.6} /></span><b>{msg}</b>{sub && <small>{sub}</small>}</div>
    </td></tr>
  );
  const cellIcon = (st) => {
    if (st === "taken") return <CircleCheck size={17} className="rx-c-taken" />;
    if (st === "missed") return <CircleX size={17} className="rx-c-missed" />;
    if (st === "pending") return <Clock size={16} className="rx-c-pend" />;
    return <Minus size={13} className="rx-c-none" />;
  };

  return (
    <div className="fx rx" ref={topRef}>
      <datalist id="rx-units">{RX_UNITS.map((o) => <option key={o} value={o} />)}</datalist>
      <datalist id="rx-routes">{RX_ROUTES.map((o) => <option key={o} value={o} />)}</datalist>
      <datalist id="rx-instr">{RX_INSTR.map((o) => <option key={o} value={o} />)}</datalist>

      <section className="fx-card rx-card" aria-label="Prescription entry">
        <div className="rx-r1">
          <Fld id="rx-drug" label="Drug Name" err={errors.drug} className="rx-drugf">
            <div className="rx-search">
              <input id="rx-drug" className="inv-f" placeholder="Search drug name..." autoComplete="off" value={f.drug} onChange={setField("drug")}
                onFocus={() => setSugOpen(true)} onBlur={() => setSugOpen(false)} onKeyDown={(e) => { if (e.key === "Escape") setSugOpen(false); }}
                role="combobox" aria-expanded={sugOpen} aria-controls="rx-sug" aria-invalid={!!errors.drug || undefined} />
              <Search size={14} />
              {sugOpen && matches.length > 0 && (
                <ul id="rx-sug" className="rx-sug" role="listbox">
                  {matches.map((c) => (
                    <li key={c.name} role="option" aria-selected="false" onMouseDown={(e) => { e.preventDefault(); pick(c); }}>
                      <span><b>{c.name}</b><small>{c.product}</small></span>
                      <button type="button" className={isFav(c.name) ? "on" : ""} aria-label={`${isFav(c.name) ? "Remove" : "Add"} ${c.name} favorite`} onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); toggleFav(c); }}>
                        <Star size={13} fill={isFav(c.name) ? "currentColor" : "none"} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Fld>
          <Fld id="rx-dosage" label="Dosage" err={errors.dosage}><input id="rx-dosage" className="inv-f" inputMode="decimal" placeholder="Enter dosage" value={f.dosage} onChange={setField("dosage")} aria-invalid={!!errors.dosage || undefined} /></Fld>
          <Fld id="rx-unit" label="Unit"><input id="rx-unit" className="inv-f" list="rx-units" placeholder="Unit" value={f.unit} onChange={setField("unit")} /></Fld>
          <Fld id="rx-route" label="Route"><input id="rx-route" className="inv-f" list="rx-routes" placeholder="Route" value={f.route} onChange={setField("route")} /></Fld>
          <Fld id="rx-instr" label="Instruction"><input id="rx-instr" className="inv-f" list="rx-instr" placeholder="Instruction" value={f.instr} onChange={setField("instr")} /></Fld>
          <Fld id="rx-days" label="Days" err={errors.days}><input id="rx-days" className="inv-f" inputMode="numeric" placeholder="Days" value={f.days} onChange={setField("days")} aria-invalid={!!errors.days || undefined} /></Fld>
        </div>

        <div className="rx-r2">
          <Fld id="rx-pat" label="Select">
            <select id="rx-pat" className="inv-f inv-sel" value={f.pat} onChange={setField("pat")}>
              <option value="">Select patient</option>
              <option value={patient.id}>{patient.name}</option>
            </select>
          </Fld>
          <Fld id="rx-freq" label="Frequency" req err={errors.freq}>
            <select id="rx-freq" className="inv-f inv-sel" value={f.freq} onChange={setField("freq")} aria-invalid={!!errors.freq || undefined}>
              <option value="">Select frequency</option>
              {RX_FREQS.map((o) => <option key={o}>{o}</option>)}
            </select>
          </Fld>
          <Fld id="rx-st" label="Start Time"><input id="rx-st" type="time" className="inv-f" value={f.st} onChange={setField("st")} /></Fld>
          <Fld id="rx-qty" label="Quantity" err={errors.qty}><input id="rx-qty" className="inv-f" inputMode="numeric" placeholder="Quantity" value={f.qty} onChange={setField("qty")} aria-invalid={!!errors.qty || undefined} /></Fld>
          <Fld id="rx-notes" label="Notes"><textarea id="rx-notes" className="ncp-textarea" placeholder="Add notes..." value={f.notes} onChange={setField("notes")} /></Fld>
          <div className="rx-r2-end">
            <label className="rx-chk"><input type="checkbox" checked={f.disch} onChange={setField("disch")} />Discharge Medication</label>
            <div className="rx-btns">
              <button type="button" className="rx-ib red" onClick={reset} aria-label="Reset form" title="Reset"><RotateCcw size={14} /></button>
              <button type="button" className="rx-ib" onClick={add} aria-label="Add prescription" title="Add prescription"><Plus size={15} /></button>
            </div>
          </div>
        </div>
      </section>

      <section className="fx-card rx-card" aria-label="Prescriptions">
        <div className="inv-tabs" role="tablist">
          {RX_TABS.map((t) => <button key={t} type="button" role="tab" aria-selected={tab === t} className={tab === t ? "on" : ""} onClick={() => setTab(t)}>{t}</button>)}
        </div>

        {tab === "Current Prescription" && (
          <>
            <div className="ncp-table-card fx-inner rx-tbl">
              <div className="ncp-scroll" ref={scrollRef}>
                <table className="ncp-table rx-table">
                  <thead><tr><th>Drug Name</th><th>Product+Strength</th><th>Instruction</th><th>Dosage</th><th>Frequency</th><th>Start Date</th><th>Duration</th><th>Route</th><th>Notes</th><th>Prescribed By</th><th className="inv-c">Options</th></tr></thead>
                  <tbody>
                    {d.active.length === 0 && emptyRow(11, "No prescription added yet", "Search and add a medicine to create a prescription.")}
                    {d.active.map((r) => (
                      <tr key={r.id} title={`Entered by ${r.createdBy}`}>
                        <td><b>{r.drug}</b></td><td>{r.product}</td><td>{r.instr}</td><td>{r.dosage}</td><td>{r.freq}</td>
                        <td>{dmy(r.sd)} {r.st}</td><td>{r.days ? `${r.days} Days` : "-"}</td><td>{r.route}</td>
                        <td>{r.notes || "-"}{r.disch && <span className="inv-pill req rx-tag">Discharge</span>}</td><td>{r.by}</td>
                        <td className="inv-c"><div className="rx-opts"><RxOpt icon={Square} label={`Stop ${r.drug}`} onClick={() => stopRx(r)} /><RxOpt icon={Trash2} danger label={`Delete ${r.drug}`} onClick={() => setDel({ list: "active", r })} /></div></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="rx-scrollbtns">
              <button type="button" onClick={() => scrollTable(-320)} aria-label="Scroll table left"><ChevronLeft size={14} /></button>
              <button type="button" onClick={() => scrollTable(320)} aria-label="Scroll table right"><ChevronRight size={14} /></button>
            </div>
          </>
        )}

        {tab === "Favorite Medications" && (
          <div className="ncp-table-card fx-inner rx-tbl"><div className="ncp-scroll">
            <table className="ncp-table rx-table rx-mid">
              <thead><tr><th>Drug Name</th><th>Product+Strength</th><th>Dosage</th><th>Frequency</th><th>Route</th><th>Instruction</th><th className="inv-c">Options</th></tr></thead>
              <tbody>
                {favs.length === 0 && emptyRow(7, "No favorite medicines yet", "Tap the star beside a medicine in the drug search to add it here.")}
                {favs.map((c) => (
                  <tr key={c.name}>
                    <td><b>{c.name}</b></td><td>{c.product}</td><td>{c.dosage} {c.unit}</td><td>{c.freq}</td><td>{c.route}</td><td>{c.instr}</td>
                    <td className="inv-c"><div className="rx-opts"><RxOpt icon={Plus} label={`Use ${c.name}`} onClick={() => useFav(c)} /><RxOpt icon={Trash2} danger label={`Remove ${c.name}`} onClick={() => toggleFav(c)} /></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div></div>
        )}

        {tab === "Prescription History" && (
          <div className="ncp-table-card fx-inner rx-tbl"><div className="ncp-scroll">
            <table className="ncp-table rx-table rx-mid">
              <thead><tr><th>Drug Name</th><th>Product+Strength</th><th>Dosage</th><th>Frequency</th><th>Start Date</th><th>Stopped On</th><th>Route</th><th>Prescribed By</th><th className="inv-c">Options</th></tr></thead>
              <tbody>
                {d.history.length === 0 && emptyRow(9, "No prescription history", "Stopped prescriptions appear here.")}
                {d.history.map((r) => (
                  <tr key={r.id}>
                    <td><b>{r.drug}</b></td><td>{r.product}</td><td>{r.dosage}</td><td>{r.freq}</td><td>{dmy(r.sd)} {r.st}</td><td>{r.stopped}</td><td>{r.route}</td><td>{r.by}</td>
                    <td className="inv-c"><div className="rx-opts"><RxOpt icon={RotateCcw} label={`Re-order ${r.drug}`} onClick={() => reorder(r)} /><RxOpt icon={Trash2} danger label={`Delete ${r.drug}`} onClick={() => setDel({ list: "history", r })} /></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div></div>
        )}

        {tab === "Drug Request Form" && (
          <>
            <div className="rx-req">
              <Fld id="rq-drug" label="Drug Name" req err={errors.rdrug}><input id="rq-drug" className="inv-f" placeholder="Drug not in stock / not listed" value={req.drug} onChange={(e) => { setReq((x) => ({ ...x, drug: e.target.value })); setErrors((x) => ({ ...x, rdrug: "" })); }} aria-invalid={!!errors.rdrug || undefined} /></Fld>
              <Fld id="rq-qty" label="Quantity" req err={errors.rqty}><input id="rq-qty" className="inv-f" inputMode="numeric" placeholder="Quantity" value={req.qty} onChange={(e) => { setReq((x) => ({ ...x, qty: e.target.value })); setErrors((x) => ({ ...x, rqty: "" })); }} aria-invalid={!!errors.rqty || undefined} /></Fld>
              <Fld id="rq-pri" label="Priority">
                <select id="rq-pri" className="inv-f inv-sel" value={req.priority} onChange={(e) => setReq((x) => ({ ...x, priority: e.target.value }))}><option>Routine</option><option>Urgent</option></select>
              </Fld>
              <Fld id="rq-reason" label="Reason" req err={errors.rreason} className="rx-req-wide"><input id="rq-reason" className="inv-f" placeholder="Reason for the request" value={req.reason} onChange={(e) => { setReq((x) => ({ ...x, reason: e.target.value })); setErrors((x) => ({ ...x, rreason: "" })); }} aria-invalid={!!errors.rreason || undefined} /></Fld>
              <button type="button" className="io-btn rx-req-btn" onClick={submitReq}><Save size={14} /> Submit Request</button>
            </div>
            <div className="ncp-table-card fx-inner rx-tbl"><div className="ncp-scroll">
              <table className="ncp-table rx-table rx-mid">
                <thead><tr><th>Drug Name</th><th>Qty</th><th>Priority</th><th>Reason</th><th>Requested By</th><th>Requested On</th><th>Status</th><th className="inv-c">Options</th></tr></thead>
                <tbody>
                  {d.requests.length === 0 && emptyRow(8, "No drug requests yet", "Submitted requests are listed here.")}
                  {d.requests.map((r) => (
                    <tr key={r.id} className={r.status === "Cancelled" ? "sr-cancelled" : ""}>
                      <td><b>{r.drug}</b></td><td>{r.qty}</td><td>{r.priority}</td><td>{r.reason}</td><td>{r.by}</td><td>{r.at}</td>
                      <td><span className={`inv-pill ${r.status === "Cancelled" ? "cancelled" : "req"}`}>{r.status}</span></td>
                      <td className="inv-c"><button type="button" className="inv-cancel" disabled={r.status === "Cancelled"} onClick={() => cancelReq(r)}><X size={12} /> Cancel</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div></div>
          </>
        )}
      </section>

      <section className="fx-card rx-card" aria-label="Medication adherence">
        <header className="rx-adh-head">
          <h2>Medication Adherence ( Last 3 Days )</h2>
          <div className="rx-legend" aria-label="Legend"><span><i className="g" />Taken</span><span><i className="r" />Missed</span><span><i className="n" />Not Scheduled</span></div>
        </header>
        <div className="ncp-table-card fx-inner rx-tbl"><div className="ncp-scroll">
          <table className="ncp-table rx-adh">
            <thead>
              <tr>
                <th rowSpan={2} className="rx-l">Medication</th><th rowSpan={2} className="rx-l">Dose</th>
                {days3.map(([iso, lbl]) => <th key={iso} colSpan={4} className="inv-c rx-day"><b>{rxLongDate(iso)}</b><small>{lbl}</small></th>)}
                <th rowSpan={2} className="inv-c">Action</th>
              </tr>
              <tr>{days3.map(([iso]) => RX_SLOTS.map((s) => <th key={`${iso}${s}`} className="inv-c rx-slot">{s[0].toUpperCase() + s.slice(1)}</th>))}</tr>
            </thead>
            <tbody>
              {adhMeds.map((m) => (
                <tr key={m.id}>
                  <td><b>{m.name}</b></td><td>{m.dosage}</td>
                  {days3.map(([iso]) => RX_SLOTS.map((s) => {
                    const st = cellState(m, iso, s);
                    const live = st !== "none" && iso <= today;
                    return (
                      <td key={`${iso}${s}`} className="inv-c rx-cell">
                        {live
                          ? <button type="button" className="rx-cb" onClick={() => cycle(m, iso, s)} aria-label={`${m.name} ${s} ${rxLongDate(iso)}: ${st}. Click to change`} title={`${st[0].toUpperCase() + st.slice(1)} - click to change`}>{cellIcon(st)}</button>
                          : cellIcon(st)}
                      </td>
                    );
                  }))}
                  <td className="inv-c"><RxOpt icon={SquarePen} label={`Edit ${m.name}`} onClick={() => editMed(m)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div></div>
      </section>

      {del && createPortal(
        <ConfirmDialog title="Delete prescription" message={`Delete ${del.r.drug} from ${del.list === "active" ? "the current prescription" : "the prescription history"}?`} confirmLabel="Delete" danger onConfirm={() => removeRx(del.list, del.r)} onClose={() => setDel(null)} />,
        document.body,
      )}
    </div>
  );
}

/* =====================================================================
   SCREEN: Result  (Quick Result Summary, Recent Results, forms list with result entry)
===================================================================== */

const RS_KEY_TESTS = ["Complete Blood Count (CBC)", "Electrolytes", "Blood Sugar (Fasting)"];
const RS_TESTS = [...RS_KEY_TESTS, "Liver Function Test (LFT)", "Urine Routine & Microscopy", "Thyroid Profile (T3, T4, TSH)", "Renal Function Test", "Lipid Profile", "HbA1c"];
const RS_STATUSES = ["Normal", "Abnormal", "Critical"];
const RS_PILL = { Normal: "done", Abnormal: "req", Critical: "cancelled" };
const RS_LENS = [10, 25, 50, 100];
const rsAtTime = (at) => { const [d, t] = at.split(" "); return `${dmy(d)} ${t12(t.slice(0, 5))}`; };
const rsFormTime = (at) => { if (!at) return ""; const [d, t] = at.split(" "); return `${dmy(d)} ${t}`; };
const rsSeed = () => {
  const t = todayISO(), y = addDaysISO(t, -1), y2 = addDaysISO(t, -2);
  const r = (id, inv, value, at) => ({ id, inv, value, at, status: "Normal", remarks: "", by: NURSE.name });
  return {
    results: [
      r("r1", "Complete Blood Count (CBC)", "Hb: 12.4 g/dL, TLC: 7,800 /cumm", `${t} 09:30`),
      r("r2", "Electrolytes", "Na+: 138 mmol/L, K+: 4.2 mmol/L", `${t} 09:30`),
      r("r3", "Blood Sugar (Fasting)", "98 mg/dL", `${t} 09:30`),
      r("r4", "Liver Function Test (LFT)", "Bilirubin 0.8 mg/dL, SGOT 28 U/L, SGPT 32 U/L", `${y} 20:15`),
      r("r5", "Urine Routine & Microscopy", "Albumin nil, Sugar nil, Pus cells 1-2/hpf", `${y} 19:45`),
      r("r6", "Thyroid Profile (T3, T4, TSH)", "T3 1.2 ng/mL, T4 8.1 ug/dL, TSH 2.4 uIU/mL", `${y2} 10:20`),
    ],
    forms: [
      { id: "f1", name: "Doctor Assessment", kind: "IP", by: NURSE.name, cAt: `${y} 13:41:26`, doneBy: "", doneAt: "", status: "" },
      { id: "f2", name: "Nursing Assessment", kind: "IP", by: NURSE.name, cAt: `${y} 09:12:05`, doneBy: NURSE.name, doneAt: `${y} 09:30:40`, status: "Normal" },
      { id: "f3", name: "Investigation Request", kind: "IP", by: NURSE.name, cAt: `${t} 08:05:11`, doneBy: "", doneAt: "", status: "" },
      { id: "f4", name: "OP Consultation Form", kind: "OP", by: NURSE.name, cAt: `${y2} 11:20:48`, doneBy: NURSE.name, doneAt: `${y2} 11:44:02`, status: "Normal" },
    ],
  };
};
const blankEntry = (formId) => ({ formId, inv: "", value: "", status: "Normal", remarks: "" });

function ResultScreen({ patient }) {
  const { toast } = useNurse();
  const storeKey = `bl-result-${patient.id}`;
  const ipEnc = encounterOf(patient);
  const opEnc = `OP${ipEnc.slice(-6)}`;
  const [d, setD] = useState(() => rsSeed());
  const [showAll, setShowAll] = useState(false);
  const [openId, setOpenId] = useState("");
  const [enc, setEnc] = useState("All");
  const [view, setView] = useState("open");
  const [inclOp, setInclOp] = useState(true);
  const [resF, setResF] = useState("All");
  const [len, setLen] = useState(10);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [entry, setEntry] = useState(null);
  const [errors, setErrors] = useState({});
  const allRef = useRef(null);
  const entryRef = useRef(null);

  useEffect(() => {
    const saved = readJSON(storeKey, null);
    setD(saved && typeof saved === "object" ? { ...rsSeed(), ...saved } : rsSeed());
    setEntry(null); setErrors({}); setShowAll(false); setOpenId(""); setPage(1);
  }, [storeKey]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setPage(1); }, [enc, view, inclOp, resF, len, q]);

  const persist = (next) => { setD(next); writeJSON(storeKey, next); };
  const byNewest = useMemo(() => [...d.results].sort((a, b) => (a.at < b.at ? 1 : -1)), [d.results]);
  const summary = RS_KEY_TESTS.map((t) => ({ t, r: byNewest.find((x) => x.inv === t) }));
  const shownIds = summary.map((s) => s.r?.id).filter(Boolean);
  const recent = byNewest.filter((x) => !shownIds.includes(x.id)).slice(0, 3);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return d.forms
      .filter((f) => (view === "open" ? !f.doneAt : !!f.doneAt))
      .filter((f) => inclOp || f.kind !== "OP")
      .filter((f) => enc === "All" || (enc === ipEnc ? f.kind === "IP" : f.kind === "OP"))
      .filter((f) => resF === "All" || f.status === resF)
      .filter((f) => !needle || `${f.name} ${f.by} ${f.doneBy}`.toLowerCase().includes(needle))
      .sort((a, b) => (a.cAt < b.cAt ? 1 : -1));
  }, [d.forms, view, inclOp, enc, resF, q, ipEnc]);
  const pages = Math.max(1, Math.ceil(rows.length / len));
  const cur = Math.min(page, pages);
  const start = (cur - 1) * len;
  const slice = rows.slice(start, start + len);

  const openEntry = (f) => {
    setEntry(blankEntry(f.id)); setErrors({});
    setTimeout(() => entryRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
  };
  const setE = (k) => (e) => { setEntry((x) => ({ ...x, [k]: e.target.value })); if (errors[k]) setErrors((x) => ({ ...x, [k]: "" })); };
  const saveEntry = () => {
    const err = {};
    if (!entry.inv.trim()) err.inv = "Select or enter an investigation";
    if (!entry.value.trim()) err.value = "Result value is required";
    setErrors(err);
    if (Object.keys(err).length) return;
    const row = { id: `r${Date.now()}`, inv: entry.inv.trim(), value: entry.value.trim(), at: `${todayISO()} ${nowHHMM()}`, status: entry.status, remarks: entry.remarks.trim(), by: NURSE.name };
    const forms = d.forms.map((f) => (f.id === entry.formId ? { ...f, status: entry.status, doneBy: f.doneBy || NURSE.name, doneAt: f.doneAt || `${todayISO()} ${nowHHMMSS()}` } : f));
    persist({ results: [row, ...d.results], forms });
    setEntry(null);
    toast(`${row.inv} result saved`);
  };
  const email = () => {
    const lines = byNewest.map((r) => `${r.inv}: ${r.value} (${r.status}) - ${rsAtTime(r.at)}`);
    const body = `Patient: ${patient.name}\nEncounter: ${ipEnc}\n\n${lines.join("\n")}\n\nSent by ${NURSE.name}`;
    window.location.href = `mailto:?subject=${encodeURIComponent(`Results - ${patient.name} (${ipEnc})`)}&body=${encodeURIComponent(body)}`;
  };
  const toggleAll = () => {
    setShowAll((v) => !v);
    setTimeout(() => allRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 50);
  };
  const entryForm = entry ? d.forms.find((f) => f.id === entry.formId) : null;

  return (
    <div className="fx rs">
      <div className="rs-top">
        <section className="fx-card rs-card" aria-label="Quick result summary">
          <h2 className="rs-ttl"><FlaskConical size={14} /> Quick Result Summary</h2>
          <table className="ncp-table rs-mini">
            <thead><tr><th>Investigation</th><th>Latest Result</th><th>Date &amp; Time</th><th>Status</th></tr></thead>
            <tbody>
              {summary.map(({ t, r }) => (
                <tr key={t}>
                  <td>{t}</td><td>{r ? r.value : "-"}</td><td>{r ? rsAtTime(r.at) : "-"}</td>
                  <td>{r ? <span className={`inv-pill ${RS_PILL[r.status]}`}>{r.status}</span> : "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="rs-center"><button type="button" className="io-btn outline rs-sm" onClick={toggleAll} aria-expanded={showAll}>{showAll ? "Hide Results" : "View All Results"}</button></div>
        </section>

        <section className="fx-card rs-card" aria-label="Recent results">
          <h2 className="rs-ttl">Recent Results</h2>
          <ul className="rs-recent">
            {recent.length === 0 && <li className="rs-none">No other results yet.</li>}
            {recent.map((r) => (
              <li key={r.id}>
                <div className="rs-rrow">
                  <FlaskConical size={13} className="rs-ric" />
                  <span className="rs-rname">{r.inv}</span>
                  <span className="rs-rdate">{rsAtTime(r.at)}</span>
                  <span className={`inv-pill ${RS_PILL[r.status]}`}>{r.status}</span>
                  <button type="button" className={`rs-chev${openId === r.id ? " on" : ""}`} onClick={() => setOpenId(openId === r.id ? "" : r.id)} aria-expanded={openId === r.id} aria-label={`${openId === r.id ? "Hide" : "Show"} details of ${r.inv}`}><ChevronRight size={14} /></button>
                </div>
                {openId === r.id && <p className="rs-detail"><b>Result:</b> {r.value}{r.remarks && <> &middot; <b>Remarks:</b> {r.remarks}</>} &middot; <b>Entered by:</b> {r.by}</p>}
              </li>
            ))}
          </ul>
          <div className="rs-center"><button type="button" className="rs-link" onClick={toggleAll}>{showAll ? "Hide" : "View All"}</button></div>
        </section>
      </div>

      {showAll && (
        <section className="fx-card rs-card" aria-label="All results" ref={allRef}>
          <h2 className="rs-ttl"><FlaskConical size={14} /> All Results</h2>
          <div className="ncp-table-card fx-inner"><div className="ncp-scroll">
            <table className="ncp-table rs-mini">
              <thead><tr><th>Investigation</th><th>Result</th><th>Date &amp; Time</th><th>Entered By</th><th>Status</th></tr></thead>
              <tbody>
                {byNewest.map((r) => (
                  <tr key={r.id}><td>{r.inv}</td><td>{r.value}{r.remarks && <small className="rs-rem">{r.remarks}</small>}</td><td>{rsAtTime(r.at)}</td><td>{r.by}</td><td><span className={`inv-pill ${RS_PILL[r.status]}`}>{r.status}</span></td></tr>
                ))}
              </tbody>
            </table>
          </div></div>
        </section>
      )}

      <section className="fx-card rs-card" aria-label="Result forms">
        <div className="rs-filters">
          <div className="rs-inline"><label htmlFor="rs-enc">Search Encounter</label>
            <select id="rs-enc" className="inv-f inv-sel" value={enc} onChange={(e) => setEnc(e.target.value)}>
              <option>All</option><option value={ipEnc}>{ipEnc}</option>{inclOp && <option value={opEnc}>{opEnc}</option>}
            </select>
          </div>
          <div className="rs-seg" role="group" aria-label="Form status">
            <button type="button" className={view === "open" ? "on" : ""} aria-pressed={view === "open"} onClick={() => setView("open")}>Open Forms</button>
            <button type="button" className={view === "done" ? "on" : ""} aria-pressed={view === "done"} onClick={() => setView("done")}>Completed Forms</button>
          </div>
          <label className="rx-chk"><input type="checkbox" checked={inclOp} onChange={(e) => { setInclOp(e.target.checked); if (!e.target.checked && enc === opEnc) setEnc("All"); }} />Include IP/OP</label>
          <b className="rs-ipop">IP/OP</b>
          <div className="rs-inline rs-end"><label htmlFor="rs-res">Result</label>
            <select id="rs-res" className="inv-f inv-sel rs-short" value={resF} onChange={(e) => setResF(e.target.value)}>
              <option>All</option>{RS_STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <button type="button" className="io-btn outline rs-sm" onClick={email}><Mail size={14} /> Email</button>
        </div>

        {entry && (
          <div className="rs-entry" ref={entryRef} role="group" aria-label="Enter result">
            <h3>Enter Result <small>for {entryForm?.name}</small></h3>
            <datalist id="rs-tests">{RS_TESTS.map((t) => <option key={t} value={t} />)}</datalist>
            <div className="rs-entry-grid">
              <Fld id="rs-inv" label="Investigation" req err={errors.inv}><input id="rs-inv" className="inv-f" list="rs-tests" placeholder="Select or type investigation" value={entry.inv} onChange={setE("inv")} aria-invalid={!!errors.inv || undefined} /></Fld>
              <Fld id="rs-val" label="Result" req err={errors.value}><input id="rs-val" className="inv-f" placeholder="e.g. Hb: 12.4 g/dL" value={entry.value} onChange={setE("value")} aria-invalid={!!errors.value || undefined} /></Fld>
              <Fld id="rs-st" label="Status">
                <select id="rs-st" className="inv-f inv-sel" value={entry.status} onChange={setE("status")}>{RS_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
              </Fld>
              <Fld id="rs-rem" label="Remarks"><input id="rs-rem" className="inv-f" placeholder="Optional" value={entry.remarks} onChange={setE("remarks")} /></Fld>
            </div>
            <div className="cc-actions rs-entry-act">
              <button type="button" className="io-btn" onClick={saveEntry}><Save size={14} /> Save Result</button>
              <button type="button" className="io-btn outline" onClick={() => setEntry(null)}><X size={14} /> Cancel</button>
            </div>
          </div>
        )}

        <div className="rs-bar">
          <label className="rs-show">Show
            <select className="inv-f inv-sel rs-len" value={len} onChange={(e) => setLen(Number(e.target.value))} aria-label="Entries per page">{RS_LENS.map((n) => <option key={n}>{n}</option>)}</select>
            entries
          </label>
          <label className="rs-srch">Search:<input className="inv-f" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search forms" /></label>
        </div>

        <div className="ncp-table-card fx-inner"><div className="ncp-scroll">
          <table className="ncp-table rs-table">
            <colgroup><col style={{ width: "7%" }} /><col style={{ width: "21%" }} /><col style={{ width: "13%" }} /><col style={{ width: "17%" }} /><col style={{ width: "13%" }} /><col style={{ width: "17%" }} /><col style={{ width: "12%" }} /></colgroup>
            <thead><tr><th>S. No.</th><th>Form Name</th><th>Created By</th><th>Created Time</th><th>Completed By</th><th>Completed Time</th><th className="inv-c">Result</th></tr></thead>
            <tbody>
              {slice.length === 0 && <tr className="inv-empty"><td colSpan={7} className="io-empty">No forms found.</td></tr>}
              {slice.map((f, i) => (
                <tr key={f.id}>
                  <td>{start + i + 1}</td><td>{f.name}{f.kind === "OP" && <span className="inv-pill req rx-tag">OP</span>}</td><td>{f.by}</td><td>{rsFormTime(f.cAt)}</td><td>{f.doneBy}</td><td>{rsFormTime(f.doneAt)}</td>
                  <td className="inv-c"><button type="button" className="rx-ib rs-plus" onClick={() => openEntry(f)} aria-label={`Add result for ${f.name}`} title="Add result"><Plus size={14} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div></div>

        <div className="sr-foot">
          <span>{rows.length ? `Showing ${start + 1} to ${start + slice.length} of ${rows.length} entries` : "Showing 0 to 0 of 0 entries"}</span>
          <div className="sr-pager" role="navigation" aria-label="Pagination">
            <button type="button" disabled={cur === 1} onClick={() => setPage(cur - 1)}>Previous</button>
            {Array.from({ length: pages }, (_, n) => n + 1).map((n) => <button key={n} type="button" className={n === cur ? "on" : ""} aria-current={n === cur ? "page" : undefined} onClick={() => setPage(n)}>{n}</button>)}
            <button type="button" disabled={cur === pages} onClick={() => setPage(cur + 1)}>Next</button>
          </div>
        </div>
      </section>
    </div>
  );
}

/* =====================================================================
   SCREEN: Diagnosis  (MRD Records Completion list -> Diagnosis page -> ICD-10 Search / Quick List)
===================================================================== */

const DM_COMPL = [["0", "with coma"], ["1", "with ketoacidosis"], ["2", "with renal complications"], ["3", "with ophthalmic complications"], ["4", "with neurological complications"], ["5", "with peripheral circulatory complications"], ["6", "with other specified complications"], ["7", "with multiple complications"], ["8", "with unspecified complications"], ["9", "without complications"]];
const dmSet = (prefix, label) => DM_COMPL.map(([n, c]) => ({ code: `${prefix}.${n}`, desc: `${label} ${c}` }));
const ICD_CATALOG = [
  ...dmSet("E10", "Insulin-dependent diabetes mellitus type 1"),
  ...dmSet("E11", "Type 2 diabetes mellitus"),
  ...dmSet("E13", "Other specified diabetes mellitus"),
  ...dmSet("E14", "Unspecified diabetes mellitus"),
  { code: "E11.22", desc: "Type 2 diabetes mellitus with diabetic chronic kidney disease" },
  { code: "E11.319", desc: "Type 2 diabetes mellitus with unspecified diabetic retinopathy without macular edema" },
  { code: "E11.40", desc: "Type 2 diabetes mellitus with diabetic neuropathy, unspecified" },
  { code: "E11.52", desc: "Type 2 diabetes mellitus with diabetic peripheral angiopathy with gangrene" },
  { code: "E11.621", desc: "Type 2 diabetes mellitus with foot ulcer" },
  { code: "E11.65", desc: "Type 2 diabetes mellitus with hyperglycemia" },
  { code: "E16.2", desc: "Hypoglycemia in a patient with diabetes mellitus, unspecified" },
  { code: "O24.019", desc: "Pre-existing type 1 diabetes mellitus in pregnancy, unspecified trimester" },
  { code: "O24.419", desc: "Gestational diabetes mellitus in pregnancy, unspecified control" },
  { code: "Z13.1", desc: "Encounter for screening for diabetes mellitus" },
  { code: "I10", desc: "Essential (primary) hypertension" },
  { code: "I11.0", desc: "Hypertensive heart disease with heart failure" },
  { code: "I20.9", desc: "Angina pectoris, unspecified" },
  { code: "I21.9", desc: "Acute myocardial infarction, unspecified" },
  { code: "I25.10", desc: "Atherosclerotic heart disease of native coronary artery without angina pectoris" },
  { code: "I48.91", desc: "Unspecified atrial fibrillation" },
  { code: "I50.9", desc: "Heart failure, unspecified" },
  { code: "I63.9", desc: "Cerebral infarction, unspecified" },
  { code: "I61.9", desc: "Intracerebral haemorrhage, unspecified" },
  { code: "I26.99", desc: "Other pulmonary embolism without acute cor pulmonale" },
  { code: "I80.2", desc: "Phlebitis and thrombophlebitis of deep vessels of lower extremities" },
  { code: "J18.9", desc: "Pneumonia, unspecified organism" },
  { code: "J20.9", desc: "Acute bronchitis, unspecified" },
  { code: "J44.1", desc: "Chronic obstructive pulmonary disease with acute exacerbation" },
  { code: "J44.9", desc: "Chronic obstructive pulmonary disease, unspecified" },
  { code: "J45.909", desc: "Unspecified asthma, uncomplicated" },
  { code: "J96.00", desc: "Acute respiratory failure, unspecified whether with hypoxia or hypercapnia" },
  { code: "J81.0", desc: "Acute pulmonary oedema" },
  { code: "K29.70", desc: "Gastritis, unspecified, without bleeding" },
  { code: "K21.9", desc: "Gastro-oesophageal reflux disease without oesophagitis" },
  { code: "K25.9", desc: "Gastric ulcer, unspecified as acute or chronic, without haemorrhage or perforation" },
  { code: "K35.80", desc: "Unspecified acute appendicitis" },
  { code: "K40.90", desc: "Unilateral inguinal hernia, without obstruction or gangrene" },
  { code: "K56.7", desc: "Ileus, unspecified" },
  { code: "K65.0", desc: "Generalized (acute) peritonitis" },
  { code: "K74.60", desc: "Unspecified cirrhosis of liver" },
  { code: "K80.20", desc: "Calculus of gallbladder without cholecystitis without obstruction" },
  { code: "K85.90", desc: "Acute pancreatitis without necrosis or infection, unspecified" },
  { code: "A01.00", desc: "Typhoid fever, unspecified" },
  { code: "A09", desc: "Infectious gastroenteritis and colitis, unspecified" },
  { code: "A41.9", desc: "Sepsis, unspecified organism" },
  { code: "A90", desc: "Dengue fever [classical dengue]" },
  { code: "B50.9", desc: "Plasmodium falciparum malaria, unspecified" },
  { code: "U07.1", desc: "COVID-19, virus identified" },
  { code: "N10", desc: "Acute pyelonephritis" },
  { code: "N17.9", desc: "Acute kidney failure, unspecified" },
  { code: "N18.6", desc: "End stage renal disease" },
  { code: "N20.0", desc: "Calculus of kidney" },
  { code: "N39.0", desc: "Urinary tract infection, site not specified" },
  { code: "N40.1", desc: "Benign prostatic hyperplasia with lower urinary tract symptoms" },
  { code: "D50.9", desc: "Iron deficiency anaemia, unspecified" },
  { code: "D64.9", desc: "Anaemia, unspecified" },
  { code: "D69.6", desc: "Thrombocytopenia, unspecified" },
  { code: "E03.9", desc: "Hypothyroidism, unspecified" },
  { code: "E05.90", desc: "Thyrotoxicosis, unspecified without thyrotoxic crisis or storm" },
  { code: "E66.9", desc: "Obesity, unspecified" },
  { code: "E78.5", desc: "Hyperlipidaemia, unspecified" },
  { code: "E86.0", desc: "Dehydration" },
  { code: "E87.1", desc: "Hypo-osmolality and hyponatraemia" },
  { code: "E87.6", desc: "Hypokalaemia" },
  { code: "G40.909", desc: "Epilepsy, unspecified, not intractable, without status epilepticus" },
  { code: "G43.909", desc: "Migraine, unspecified, not intractable, without status migrainosus" },
  { code: "G93.1", desc: "Anoxic brain damage, not elsewhere classified" },
  { code: "F32.9", desc: "Major depressive disorder, single episode, unspecified" },
  { code: "M16.11", desc: "Unilateral primary osteoarthritis, right hip" },
  { code: "M17.11", desc: "Unilateral primary osteoarthritis, right knee" },
  { code: "M54.5", desc: "Low back pain" },
  { code: "S06.0X0A", desc: "Concussion without loss of consciousness, initial encounter" },
  { code: "S42.001A", desc: "Fracture of unspecified part of right clavicle, initial encounter for closed fracture" },
  { code: "S52.501A", desc: "Unspecified fracture of the lower end of right radius, initial encounter" },
  { code: "S72.001A", desc: "Fracture of unspecified part of neck of right femur, initial encounter for closed fracture" },
  { code: "S82.201A", desc: "Unspecified fracture of shaft of right tibia, initial encounter for closed fracture" },
  { code: "L03.115", desc: "Cellulitis of right lower limb" },
  { code: "L89.159", desc: "Pressure ulcer of sacral region, unspecified stage" },
  { code: "O80", desc: "Encounter for full-term uncomplicated delivery" },
  { code: "O82", desc: "Encounter for cesarean delivery without indication" },
  { code: "O14.90", desc: "Unspecified pre-eclampsia, unspecified trimester" },
  { code: "C34.90", desc: "Malignant neoplasm of unspecified part of unspecified bronchus or lung" },
  { code: "C50.919", desc: "Malignant neoplasm of unspecified site of unspecified female breast" },
  { code: "R50.9", desc: "Fever, unspecified" },
  { code: "R07.9", desc: "Chest pain, unspecified" },
  { code: "R10.9", desc: "Unspecified abdominal pain" },
  { code: "R55", desc: "Syncope and collapse" },
  { code: "Z51.11", desc: "Encounter for antineoplastic chemotherapy" },
];
const ICD_QUICK = ["I10", "E11.9", "J18.9", "N39.0", "A41.9", "K35.80", "D64.9", "J44.9", "I50.9", "I63.9", "K29.70", "R50.9"].map((c) => ICD_CATALOG.find((x) => x.code === c)).filter(Boolean);
const dxKey = (id) => `bl-diagnosis-${id}`;
const signKey = (id) => `bl-mrd-signout-${id}`;
const admIso = (p) => { const t = Date.parse(`${p.admitted} UTC`); return Number.isNaN(t) ? "" : new Date(t).toISOString().slice(0, 10); };
const uhidOf = (p) => `1234-${Number(p.bed) - 100}`;
const titleName = (p) => `${p.gender === "F" ? "Mrs." : "Mr."} ${p.name}`;
const MRD_PAGE = 10;
const pageWindow = (cur, pages) => {
  const n = Math.min(5, pages);
  const first = Math.min(Math.max(1, cur - 2), pages - n + 1);
  return Array.from({ length: n }, (_, i) => first + i);
};

/* ICD-10 Search / Quick List: shown inline in place of the Diagnosis page (no pop-up) */
function IcdModal({ mode, added, onApply, onClose }) {
  const quick = mode === "quick";
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [applied, setApplied] = useState(null);
  const [err, setErr] = useState("");
  const [len, setLen] = useState(10);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState({ k: "", dir: 1 });
  const [sel, setSel] = useState([]);
  const [selErr, setSelErr] = useState("");

  const base = useMemo(() => {
    if (quick) return ICD_QUICK;
    if (!applied) return [];
    const words = applied.n.toLowerCase().split(/\s+/).filter(Boolean);
    const c = applied.c.trim().toLowerCase();
    return ICD_CATALOG.filter((x) => words.every((w) => x.desc.toLowerCase().includes(w)) && (!c || x.code.toLowerCase().startsWith(c)));
  }, [quick, applied]);
  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = base.filter((x) => !needle || `${x.code} ${x.desc}`.toLowerCase().includes(needle));
    if (!sort.k) return list;
    return [...list].sort((a, b) => a[sort.k].localeCompare(b[sort.k], undefined, { numeric: true }) * sort.dir);
  }, [base, q, sort]);
  useEffect(() => { setPage(1); }, [applied, q, len, sort]);

  const pages = Math.max(1, Math.ceil(rows.length / len));
  const cur = Math.min(page, pages);
  const start = (cur - 1) * len;
  const slice = rows.slice(start, start + len);
  const isAdded = (c) => added.includes(c);
  const pickable = slice.filter((r) => !isAdded(r.code));
  const allOn = pickable.length > 0 && pickable.every((r) => sel.includes(r.code));

  const search = () => {
    if (!name.trim() && !code.trim()) { setErr("Enter an ICD_10 name or code to search"); return; }
    setErr(""); setApplied({ n: name, c: code }); /* ticked rows stay ticked across searches and pages */
  };
  const toggle = (c) => { setSelErr(""); setSel((s) => (s.includes(c) ? s.filter((x) => x !== c) : [...s, c])); };
  const toggleAll = () => { setSelErr(""); setSel((s) => (allOn ? s.filter((c) => !pickable.some((r) => r.code === c)) : Array.from(new Set([...s, ...pickable.map((r) => r.code)])))); };
  const sortBy = (k) => setSort((s) => (s.k === k ? { k, dir: -s.dir } : { k, dir: 1 }));
  const apply = () => {
    if (!sel.length) { setSelErr("Select at least one diagnosis, then click Apply selections"); return; }
    onApply(ICD_CATALOG.filter((x) => sel.includes(x.code)));
  };

  return (
    <div className="fx dg dg-modal">
      <h2 className="dg-title">{quick ? "Quick List" : "ICD-10 Search"}</h2>
      <div className="dg-modal">
        {quick && <div className="dg-qbar"><button type="button" className="io-btn dg-red" onClick={onClose}>Close</button></div>}
        {!quick && (
          <div className="dg-sform">
            <div className="dg-sfields">
              <label className="dg-srow" htmlFor="icd-name"><span>ICD_10 Name :</span>
                <input id="icd-name" className="inv-f" value={name} onChange={(e) => { setName(e.target.value); setErr(""); }} onKeyDown={(e) => e.key === "Enter" && search()} autoFocus /></label>
              <label className="dg-srow" htmlFor="icd-code"><span>ICD_10 code :</span>
                <input id="icd-code" className="inv-f" value={code} onChange={(e) => { setCode(e.target.value); setErr(""); }} onKeyDown={(e) => e.key === "Enter" && search()} /></label>
            </div>
            <div className="dg-sbtns">
              <button type="button" className="io-btn" onClick={search}><Search size={14} /> Search</button>
              <button type="button" className="io-btn dg-red" onClick={onClose}>Close</button>
            </div>
            {err && <span className="cc-err dg-serr" role="alert">{err}</span>}
          </div>
        )}
        <hr className="dg-hr" />

        <div className="rs-bar">
          <label className="rs-show">Show
            <select className="inv-f inv-sel rs-len" value={len} onChange={(e) => setLen(Number(e.target.value))} aria-label="Entries per page">{RS_LENS.map((n) => <option key={n}>{n}</option>)}</select>
            entries
          </label>
          <label className="rs-srch">Search:<input className="inv-f" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search results" /></label>
        </div>

        <div className="ncp-table-card fx-inner"><div className="ncp-scroll">
          <table className="ncp-table dg-icd">
            <colgroup><col style={{ width: "46px" }} /><col style={{ width: "46px" }} /><col style={{ width: "130px" }} /><col /></colgroup>
            <thead>
              <tr>
                <th className="inv-c"><input type="checkbox" className="dg-cb" checked={allOn} disabled={!pickable.length} onChange={toggleAll} aria-label="Select all on this page" /></th>
                <th className="inv-c"><button type="button" className="dg-clr" onClick={() => setSel([])} disabled={!sel.length} aria-label="Clear selection" title="Clear selection"><X size={13} /></button></th>
                <th><button type="button" className={`sr-sort${sort.k === "code" ? " on" : ""}`} onClick={() => sortBy("code")}>ICD_10 <ArrowUpDown size={12} /></button></th>
                <th><button type="button" className={`sr-sort${sort.k === "desc" ? " on" : ""}`} onClick={() => sortBy("desc")}>Description <ArrowUpDown size={12} /></button></th>
              </tr>
            </thead>
            <tbody>
              {slice.length === 0 && <tr className="inv-empty"><td colSpan={4} className="io-empty">No data available in table</td></tr>}
              {slice.map((r) => {
                const done = isAdded(r.code);
                return (
                  <tr key={r.code} className={done ? "dg-done" : ""}>
                    <td className="inv-c"><input type="checkbox" className="dg-cb" checked={done || sel.includes(r.code)} disabled={done} onChange={() => toggle(r.code)} aria-label={`Select ${r.code}`} /></td>
                    <td />
                    <td>{r.code}</td>
                    <td>{r.desc}{done && <span className="inv-pill done dg-tag">Added</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div></div>

        <div className="dg-mfoot">
          <span className="dg-count">{rows.length ? `Showing ${start + 1} to ${start + slice.length} of ${rows.length} entries` : "Showing 0 to 0 of 0 entries"}</span>
          <div className="dg-mright">
            <div className="sr-pager" role="navigation" aria-label="Pagination">
              <button type="button" disabled={cur === 1} onClick={() => setPage(cur - 1)}>Previous</button>
              {pageWindow(cur, pages).map((n) => <button key={n} type="button" className={n === cur ? "on" : ""} aria-current={n === cur ? "page" : undefined} onClick={() => setPage(n)}>{n}</button>)}
              <button type="button" disabled={cur === pages} onClick={() => setPage(cur + 1)}>Next</button>
            </div>
            <div className="dg-apply">
              {sel.length > 0 && <span className="bt-note">{sel.length} selected</span>}
              <button type="button" className="io-btn" onClick={apply}>Apply selections</button>
            </div>
            {selErr && <span className="cc-err" role="alert">{selErr}</span>}
          </div>
        </div>
      </div>
    </div>
  );
}

function DiagnosisForm({ patient, onClose }) {
  const { toast } = useNurse();
  const key = dxKey(patient.id);
  const [saved, setSaved] = useState(() => readJSON(key, [])); /* what is stored for this patient */
  const [list, setList] = useState(() => readJSON(key, [])); /* what is on screen (saved + not yet saved) */
  const [mode, setMode] = useState(null); /* null = Diagnosis page, search / quick = inline ICD-10 screen */
  const [del, setDel] = useState(null);
  const [leave, setLeave] = useState(false);
  useEffect(() => { const s = readJSON(key, []); setSaved(s); setList(s); setMode(null); setLeave(false); }, [key]);

  const codesOf = (a) => a.map((x) => x.code).join("|");
  const dirty = codesOf(list) !== codesOf(saved);

  /* Apply selections: the picked rows join the table; nothing is stored until Save */
  const applyItems = (items) => {
    const fresh = items.filter((i) => !list.some((x) => x.code === i.code));
    const at = `${todayDDMMYYYY()} ${nowHHMM()}`;
    setList([...list, ...fresh.map((i, n) => ({ id: `dx${Date.now()}${n}`, code: i.code, desc: i.desc, by: NURSE.name, at }))]);
    setMode(null);
    toast(fresh.length ? `${fresh.length} diagnosis added. Click Save to store ${fresh.length > 1 ? "them" : "it"}` : "Selected diagnoses were already in the list");
  };
  const remove = (r) => { setList(list.filter((x) => x.id !== r.id)); setDel(null); toast(`${r.code} removed. Click Save to store the change`); };
  const save = () => {
    if (!list.length && !saved.length) { toast("Add at least one diagnosis before saving"); return; }
    if (list.some((x) => !x.code || !x.desc) || new Set(list.map((x) => x.code)).size !== list.length) { toast("The list has an incomplete or duplicate diagnosis"); return; }
    if (!dirty) { toast("No changes to save"); return; }
    const uhid = uhidOf(patient);
    const enc = encounterOf(patient);
    const next = list.map((x) => ({ ...x, uhid, enc }));
    writeJSON(key, next);
    setSaved(next); setList(next);
    toast(`Diagnosis saved for ${patient.name} (UHID ${uhid} / Encounter ${enc})`);
  };
  const close = () => { if (dirty) setLeave(true); else onClose(); };
  const days = daysBetween(patient.admitted, NURSE.date);

  if (mode) return <IcdModal mode={mode} added={list.map((x) => x.code)} onApply={applyItems} onClose={() => setMode(null)} />;

  return (
    <div className="fx dg">
      <h2 className="dg-title">Diagnosis</h2>
      <section className="fx-card dg-info" aria-label="Patient details">
        <div className="dg-col">
          <p className="dg-name">{titleName(patient)} / {patient.age} Y / {patient.gender}</p>
          <p><b>Consultant:</b> {patient.doctor}</p>
          <p><b>Diagnosis:</b> {list.length ? list.map((x) => x.code).join(", ") : ""}</p>
          <p><b>Allergies:</b> <b className="pa-nil">NIL</b></p>
        </div>
        <div className="dg-col">
          <p><b>UHID / Encounter No:</b> {uhidOf(patient)} / {encounterOf(patient)}</p>
          <p><b>Ward Details:</b> {fullWard(patient.ward)} / {patient.room || "-"} / {patient.bed}</p>
          <p><b>Billing Type:</b> Self Pay</p>
        </div>
        <div className="dg-col">
          <p><b>DOA:</b> {patient.admitted || "-"}</p>
          <p><b>Day Of Stay:</b> {days} Days</p>
          <p><b>Date Of Surgery:</b> -</p>
          <p><b>Post OP Day:</b> -</p>
        </div>
      </section>

      <div className="dg-actions">
        <button type="button" className="io-btn dg-wide" onClick={() => setMode("search")}><Search size={14} /> Search</button>
        <button type="button" className="io-btn dg-wide" onClick={() => setMode("quick")}><List size={14} /> Quick List</button>
        <button type="button" className="io-btn dg-wide" onClick={() => setMode("search")}><Plus size={14} /> Add</button>
        <button type="button" className="io-btn dg-wide" onClick={save}><Save size={14} /> Save</button>
        {dirty && <span className="dg-unsaved">Unsaved changes</span>}
        <button type="button" className="io-btn dg-red dg-close" onClick={close}><CircleX size={14} /> Close</button>
      </div>

      <div className="ncp-table-card fx-inner"><div className="ncp-scroll">
        <table className="ncp-table dg-table">
          <colgroup><col style={{ width: "7%" }} /><col style={{ width: "12%" }} /><col style={{ width: "41%" }} /><col style={{ width: "25%" }} /><col style={{ width: "15%" }} /></colgroup>
          <thead><tr><th className="inv-c">S.NO</th><th className="inv-c">ICD_10</th><th className="inv-c">Description</th><th className="inv-c">Updated By</th><th className="inv-c">Options</th></tr></thead>
          <tbody>
            {list.length === 0 && <tr className="inv-empty"><td colSpan={5} className="io-empty">No diagnosis added yet. Use Search, Quick List or Add to pick one.</td></tr>}
            {list.map((r, i) => (
              <tr key={r.id}>
                <td className="inv-c">{i + 1}</td><td className="inv-c">{r.code}</td>
                <td>{r.desc}{!saved.some((x) => x.code === r.code) && <span className="inv-pill req dg-tag">Unsaved</span>}</td>
                <td className="inv-c" title={r.at}>{r.by}</td>
                <td className="inv-c"><RxOpt icon={Trash2} danger label={`Remove ${r.code}`} onClick={() => setDel(r)} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div></div>

      {del && createPortal(
        <ConfirmDialog title="Remove diagnosis" message={`Remove ${del.code} from the diagnosis list?`} confirmLabel="Remove" danger onConfirm={() => remove(del)} onClose={() => setDel(null)} />,
        document.body,
      )}
      {leave && createPortal(
        <ConfirmDialog title="Unsaved changes" message="You have diagnoses that are not saved. Close without saving them?" confirmLabel="Close without saving" danger onConfirm={onClose} onClose={() => setLeave(false)} />,
        document.body,
      )}
    </div>
  );
}

/* ---- MRD list row options: View (eye), Case file (folder), Edit (pencil), MRD document (file) ---- */
const MRD_MODULES = [
  ["General Assessment", (id) => `bl-assessment-${id}`], ["Vitals", (id) => `bl-vitals-${id}`], ["Nursing Care Plan", (id) => `bl-careplan-${id}`],
  ["Care Chart", (id) => `bl-carechart-${id}`], ["Investigation", (id) => `bl-investigation-${id}`], ["Drug Chart", (id) => `bl-drugchart-${id}`],
  ["GRBS Chart", (id) => `bl-grbs-${id}`], ["Intravenous Fluid", (id) => `bl-ivfluid-${id}`], ["Blood Transfusion", (id) => `bl-transfusion-${id}`],
  ["Intake / Output Chart", (id) => `bl-intakeoutput-${id}`], ["ISBAR", (id) => `bl-isbar-${id}`], ["Diet", (id) => `bl-diet-${id}`],
  ["Equipments", (id) => `bl-equipment-${id}`], ["Problem List", (id) => `bl-problems-${id}`], ["Doctor Assessment", (id) => `bl-doctor-assess-${id}`],
  ["Prescription", (id) => `bl-prescription-${id}`], ["Result", (id) => `bl-result-${id}`], ["Diagnosis", (id) => `bl-diagnosis-${id}`],
  ["Progress Counselling", (id) => `bl-counselling-${id}`], ["OT Booking Request", (id) => `bl-otbooking-${id}`], ["Radiology", (id) => `bl-radiology-${id}`],
  ["Discharge Plan", (id) => `bl-discharge-${id}`],
];
const mrdCount = (v) => (Array.isArray(v) ? v.length : v && typeof v === "object" ? Object.keys(v).length : v ? 1 : 0);
const escH = (v) => String(v ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const mrdHtml = (p, dx, signed) => `<!doctype html><html><head><meta charset="utf-8"><title>MRD ${escH(encounterOf(p))}</title><style>
body{font-family:Inter,Arial,sans-serif;font-size:12px;color:#172235;margin:0;padding:22px}
h1{font-size:16px;margin:0 0 2px}h2{font-size:12.5px;margin:18px 0 8px;color:#078fbe}.sub{margin:0 0 14px;color:#748797}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:7px 28px}.grid span{color:#748797}.grid b{font-weight:600}
table{width:100%;border-collapse:collapse}th{padding:8px 10px;border:1px solid #cfe8f3;background:#e8f6fb;text-align:left}td{padding:8px 10px;border:1px solid #d9edf4}
.empty{padding:14px;border:1px dashed #cfe8f3;color:#748797;text-align:center}.foot{margin-top:24px;font-size:11px;color:#748797}
</style></head><body>
<h1>BloomLife Hospital - MRD: ICD-10 Record</h1><p class="sub">Medical Records Department - in-patient diagnosis summary</p>
<h2>Patient details</h2>
<div class="grid">
<div><span>Patient: </span><b>${escH(titleName(p))} / ${escH(p.age)} Y / ${escH(p.gender)}</b></div><div><span>UHID: </span><b>${escH(uhidOf(p))}</b></div>
<div><span>Encounter No: </span><b>${escH(encounterOf(p))}</b></div><div><span>Ward: </span><b>${escH(fullWard(p.ward))} / ${escH(p.room || "-")} / ${escH(p.bed)}</b></div>
<div><span>Consultant: </span><b>${escH(p.doctor)}</b></div><div><span>Date of admission: </span><b>${escH(dmy(admIso(p)))}</b></div>
<div><span>Admission diagnosis: </span><b>${escH(p.condition || "-")}</b></div><div><span>Sign-out: </span><b>${signed ? "Signed out" : "Pending"}</b></div>
</div>
<h2>ICD-10 diagnosis</h2>
${dx.length ? `<table><thead><tr><th style="width:40px">S.No</th><th style="width:90px">ICD-10</th><th>Description</th><th style="width:140px">Updated By</th></tr></thead><tbody>${dx.map((x, i) => `<tr><td>${i + 1}</td><td>${escH(x.code)}</td><td>${escH(x.desc)}</td><td>${escH(x.by)}</td></tr>`).join("")}</tbody></table>` : `<div class="empty">No ICD-10 diagnosis has been entered yet.</div>`}
<p class="foot">Prepared by ${escH(NURSE.name)} on ${todayDDMMYYYY()} ${nowHHMM()}</p>
</body></html>`;

/* eye: read-only view of the patient's MRD record */
function MrdView({ p, dx, signed, onAdd, onClose }) {
  return (
    <Modal title="MRD - Diagnosis record" subtitle={`${titleName(p)} / ${p.age} Y / ${p.gender} - ${encounterOf(p)}`} onClose={onClose} width={720}
      footer={<><button type="button" className="nd-btn ghost" onClick={onClose}>Close</button><button type="button" className="io-btn" onClick={() => { onClose(); onAdd(p); }}><SquarePen size={14} /> {dx.length ? "Edit diagnosis" : "Add diagnosis"}</button></>}>
      <div className="dg-view">
        <dl className="dg-kv">
          <div><dt>UHID</dt><dd>{uhidOf(p)}</dd></div><div><dt>Encounter No</dt><dd>{encounterOf(p)}</dd></div>
          <div><dt>Ward / Room / Bed</dt><dd>{fullWard(p.ward)} / {p.room || "-"} / {p.bed}</dd></div><div><dt>Consultant</dt><dd>{p.doctor}</dd></div>
          <div><dt>Date of admission</dt><dd>{dmy(admIso(p))}</dd></div><div><dt>Clinical area</dt><dd>IP</dd></div>
          <div><dt>Admission diagnosis</dt><dd>{p.condition || "-"}</dd></div>
          <div><dt>MRD sign-out</dt><dd><span className={`inv-pill ${signed ? "done" : "req"}`}>{signed ? "Signed out" : "Pending"}</span></dd></div>
        </dl>
        <h4 className="dg-sub">ICD-10 diagnosis</h4>
        <div className="ncp-table-card fx-inner"><div className="ncp-scroll">
          <table className="ncp-table dg-vtable">
            <thead><tr><th className="inv-c">S.NO</th><th>ICD_10</th><th>Description</th><th>Updated By</th></tr></thead>
            <tbody>
              {dx.length === 0 && <tr className="inv-empty"><td colSpan={4} className="io-empty">No ICD-10 diagnosis entered yet. Use "Add diagnosis" to enter one.</td></tr>}
              {dx.map((x, i) => <tr key={x.id}><td className="inv-c">{i + 1}</td><td>{x.code}</td><td>{x.desc}</td><td>{x.by}</td></tr>)}
            </tbody>
          </table>
        </div></div>
      </div>
    </Modal>
  );
}

/* folder: the patient's case file, every module with how many records are saved, each with an Open link */
function MrdCaseFile({ p, onOpen, onClose }) {
  const rows = useMemo(() => MRD_MODULES.map(([tile, k]) => ({ tile, n: mrdCount(readJSON(k(p.id), null)) })), [p.id]);
  const total = rows.filter((r) => r.n > 0).length;
  return (
    <Modal title="Patient case file" subtitle={`${titleName(p)} / ${p.age} Y / ${p.gender} - UHID ${uhidOf(p)} - ${encounterOf(p)}`} onClose={onClose} width={680}
      footer={<><button type="button" className="nd-btn ghost" onClick={onClose}>Close</button><button type="button" className="io-btn" onClick={() => onOpen("General Assessment")}><FolderOpen size={14} /> Open assessment</button></>}>
      <p className="dg-cf-sum"><b>{total}</b> of {rows.length} modules have saved records for this admission.</p>
      <ul className="dg-cf-list">
        {rows.map((r) => (
          <li key={r.tile}>
            <span>{r.tile}</span>
            <span className={`inv-pill ${r.n ? "done" : "dg-none"}`}>{r.n ? `${r.n} saved` : "No records"}</span>
            <button type="button" className="dg-cf-open" onClick={() => onOpen(r.tile)} aria-label={`Open ${r.tile}`}>Open <ChevronRight size={12} /></button>
          </li>
        ))}
      </ul>
    </Modal>
  );
}

/* file: printable MRD summary document */
function MrdDoc({ p, dx, signed, onClose }) {
  const ref = useRef(null);
  const html = useMemo(() => mrdHtml(p, dx, signed), [p, dx, signed]);
  const print = () => { const w = ref.current?.contentWindow; if (w) { w.focus(); w.print(); } };
  const download = () => {
    const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = `MRD-${encounterOf(p)}.html`;
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  };
  return (
    <Modal title="MRD summary document" subtitle={`${titleName(p)} - ${encounterOf(p)}`} onClose={onClose} width={780}
      footer={<><button type="button" className="nd-btn ghost" onClick={onClose}>Close</button><button type="button" className="io-btn outline" onClick={download}><Download size={14} /> Download</button><button type="button" className="io-btn" onClick={print}><Printer size={14} /> Print</button></>}>
      <iframe ref={ref} className="dg-doc" title="MRD summary preview" srcDoc={html} />
    </Modal>
  );
}

function MrdList({ patient, tick, onAdd }) {
  const { patients, toast } = useNurse();
  const navigate = useNavigate();
  const [bump, setBump] = useState(0);
  const minDate = useMemo(() => patients.map(admIso).filter(Boolean).sort()[0] || todayISO(), [patients]);
  const blankF = () => ({ enc: "", uhid: "", name: "", from: minDate, to: todayISO(), area: "IP", dept: "", status: "Pending" });
  const [f, setF] = useState(blankF);
  const [a, setA] = useState(blankF);
  const [page, setPage] = useState(1);
  const [dlg, setDlg] = useState(null); /* { kind: view | case | doc, p } */

  const all = useMemo(() => patients.map((p) => ({ p, dx: readJSON(dxKey(p.id), []), signed: !!readJSON(signKey(p.id), false) })), [patients, tick, bump]); // eslint-disable-line react-hooks/exhaustive-deps
  const depts = useMemo(() => Array.from(new Set(patients.map((p) => fullWard(p.ward)))).sort(), [patients]);
  const rows = useMemo(() => all.filter(({ p, signed }) => {
    const iso = admIso(p);
    if (a.enc && !encounterOf(p).toLowerCase().includes(a.enc.trim().toLowerCase())) return false;
    if (a.uhid && !uhidOf(p).toLowerCase().includes(a.uhid.trim().toLowerCase())) return false;
    if (a.name && !p.name.toLowerCase().includes(a.name.trim().toLowerCase())) return false;
    if (a.from && iso && iso < a.from) return false;
    if (a.to && iso && iso > a.to) return false;
    if (a.area !== "IP") return false;
    if (a.dept && fullWard(p.ward) !== a.dept) return false;
    if (a.status === "Pending" && signed) return false;
    if (a.status === "Completed" && !signed) return false;
    return true;
  }), [all, a]);
  const pages = Math.max(1, Math.ceil(rows.length / MRD_PAGE));
  const cur = Math.min(page, pages);
  const start = (cur - 1) * MRD_PAGE;
  const slice = rows.slice(start, start + MRD_PAGE);

  const setField = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const search = () => { setA(f); setPage(1); };
  const refresh = () => { const b = blankF(); setF(b); setA(b); setPage(1); setBump((n) => n + 1); toast("MRD list refreshed"); };
  const sign = (p, on) => { writeJSON(signKey(p.id), on); setBump((n) => n + 1); toast(on ? `${p.name} signed out` : `${p.name} sign-out removed`); };

  return (
    <div className="fx dg">
      <div className="dg-topbar"><button type="button" className="io-btn dg-addbtn" onClick={() => onAdd(patient)}><Plus size={14} /> Add Diagnosis</button></div>
      <div className="dg-head">
        <h2 className="dg-mrd">MRD- RECORDS COMPLETION</h2>
        <button type="button" className="io-btn dg-red dg-refresh" onClick={refresh}><RefreshCw size={14} /> Refresh</button>
      </div>

      <section className="fx-card dg-filters" aria-label="MRD filters">
        <div className="dg-fgrid">
          <Fld id="mrd-enc" label="Encounter No"><input id="mrd-enc" className="inv-f" placeholder="Enter Encounter No" value={f.enc} onChange={setField("enc")} onKeyDown={(e) => e.key === "Enter" && search()} /></Fld>
          <Fld id="mrd-uhid" label="UHID"><input id="mrd-uhid" className="inv-f" placeholder="Enter UHID" value={f.uhid} onChange={setField("uhid")} onKeyDown={(e) => e.key === "Enter" && search()} /></Fld>
          <Fld id="mrd-name" label="Name"><input id="mrd-name" className="inv-f" placeholder="Enter Name" value={f.name} onChange={setField("name")} onKeyDown={(e) => e.key === "Enter" && search()} /></Fld>
          <Fld id="mrd-from" label="From date"><input id="mrd-from" type="date" className="inv-f" value={f.from} onChange={setField("from")} /></Fld>
          <Fld id="mrd-to" label="To date"><input id="mrd-to" type="date" className="inv-f" value={f.to} onChange={setField("to")} /></Fld>
          <Fld id="mrd-area" label="Clinical area">
            <select id="mrd-area" className="inv-f inv-sel" value={f.area} onChange={setField("area")}><option>IP</option><option>OP</option></select>
          </Fld>
          <Fld id="mrd-dept" label="Department">
            <select id="mrd-dept" className="inv-f inv-sel" value={f.dept} onChange={setField("dept")}><option value="">Select</option>{depts.map((x) => <option key={x}>{x}</option>)}</select>
          </Fld>
          <Fld id="mrd-status" label="Status">
            <select id="mrd-status" className="inv-f inv-sel" value={f.status} onChange={setField("status")}><option>Pending</option><option>Completed</option><option>All</option></select>
          </Fld>
          <div className="dg-fbtn"><button type="button" className="io-btn" onClick={search}><Search size={14} /> Search</button></div>
        </div>
      </section>

      <div className="ncp-table-card fx-inner"><div className="ncp-scroll">
        <table className="ncp-table dg-mtable">
          <colgroup><col style={{ width: "7%" }} /><col style={{ width: "13%" }} /><col style={{ width: "11%" }} /><col style={{ width: "7%" }} /><col style={{ width: "14%" }} /><col style={{ width: "8%" }} /><col style={{ width: "10%" }} /><col style={{ width: "6%" }} /><col style={{ width: "12%" }} /><col style={{ width: "7%" }} /><col style={{ width: "5%" }} /></colgroup>
          <thead>
            <tr>
              <th className="inv-c">MRD Form Code</th><th className="inv-c">Options</th><th>Encounter No</th><th>UHID</th><th>Name</th><th>Age / Gender</th>
              <th>Date of admission / discharge</th><th>Clinical area</th><th>Department</th><th>Entered MRD</th><th className="inv-c">Signout</th>
            </tr>
          </thead>
          <tbody>
            {slice.length === 0 && <tr className="inv-empty"><td colSpan={11} className="io-empty">No records found for the selected filters.</td></tr>}
            {slice.map(({ p, dx, signed }) => (
              <tr key={p.id}>
                <td className="inv-c">ICD-10</td>
                <td className="inv-c">
                  <div className="dg-ibs">
                    <button type="button" className="dg-ib" onClick={() => setDlg({ kind: "view", p })} aria-label={`View diagnosis of ${p.name}`} title="View MRD record"><Eye size={14} /></button>
                    <button type="button" className="dg-ib" onClick={() => setDlg({ kind: "case", p })} aria-label={`Open case file of ${p.name}`} title="Open case file"><FolderOpen size={14} /></button>
                    <button type="button" className="dg-ib" onClick={() => onAdd(p)} aria-label={`Edit diagnosis of ${p.name}`} title="Add / edit diagnosis"><SquarePen size={14} /></button>
                    <button type="button" className="dg-ib" onClick={() => setDlg({ kind: "doc", p })} aria-label={`MRD document of ${p.name}`} title="MRD summary document"><FileText size={14} /></button>
                  </div>
                </td>
                <td>{encounterOf(p)}</td><td>{uhidOf(p)}</td><td>{titleName(p)}</td><td>{p.age} Y / {p.gender}</td><td>{dmy(admIso(p))}</td><td>IP</td>
                <td>{fullWard(p.ward).toUpperCase()}</td><td>{dx.length ? dx.map((x) => x.code).join(", ") : "NILL"}</td>
                <td className="inv-c"><input type="checkbox" className="dg-cb" checked={signed} onChange={(e) => sign(p, e.target.checked)} aria-label={`Sign out ${p.name}`} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div></div>

      <div className="sr-foot">
        <span>{rows.length ? `Showing ${start + 1} to ${start + slice.length} of ${rows.length} records` : "Showing 0 records"}</span>
        <div className="sr-pager" role="navigation" aria-label="Pagination">
          <button type="button" disabled={cur === 1} onClick={() => setPage(cur - 1)}>Previous</button>
          {pageWindow(cur, pages).map((n) => <button key={n} type="button" className={n === cur ? "on" : ""} aria-current={n === cur ? "page" : undefined} onClick={() => setPage(n)}>{n}</button>)}
          <button type="button" disabled={cur === pages} onClick={() => setPage(cur + 1)}>Next</button>
        </div>
      </div>

      {dlg && createPortal(
        (() => {
          const p = dlg.p;
          const dx = readJSON(dxKey(p.id), []);
          const signed = !!readJSON(signKey(p.id), false);
          if (dlg.kind === "view") return <MrdView p={p} dx={dx} signed={signed} onAdd={onAdd} onClose={() => setDlg(null)} />;
          if (dlg.kind === "case") return <MrdCaseFile p={p} onClose={() => setDlg(null)} onOpen={(tile) => { setDlg(null); navigate(`/ip-patient-list/${p.id}/assessment`, { state: { tile } }); }} />;
          return <MrdDoc p={p} dx={dx} signed={signed} onClose={() => setDlg(null)} />;
        })(),
        document.body,
      )}
    </div>
  );
}

function Diagnosis({ patient }) {
  const [view, setView] = useState(null); /* null = MRD list, else the patient whose diagnosis page is open */
  const [tick, setTick] = useState(0);
  useEffect(() => { setView(null); }, [patient.id]);
  if (view) return <DiagnosisForm patient={view} onClose={() => { setView(null); setTick((t) => t + 1); }} />;
  return <MrdList patient={patient} tick={tick} onAdd={setView} />;
}

/* =====================================================================
   SCREEN: Progress / Prognosis Counselling  (summary + details + latest notes, Add / Edit Counselling form)
===================================================================== */

const PC_TABS = ["Counselling Summary", "Counselling History", "Educational Materials"];
const PC_TOPICS = ["Diagnosis Explanation", "Treatment Options", "Prognosis & Expected Outcome", "Medication Counselling", "Diet & Lifestyle", "Pre-operative Counselling", "Post-operative Care", "Discharge Counselling", "Other"];
const PC_LOCATIONS = ["Consultation Room - 1", "Consultation Room - 2", "Consultation Room - 3", "Bedside", "Ward Counselling Room", "Family Waiting Area"];
const PC_EMO = ["Calm", "Anxious", "Distressed", "Tearful", "Angry", "Withdrawn"];
const PC_SAT = ["Very Satisfied", "Satisfied", "Neutral", "Dissatisfied"];
const PC_UNDER = ["Understood", "Partially understood", "Not understood"];
const PC_UNDER_CLASS = { Understood: "done", "Partially understood": "req", "Not understood": "cancelled" };
const PC_SAT_CLASS = { "Very Satisfied": "done", Satisfied: "req", Neutral: "req", Dissatisfied: "cancelled" };
const PC_EMO_CLASS = { Calm: "blue", Anxious: "req", Distressed: "cancelled", Tearful: "cancelled", Angry: "cancelled", Withdrawn: "req" };
const PC_MAX = { summary: 1000, notes: 1000, response: 500 };
const PC_FILE_OK = /\.(pdf|png|jpe?g|docx?)$/i;
const PC_FILE_MAX = 2 * 1024 * 1024; /* accepted size */
const PC_FILE_KEEP = 250 * 1024; /* larger files keep only name and size in localStorage */
const PC_EDU = [
  { id: "e1", title: "Understanding Your Diagnosis", type: "Leaflet", desc: "Plain-language explanation of the condition and what to expect." },
  { id: "e2", title: "Medication Guide", type: "Leaflet", desc: "What each medicine is for, how to take it and common side effects." },
  { id: "e3", title: "Post-operative Care", type: "Video", desc: "Wound care, movement and rest after surgery." },
  { id: "e4", title: "Diet & Nutrition", type: "Leaflet", desc: "Balanced diet, fluids and high-fibre food suggestions." },
  { id: "e5", title: "Pain Management", type: "Leaflet", desc: "Using pain scores, medicines and non-drug comfort measures." },
  { id: "e6", title: "Warning Signs - When to Call", type: "Leaflet", desc: "Pain, bleeding or fever that needs immediate attention." },
];
const pcEsc = (v) => String(v ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const pcWhen = (r) => `${dmy(r.date)} ${r.time}`;
const pcNewest = (a, b) => (`${a.date} ${a.time}` < `${b.date} ${b.time}` ? 1 : -1);
const pcKb = (n) => `${Math.max(1, Math.round(n / 1024))} KB`;
const pcGender = (p) => (p.gender === "F" ? "Female" : "Male");
const pcBlank = (patient) => ({
  id: "", status: "Draft", location: "", family: "", date: todayISO(), time: nowHHMM(), follow: "", by: patient.doctor, topic: "", interp: "No", emo: "", asked: "", sat: "",
  ctopic: "", summary: "", notes: "", advice: [], response: "", understood: "Understood", files: [], recordedBy: NURSE.name,
});
const pcSeed = (patient) => {
  const y = addDaysISO(todayISO(), -1);
  const cond = patient.condition || "the condition";
  const mk = (id, time, topic, follow, summary, notes) => ({
    ...pcBlank(patient), id, status: "Completed", location: "Consultation Room - 2", family: "", date: y, time, follow: addDaysISO(y, follow), topic, ctopic: topic, emo: "Calm", asked: "Yes", sat: "Satisfied",
    summary, notes, advice: ["Follow medication and review visits", "Report any pain, bleeding or fever immediately", "Maintain balanced diet and adequate rest"],
    response: "Patient and family verbalized understanding of the plan.",
  });
  return [
    mk("c1", "17:30", "Diagnosis Explanation", 1, `Explained the diagnosis (${cond}) and the planned investigations.`, "Discussed the findings so far and the next steps. Questions answered."),
    mk("c2", "17:45", "Treatment Options", 2, "Discussed the available treatment options, benefits and risks.", "Medical and surgical options reviewed. Patient prefers to proceed as advised by the consultant."),
    mk("c3", "18:00", "Prognosis & Expected Outcome", 3, `Explained about the condition (${cond}) and the expected outcome after treatment. Risk of recurrence is low with follow up.`, "Explained about the prognosis. Patient is likely to have good recovery after treatment.\nDiscussed possible outcomes, recurrence risk and lifestyle changes.\nPatient and family verbalized understanding."),
  ];
};

function PcPill({ cls, children }) { return <span className={`inv-pill ${cls}`}>{children}</span>; }

function CounsellingForm({ patient, record, onBack, onSave }) {
  const { toast } = useNurse();
  const doctors = useDoctors();
  const byList = useMemo(() => Array.from(new Set([patient.doctor, ...doctors].filter(Boolean))), [patient.doctor, doctors]);
  const initial = useMemo(() => (record ? { ...pcBlank(patient), ...record } : pcBlank(patient)), [record, patient]);
  const [f, setF] = useState(initial);
  const [errors, setErrors] = useState({});
  const [adv, setAdv] = useState("");
  const [drag, setDrag] = useState(false);
  const [leave, setLeave] = useState(false);
  const fileRef = useRef(null);
  const dirty = JSON.stringify(f) !== JSON.stringify(initial);

  const set = (k) => (e) => {
    const v = e.target.value;
    setF((x) => ({ ...x, [k]: v, ...(k === "topic" && (!x.ctopic || x.ctopic === x.topic) ? { ctopic: v } : {}) }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: "" }));
  };
  const addAdvice = () => { const v = adv.trim(); if (!v) return; if (f.advice.some((a) => a.toLowerCase() === v.toLowerCase())) { toast("That advice is already listed"); return; } setF((x) => ({ ...x, advice: [...x.advice, v] })); setAdv(""); };
  const addFiles = (list) => {
    Array.from(list || []).forEach((file) => {
      if (!PC_FILE_OK.test(file.name)) { setErrors((x) => ({ ...x, files: `${file.name}: only PDF, image or Word files are allowed` })); return; }
      if (file.size > PC_FILE_MAX) { setErrors((x) => ({ ...x, files: `${file.name} is larger than 2 MB` })); return; }
      const row = { id: `fl${Date.now()}${Math.round(Math.random() * 1000)}`, name: file.name, size: file.size, data: "" };
      const done = (data) => setF((x) => (x.files.length >= 5 ? x : { ...x, files: [...x.files, { ...row, data }] }));
      if (file.size <= PC_FILE_KEEP) { const r = new FileReader(); r.onload = () => done(String(r.result)); r.onerror = () => done(""); r.readAsDataURL(file); }
      else { done(""); toast(`${file.name} is over 250 KB, so only its name is kept`); }
      setErrors((x) => ({ ...x, files: "" }));
    });
  };
  const download = (fl) => { if (!fl.data) return; const a = document.createElement("a"); a.href = fl.data; a.download = fl.name; document.body.appendChild(a); a.click(); a.remove(); };
  const clear = () => { setF({ ...pcBlank(patient), id: f.id, status: f.status }); setErrors({}); setAdv(""); };

  const validate = (complete) => {
    const err = {};
    if (!f.by) err.by = "Counselled by is required";
    if (!f.topic) err.topic = "Topic / discussion is required";
    if (complete) {
      if (!f.location) err.location = "Consultation location is required";
      if (!f.date) err.date = "Counselling date is required";
      else if (f.date > todayISO()) err.date = "Date cannot be in the future";
      if (!f.time) err.time = "Counselling time is required";
      if (!f.summary.trim()) err.summary = "Summary is required";
    }
    if (f.follow && f.date && f.follow < f.date) err.follow = "Follow up cannot be before the counselling date";
    setErrors(err);
    return Object.keys(err).length === 0;
  };
  const save = (complete) => {
    if (!validate(complete)) { toast("Please fix the highlighted fields"); return; }
    onSave({ ...f, id: f.id || `c${Date.now()}`, status: complete ? "Completed" : "Draft", ctopic: f.ctopic.trim() || f.topic, summary: f.summary.trim(), notes: f.notes.trim(), response: f.response.trim(), recordedBy: f.recordedBy || NURSE.name }, complete);
  };
  const back = () => (dirty ? setLeave(true) : onBack());
  const bad = (k) => !!errors[k] || undefined;

  return (
    <div className="fx pc">
      <div className="pc-fgrid">
        <section className="fx-card pc-fcard" aria-label="Counselling form">
          <header className="pc-fhead"><span className="pc-ic"><MessageSquareText size={18} strokeWidth={1.8} /></span><h2>{record ? "Edit Counselling" : "Add Counselling"}</h2></header>

          <h3 className="pc-sec">Patient Information</h3>
          <div className="pc-g3">
            <Fld id="pc-name" label="Patient Name" req><div className="pc-ico-in"><UserRound size={14} /><input id="pc-name" className="inv-f" value={titleName(patient)} readOnly /></div></Fld>
            <Fld id="pc-uhid" label="UHID / Patient ID" req><input id="pc-uhid" className="inv-f" value={uhidOf(patient)} readOnly /></Fld>
            <Fld id="pc-age" label="Age / Gender"><input id="pc-age" className="inv-f" value={`${patient.age} Years / ${pcGender(patient)}`} readOnly /></Fld>
          </div>
          <div className="pc-g2 pc-mt">
            <Fld id="pc-loc" label="Consultation Location" req err={errors.location}><Sel id="pc-loc" value={f.location} onChange={set("location")} options={PC_LOCATIONS} ph="Select location" invalid={bad("location")} /></Fld>
            <Fld id="pc-fam" label="Family Members Present"><div className="pc-ico-in"><Users size={14} /><input id="pc-fam" className="inv-f" placeholder="e.g. Husband (Mr. Name)" value={f.family} onChange={set("family")} /></div></Fld>
          </div>

          <h3 className="pc-sec">Counselling Details</h3>
          <div className="pc-g3">
            <Fld id="pc-date" label="Counselling Date" req err={errors.date}><input id="pc-date" type="date" className="inv-f" max={todayISO()} value={f.date} onChange={set("date")} aria-invalid={bad("date")} /></Fld>
            <Fld id="pc-time" label="Counselling Time" req err={errors.time}><input id="pc-time" type="time" className="inv-f" value={f.time} onChange={set("time")} aria-invalid={bad("time")} /></Fld>
            <Fld id="pc-follow" label="Next Follow Up Date" err={errors.follow}><input id="pc-follow" type="date" className="inv-f" min={f.date || undefined} value={f.follow} onChange={set("follow")} aria-invalid={bad("follow")} /></Fld>
          </div>
          <div className="pc-g2 pc-mt">
            <Fld id="pc-by" label="Counselled By" req err={errors.by}><Sel id="pc-by" value={f.by} onChange={set("by")} options={byList} ph="Select" invalid={bad("by")} /></Fld>
            <Fld id="pc-topic" label="Topic / Discussion" req err={errors.topic}><Sel id="pc-topic" value={f.topic} onChange={set("topic")} options={PC_TOPICS} ph="Select topic" invalid={bad("topic")} /></Fld>
          </div>
          <div className="pc-g4 pc-mt">
            <div className="fx-fld"><span className="pc-lbl" id="pc-int-l">Interpreter Required</span>
              <div className="pc-radios" role="radiogroup" aria-labelledby="pc-int-l">
                {["Yes", "No"].map((o) => <label key={o}><input type="radio" name="pc-interp" checked={f.interp === o} onChange={() => setF((x) => ({ ...x, interp: o }))} />{o}</label>)}
              </div>
            </div>
            <Fld id="pc-emo" label="Emotional Status"><Sel id="pc-emo" value={f.emo} onChange={set("emo")} options={PC_EMO} ph="Select" /></Fld>
            <Fld id="pc-ask" label="Questions Asked"><Sel id="pc-ask" value={f.asked} onChange={set("asked")} options={["Yes", "No"]} ph="Select" /></Fld>
            <Fld id="pc-sat" label="Satisfaction Level"><Sel id="pc-sat" value={f.sat} onChange={set("sat")} options={PC_SAT} ph="Select" /></Fld>
          </div>

          <h3 className="pc-sec">Counselling Notes</h3>
          <Fld id="pc-ct" label="Topic"><input id="pc-ct" className="inv-f" value={f.ctopic} onChange={set("ctopic")} /></Fld>
          <Fld id="pc-sum" label="Summary" req err={errors.summary} className="pc-mt">
            <div className="pc-ta"><textarea id="pc-sum" className="ncp-textarea" rows={3} maxLength={PC_MAX.summary} value={f.summary} onChange={set("summary")} aria-invalid={bad("summary")} /><span className="pc-count">{f.summary.length} / {PC_MAX.summary}</span></div>
          </Fld>
          <Fld id="pc-notes" label="Discussion / Notes" className="pc-mt">
            <div className="pc-ta"><textarea id="pc-notes" className="ncp-textarea" rows={3} maxLength={PC_MAX.notes} value={f.notes} onChange={set("notes")} /><span className="pc-count">{f.notes.length} / {PC_MAX.notes}</span></div>
          </Fld>
        </section>

        <section className="fx-card pc-fcard pc-side" aria-label="Advice, response and attachments">
          <h3 className="pc-sec first">Advice Given</h3>
          <ul className="pc-adv">
            {f.advice.length === 0 && <li className="pc-none">No advice added yet.</li>}
            {f.advice.map((a, i) => (
              <li key={a}><span>{a}</span><button type="button" onClick={() => setF((x) => ({ ...x, advice: x.advice.filter((_, n) => n !== i) }))} aria-label={`Remove advice: ${a}`}><X size={12} /></button></li>
            ))}
          </ul>
          <div className="pc-addrow">
            <input className="inv-f" placeholder="Add advice and press Enter" value={adv} onChange={(e) => setAdv(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addAdvice(); } }} aria-label="Add advice" />
            <button type="button" className="rx-ib" onClick={addAdvice} aria-label="Add advice" title="Add advice"><Plus size={15} /></button>
          </div>

          <h3 className="pc-sec">Patient Response</h3>
          <div className="pc-ta"><textarea className="ncp-textarea" rows={3} maxLength={PC_MAX.response} value={f.response} onChange={set("response")} aria-label="Patient response" /><span className="pc-count">{f.response.length} / {PC_MAX.response}</span></div>
          <Fld id="pc-und" label="Understanding level" className="pc-mt"><Sel id="pc-und" value={f.understood} onChange={set("understood")} options={PC_UNDER} ph="Select" /></Fld>

          <h3 className="pc-sec">Attachments (if any)</h3>
          <div className={`pc-drop${drag ? " on" : ""}`} onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)} onDrop={(e) => { e.preventDefault(); setDrag(false); addFiles(e.dataTransfer.files); }}>
            <Upload size={18} />
            <span>Drag and drop files here</span><small>or</small>
            <button type="button" className="io-btn pc-upl" onClick={() => fileRef.current?.click()}>Upload File</button>
            <input ref={fileRef} type="file" hidden multiple accept=".pdf,.png,.jpg,.jpeg,.doc,.docx" onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
          </div>
          {errors.files && <span className="cc-err" role="alert">{errors.files}</span>}
          <ul className="pc-files">
            {f.files.map((fl) => (
              <li key={fl.id}>
                <FileText size={18} className="pc-pdf" /><span className="pc-fn" title={fl.name}>{fl.name}</span><small>{pcKb(fl.size)}</small>
                <button type="button" className="sr-opt" disabled={!fl.data} onClick={() => download(fl)} aria-label={`Download ${fl.name}`} title={fl.data ? "Download" : "File content was not stored"}><Download size={14} /></button>
                <RxOpt icon={Trash2} danger label={`Remove ${fl.name}`} onClick={() => setF((x) => ({ ...x, files: x.files.filter((n) => n.id !== fl.id) }))} />
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="pc-foot">
        <button type="button" className="io-btn outline" onClick={back}><ArrowLeft size={14} /> Back</button>
        <div className="pc-foot-r">
          <button type="button" className="io-btn outline" onClick={clear}>Clear</button>
          <button type="button" className="io-btn outline" onClick={() => save(false)}>Save as Draft</button>
          <button type="button" className="io-btn" onClick={() => save(true)}><Save size={14} /> Save &amp; Complete</button>
        </div>
      </div>

      {leave && createPortal(
        <ConfirmDialog title="Discard changes" message="You have unsaved changes. Leave this form without saving?" confirmLabel="Discard" danger onConfirm={onBack} onClose={() => setLeave(false)} />,
        document.body,
      )}
    </div>
  );
}

function ProgressCounselling({ patient }) {
  const { toast } = useNurse();
  const key = `bl-counselling-${patient.id}`;
  const eduKey = `bl-counsel-edu-${patient.id}`;
  const [records, setRecords] = useState(() => pcSeed(patient));
  const [edu, setEdu] = useState({});
  const [tab, setTab] = useState(PC_TABS[0]);
  const [view, setView] = useState("list");
  const [editing, setEditing] = useState(null);
  const [selId, setSelId] = useState("");
  const [del, setDel] = useState(null);

  useEffect(() => {
    const saved = readJSON(key, null);
    setRecords(Array.isArray(saved) ? saved : pcSeed(patient));
    const e = readJSON(eduKey, {});
    setEdu(e && typeof e === "object" ? e : {});
    setView("list"); setEditing(null); setSelId(""); setTab(PC_TABS[0]);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  const persist = (next) => { setRecords(next); writeJSON(key, next); };
  const completed = useMemo(() => records.filter((r) => r.status === "Completed").sort(pcNewest), [records]);
  const all = useMemo(() => [...records].sort(pcNewest), [records]);
  const latest = completed[0] || null;
  const selected = completed.find((r) => r.id === selId) || latest;

  const onSave = (rec, complete) => {
    const exists = records.some((r) => r.id === rec.id);
    persist(exists ? records.map((r) => (r.id === rec.id ? rec : r)) : [rec, ...records]);
    setView("list"); setEditing(null);
    if (complete) { setSelId(rec.id); setTab(PC_TABS[0]); } else setTab(PC_TABS[1]);
    toast(complete ? "Counselling saved" : "Counselling saved as draft");
  };
  const openForm = (rec) => { setEditing(rec || null); setView("form"); };
  const remove = (r) => { persist(records.filter((x) => x.id !== r.id)); setDel(null); toast("Counselling record deleted"); };
  const toggleEdu = (m) => {
    const next = { ...edu };
    if (next[m.id]) delete next[m.id]; else next[m.id] = `${todayDDMMYYYY()} ${nowHHMM()} - ${NURSE.name}`;
    setEdu(next); writeJSON(eduKey, next);
    toast(next[m.id] ? `${m.title} marked as provided` : `${m.title} unmarked`);
  };
  const download = (fl) => { if (!fl.data) return; const a = document.createElement("a"); a.href = fl.data; a.download = fl.name; document.body.appendChild(a); a.click(); a.remove(); };
  const printSummary = (r) => {
    if (!r) return;
    const row = (l, v) => `<tr><th>${pcEsc(l)}</th><td>${pcEsc(v || "-")}</td></tr>`;
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>Counselling Summary</title><style>body{font-family:Inter,Arial,sans-serif;color:#172235;font-size:12px;padding:24px}h1{font-size:16px;margin:0 0 4px}p{margin:0 0 14px;color:#4a586b}table{border-collapse:collapse;width:100%;margin-bottom:14px}th,td{border:1px solid #cfe8f3;padding:7px 10px;text-align:left;vertical-align:top}th{width:200px;background:#e8f6fb}h2{font-size:13px;margin:14px 0 6px}pre{white-space:pre-wrap;font-family:inherit;margin:0}</style></head><body><h1>Counselling Summary</h1><p>${pcEsc(titleName(patient))} / ${pcEsc(patient.age)} Y / ${pcEsc(patient.gender)} &middot; UHID ${pcEsc(uhidOf(patient))} &middot; Encounter ${pcEsc(encounterOf(patient))}</p><table>${row("Counselling Date & Time", pcWhen(r))}${row("Counselled By", r.by)}${row("Topic / Discussion", r.topic)}${row("Location", r.location)}${row("Family Members Present", r.family)}${row("Interpreter Required", r.interp)}${row("Patient Response", r.understood)}${row("Emotional Status", r.emo)}${row("Questions Asked", r.asked)}${row("Satisfaction Level", r.sat)}${row("Next Follow Up Date", r.follow ? dmy(r.follow) : "")}${row("Notes Recorded By", r.recordedBy)}</table><h2>Summary</h2><pre>${pcEsc(r.summary)}</pre><h2>Advice Given</h2><ul>${(r.advice || []).map((a) => `<li>${pcEsc(a)}</li>`).join("") || "<li>-</li>"}</ul><h2>Patient Response</h2><pre>${pcEsc(r.response || "-")}</pre><h2>Discussion / Notes</h2><pre>${pcEsc(r.notes || "-")}</pre></body></html>`;
    const fr = document.createElement("iframe");
    fr.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
    document.body.appendChild(fr);
    fr.contentDocument.open(); fr.contentDocument.write(html); fr.contentDocument.close();
    setTimeout(() => { try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch { /* print blocked */ } setTimeout(() => fr.remove(), 1500); }, 250);
  };

  if (view === "form") return <CounsellingForm patient={patient} record={editing} onBack={() => { setView("list"); setEditing(null); }} onSave={onSave} />;

  const actions = (r) => (
    <div className="pc-acts">
      {r.status === "Completed" && <button type="button" className="pc-act view" onClick={() => { setSelId(r.id); setTab(PC_TABS[0]); }} aria-label="View details" title="View details"><Eye size={14} /></button>}
      <button type="button" className="pc-act edit" onClick={() => openForm(r)} aria-label="Edit counselling" title="Edit"><SquarePen size={14} /></button>
      <button type="button" className="pc-act del" onClick={() => setDel(r)} aria-label="Delete counselling" title="Delete"><Trash2 size={14} /></button>
    </div>
  );
  const dl = (l, v) => <div className="pc-dl-row"><dt>{l}</dt><dd><i>:</i><span>{v}</span></dd></div>;

  return (
    <div className="fx pc">
      <section className="fx-card pc-main" aria-label="Prognosis counselling">
        <header className="pc-head">
          <span className="pc-ic"><MessageSquareText size={18} strokeWidth={1.8} /></span>
          <h2>Prognosis Counselling</h2>
          <button type="button" className="io-btn pc-add" onClick={() => openForm(null)}><Plus size={14} /> Add Counselling</button>
        </header>
        <div className="inv-tabs" role="tablist">
          {PC_TABS.map((t) => <button key={t} type="button" role="tab" aria-selected={tab === t} className={tab === t ? "on" : ""} onClick={() => setTab(t)}>{t}</button>)}
        </div>

        {tab === "Counselling Summary" && (
          <div className="pc-grid">
            <div className="pc-left">
              <div className="pc-box">
                <h3 className="pc-boxt">Counselling Summary</h3>
                <div className="ncp-table-card fx-inner"><div className="ncp-scroll">
                  <table className="ncp-table pc-table">
                    <thead><tr><th>S. No.</th><th>Counselling Date &amp; Time</th><th>Counselled By</th><th>Topic / Discussion</th><th>Patient Response</th><th>Next Follow Up</th><th className="inv-c">Actions</th></tr></thead>
                    <tbody>
                      {completed.length === 0 && <tr className="inv-empty"><td colSpan={7} className="io-empty">No counselling recorded yet.</td></tr>}
                      {completed.map((r, i) => (
                        <tr key={r.id} className={selected?.id === r.id ? "pc-sel" : ""} onClick={() => setSelId(r.id)}>
                          <td>{i + 1}</td><td>{pcWhen(r)}</td><td>{r.by}</td><td>{r.topic}</td>
                          <td><PcPill cls={PC_UNDER_CLASS[r.understood] || "done"}>{r.understood}</PcPill></td><td>{r.follow ? dmy(r.follow) : "-"}</td>
                          <td className="inv-c" onClick={(e) => e.stopPropagation()}>{actions(r)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div></div>
                <p className="pc-total">Total Records: {completed.length}</p>
              </div>

              {selected && (
                <div className="pc-box">
                  <h3 className="pc-boxt">Counselling Details</h3>
                  <div className="pc-dl">
                    <dl>
                      {dl("Counselling Date & Time", pcWhen(selected))}{dl("Counselled By", <b>{selected.by}</b>)}{dl("Topic / Discussion", selected.topic)}{dl("Location", selected.location || "-")}
                      {dl("Patient", titleName(patient))}{dl("Family Members Present", selected.family || "-")}{dl("Interpreter Required", selected.interp)}
                    </dl>
                    <dl>
                      {dl("Patient Response", <PcPill cls={PC_UNDER_CLASS[selected.understood] || "done"}>{selected.understood}</PcPill>)}
                      {dl("Emotional Status", selected.emo ? <PcPill cls={PC_EMO_CLASS[selected.emo] || "blue"}>{selected.emo}</PcPill> : "-")}
                      {dl("Questions Asked", selected.asked ? <b className="pc-yes">{selected.asked}</b> : "-")}
                      {dl("Satisfaction Level", selected.sat ? <PcPill cls={PC_SAT_CLASS[selected.sat] || "req"}>{selected.sat}</PcPill> : "-")}
                      {dl("Next Follow Up Date", selected.follow ? dmy(selected.follow) : "-")}{dl("Notes Recorded By", selected.recordedBy || "-")}
                    </dl>
                  </div>
                  <h4 className="pc-dn-t">Discussion / Notes</h4>
                  <div className="pc-dn">{(selected.notes || selected.summary || "-").split("\n").map((l, i) => <p key={i}>{l}</p>)}</div>
                </div>
              )}
            </div>

            <aside className="pc-right" aria-label="Latest counselling notes">
              <h3 className="pc-boxt">Latest Counselling Notes</h3>
              {!latest && <p className="pc-none">No completed counselling yet.</p>}
              {latest && (
                <>
                  <div className="pc-note"><h4>Topic</h4><p>{latest.topic}</p></div>
                  <div className="pc-note"><h4>Summary</h4><p>{latest.summary}</p></div>
                  <div className="pc-note"><h4>Advice Given</h4>
                    {latest.advice?.length ? <ul>{latest.advice.map((a) => <li key={a}>{a}</li>)}</ul> : <p>-</p>}
                  </div>
                  <div className="pc-note"><h4>Patient Response</h4><p>{latest.response || "-"}</p></div>
                  <div className="pc-note"><h4>Attachments (if any)</h4>
                    {latest.files?.length ? latest.files.map((fl) => (
                      <div className="pc-file" key={fl.id}>
                        <FileText size={18} className="pc-pdf" /><span className="pc-fn" title={fl.name}>{fl.name}</span><small>{pcKb(fl.size)}</small>
                        <button type="button" className="sr-opt" disabled={!fl.data} onClick={() => download(fl)} aria-label={`Download ${fl.name}`} title={fl.data ? "Download" : "File content was not stored"}><Download size={14} /></button>
                      </div>
                    )) : <p>No attachments</p>}
                  </div>
                </>
              )}
              <div className="pc-printrow"><button type="button" className="io-btn pc-print" disabled={!latest} onClick={() => printSummary(selected || latest)}><Printer size={14} /> Print Summary</button></div>
            </aside>
          </div>
        )}

        {tab === "Counselling History" && (
          <div className="ncp-table-card fx-inner"><div className="ncp-scroll">
            <table className="ncp-table pc-table pc-hist">
              <thead><tr><th>S. No.</th><th>Counselling Date &amp; Time</th><th>Counselled By</th><th>Topic / Discussion</th><th>Status</th><th>Next Follow Up</th><th className="inv-c">Actions</th></tr></thead>
              <tbody>
                {all.length === 0 && <tr className="inv-empty"><td colSpan={7} className="io-empty">No counselling history yet.</td></tr>}
                {all.map((r, i) => (
                  <tr key={r.id}>
                    <td>{i + 1}</td><td>{pcWhen(r)}</td><td>{r.by}</td><td>{r.topic || "-"}</td>
                    <td><PcPill cls={r.status === "Completed" ? "done" : "req"}>{r.status}</PcPill></td><td>{r.follow ? dmy(r.follow) : "-"}</td>
                    <td className="inv-c">{actions(r)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div></div>
        )}

        {tab === "Educational Materials" && (
          <div className="ncp-table-card fx-inner"><div className="ncp-scroll">
            <table className="ncp-table pc-table pc-hist">
              <thead><tr><th>S. No.</th><th>Material</th><th>Type</th><th>Description</th><th>Provided On / By</th><th className="inv-c">Action</th></tr></thead>
              <tbody>
                {PC_EDU.map((m, i) => (
                  <tr key={m.id}>
                    <td>{i + 1}</td><td><b>{m.title}</b></td><td>{m.type}</td><td>{m.desc}</td>
                    <td>{edu[m.id] ? <PcPill cls="done">{edu[m.id]}</PcPill> : "-"}</td>
                    <td className="inv-c"><button type="button" className={`io-btn pc-edu${edu[m.id] ? " outline" : ""}`} onClick={() => toggleEdu(m)}>{edu[m.id] ? "Undo" : "Mark Provided"}</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div></div>
        )}
      </section>

      {del && createPortal(
        <ConfirmDialog title="Delete counselling" message={`Delete the "${del.topic || "draft"}" counselling record from ${pcWhen(del)}?`} confirmLabel="Delete" danger onConfirm={() => remove(del)} onClose={() => setDel(null)} />,
        document.body,
      )}
    </div>
  );
}

/* =====================================================================
   SCREENS: OT Booking Request (form)  and  OT Document (OT Booking Document, filled from the requests)
===================================================================== */
const OT_PROCEDURES = ["Appendectomy", "Cholecystectomy (Laparoscopic)", "Hernia Repair", "ORIF - Fracture Fixation", "Total Knee Replacement", "Caesarean Section", "Hysterectomy", "Cataract Surgery", "Debridement & Dressing", "Coronary Angioplasty"];
const OT_ROOMS = ["OT 1", "OT 2", "OT 3", "Minor OT", "Cardiac OT"];
const OT_TYPES = ["Planned", "Emergency", "Urgent"];
const OT_INSTRUMENTS = ["General Surgery Set", "Orthopaedic Set", "Laparoscopy Set", "Gynaecology Set", "Cataract Set", "Minor Procedure Set"];
const OT_PMR = ["Completed", "Pending", "Not Required"];
const OT_ANAES = ["General", "Spinal", "Epidural", "Regional Block", "Local", "Sedation"];
const OT_CATEGORY = ["Major", "Minor", "Day Care", "Emergency Procedure"];
const otKey = (id) => `bl-otbooking-${id}`;
const blankOt = () => ({ proc: "", surgeon: "", room: "", date: todayISO(), time: nowHHMM(), type: "Planned", instruments: "", pmr: "", anaes: "", category: "", remarks: "" });
const OT_REQ = ["proc", "surgeon", "room", "date", "time", "type", "instruments"];

function OtBookingRequest({ patient }) {
  const { patients, toast } = useNurse();
  const doctors = useDoctors();
  const [f, setF] = useState(blankOt);
  const [errors, setErrors] = useState({});

  useEffect(() => { setF(blankOt()); setErrors({}); }, [patient.id]);

  const set = (k) => (e) => {
    setF((x) => ({ ...x, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: "" }));
  };

  const save = () => {
    const err = {};
    const msg = { proc: "Select the procedure", surgeon: "Select the surgeon", room: "Select the OT room", date: "Select the procedure date", time: "Select the procedure time", type: "Select the type of surgery", instruments: "Select the OT instruments" };
    OT_REQ.forEach((k) => { if (!String(f[k]).trim()) err[k] = msg[k]; });
    if (f.date && f.date < todayISO()) err.date = "Procedure date cannot be in the past";
    /* one OT room cannot be booked twice for the same slot (checked across all patients) */
    if (!err.room && !err.date && !err.time) {
      let clash = null;
      patients.forEach((p) => {
        readJSON(otKey(p.id), []).forEach((b) => { if (b.status !== "Cancelled" && b.room === f.room && b.date === f.date && b.time === f.time) clash = p; });
      });
      if (clash) err.time = `${f.room} is already booked at ${f.time} on ${dmy(f.date)}${clash.id === patient.id ? "" : ` (${clash.name})`}`;
    }
    setErrors(err);
    if (Object.keys(err).length) return;
    const list = readJSON(otKey(patient.id), []);
    const entry = { id: `ot${Date.now()}`, ...f, remarks: f.remarks.trim(), status: "Requested", createdBy: NURSE.name, createdOn: `${todayISO()} ${nowHHMM()}` };
    writeJSON(otKey(patient.id), [...list, entry]);
    setF(blankOt());
    toast("OT booking request saved");
  };

  const row = (k, label, control, req) => (
    <div className="otr-row">
      <label htmlFor={`otr-${k}`}>{label}{req && <i className="fx-req"> *</i>}</label>
      <div>{control}{errors[k] && <span className="cc-err" role="alert">{errors[k]}</span>}</div>
    </div>
  );
  const sel = (k, options, ph) => <Sel id={`otr-${k}`} value={f[k]} onChange={set(k)} options={options} ph={ph} invalid={!!errors[k]} />;

  return (
    <div className="ot">
      <section className="otr-card" aria-label="OT booking request">
        <header className="ot-bar"><span className="cc-details-ic"><Calendar size={15} strokeWidth={1.8} /></span><h2>OT Booking Request</h2></header>
        <div className="otr-body">
          {row("proc", "Procedure Description", sel("proc", OT_PROCEDURES, "Select procedure description"), true)}
          {row("surgeon", "Surgeon", sel("surgeon", doctors, "Select surgeon"), true)}
          {row("room", "OT Room", sel("room", OT_ROOMS, "Select OT room"), true)}
          {row("date", "Procedure Date", <input id="otr-date" type="date" className="inv-f" value={f.date} min={todayISO()} onChange={set("date")} aria-invalid={errors.date ? true : undefined} />, true)}
          {row("time", "Procedure Time", <input id="otr-time" type="time" className="inv-f" value={f.time} onChange={set("time")} aria-invalid={errors.time ? true : undefined} />, true)}
          {row("type", "Type of surgery", sel("type", OT_TYPES, "Select type of surgery"), true)}
          {row("instruments", "OT Instruments", sel("instruments", OT_INSTRUMENTS, "Select instruments"), true)}
          {row("pmr", "PMR", sel("pmr", OT_PMR, "Select PMR"))}
          {row("anaes", "Anesthesia Type", sel("anaes", OT_ANAES, "Select anesthesia type"))}
          {row("category", "Surgery Category", sel("category", OT_CATEGORY, "Select surgery category"))}
          {row("remarks", "Remarks", <textarea id="otr-remarks" className="ncp-textarea otr-ta" rows={3} value={f.remarks} onChange={set("remarks")} placeholder="Enter remarks (if any)" />)}
          <div className="cc-actions fx-save"><button type="button" className="nd-btn primary cc-save" onClick={save}><Save size={15} /> Save</button></div>
        </div>
      </section>
    </div>
  );
}

const OTD_COLS = [
  [["Wheel In Time Out"], ["Anesthesia In/Out Date"], ["Antibiotics 1st Dose"], ["Incision Time (If)"], ["Department"], ["Mode of Anesthesia", "anaes"], ["Preoperative Diagnosis"], ["Checklist to be done"],
    ["Assistant Surgeon"], ["Anesthetist"], ["Scrub nurse"], ["Paca assistant"], ["OT Instrument", "instruments"], ["Circulating Nurse"], ["Special Procedure (If) Value"], ["Doctor Operation Fellow"], ["Nursing Matrix"]],
  [["Wheel Out Time (If)"], ["Skin Wipe / Prep Time"], ["Antibiotics 2nd Dose"], ["X-Ray Time (If)"], ["Operation Theater", "room"], ["Type of surgery", "type"]],
  [["Intubation time In/Out"], ["2nd Dose ( More than 2Hrs )"], null, null, ["Name Of Anesthetist"], ["ASA Grade"], ["Postoperative Diagnosis"]],
  [["Anesthesia End Time"]],
];

function OtDocument({ patient }) {
  const { toast } = useNurse();
  const key = otKey(patient.id);
  const [list, setList] = useState([]);
  const [selId, setSelId] = useState("");
  const [del, setDel] = useState(null);

  useEffect(() => {
    const saved = readJSON(key, []);
    const arr = Array.isArray(saved) ? saved : [];
    setList(arr);
    setSelId(arr.length ? arr[arr.length - 1].id : "");
    setDel(null);
  }, [key]);

  const sel = list.find((b) => b.id === selId) || null;
  const cancelBooking = (b) => {
    const next = list.map((x) => (x.id === b.id ? { ...x, status: "Cancelled" } : x));
    setList(next); writeJSON(key, next); setDel(null);
    toast("OT booking cancelled");
  };

  return (
    <div className="ot">
      <section className="otd-card" aria-label="OT booking document">
        <header className="ot-bar center"><h2>OT Booking Document</h2></header>
        {sel && (
          <div className="otd-sum">
            <div><small>Procedure</small><b>{sel.proc}</b></div>
            <div><small>Surgeon</small><b>{sel.surgeon}</b></div>
            <div><small>Date &amp; Time</small><b>{dmy(sel.date)} {t12(sel.time)}</b></div>
            <div><small>Status</small><span className={`inv-pill ${sel.status === "Cancelled" ? "cancelled" : "req"}`}>{sel.status}</span></div>
          </div>
        )}
        <div className="otd-grid">
          {OTD_COLS.map((col, ci) => (
            <ul className="otd-col" key={ci}>
              {col.map((it, i) => (it ? (
                <li key={it[0]}><span>{it[0]}{sel && it[1] && sel[it[1]] ? <> : <b className="otd-v">{sel[it[1]]}</b></> : null}</span></li>
              ) : <li className="otd-gap" key={`g${i}`} aria-hidden="true" />))}
            </ul>
          ))}
        </div>
        {!sel && <p className="otd-note">No OT booking yet. Fill the OT Booking Request form and the details will show here.</p>}
      </section>

      {list.length > 0 && (
        <section className="fx-card" aria-label="OT booking requests">
          <header className="bt-head"><span className="cc-details-ic"><FileText size={15} strokeWidth={1.8} /></span><h2>OT Booking Requests</h2></header>
          <div className="ncp-table-card fx-inner">
            <div className="ncp-scroll">
              <table className="ncp-table otd-table">
                <colgroup><col style={{ width: "5%" }} /><col style={{ width: "20%" }} /><col style={{ width: "13%" }} /><col style={{ width: "9%" }} /><col style={{ width: "15%" }} /><col style={{ width: "9%" }} /><col style={{ width: "10%" }} /><col style={{ width: "10%" }} /><col style={{ width: "9%" }} /></colgroup>
                <thead><tr><th>S No</th><th>Procedure</th><th>Surgeon</th><th>OT Room</th><th>Date &amp; Time</th><th>Type</th><th>Created By</th><th className="inv-c">Status</th><th className="inv-c">Action</th></tr></thead>
                <tbody>
                  {list.map((b, i) => (
                    <tr key={b.id} className={b.id === selId ? "otd-on" : ""} onClick={() => setSelId(b.id)} aria-selected={b.id === selId}>
                      <td>{i + 1}</td><td>{b.proc}</td><td>{b.surgeon}</td><td>{b.room}</td><td>{dmy(b.date)} {t12(b.time)}</td><td>{b.type}</td><td>{b.createdBy}</td>
                      <td className="inv-c"><span className={`inv-pill ${b.status === "Cancelled" ? "cancelled" : "req"}`}>{b.status}</span></td>
                      <td className="inv-c"><button type="button" className="inv-cancel" disabled={b.status === "Cancelled"} onClick={(e) => { e.stopPropagation(); setDel(b); }}><Trash2 size={13} /> Cancel</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}
      {del && createPortal(
        <ConfirmDialog title="Cancel OT booking" message={`Cancel the booking for ${del.proc} on ${dmy(del.date)} ${t12(del.time)}?`} confirmLabel="Cancel booking" danger onConfirm={() => cancelBooking(del)} onClose={() => setDel(null)} />,
        document.body,
      )}
    </div>
  );
}

/* =====================================================================
   SCREEN: ABC / ABG Formula  (colour legend + numbered formula reference)
===================================================================== */
const ABG_LEGEND = [["pH", "#e0705f"], ["pCO₂", "#3687c8"], ["HCO₃⁻", "#f5c842"], ["BE", "#279b82"], ["Anion Gap", "#6a3fc0"]];
const ABG_FORMULAS = [
  ["pH", "Measured"],
  ["pCO₂", "Measured (mmHg)"],
  ["HCO₃⁻", "Measured (mmol/L)"],
  ["BE", "Measured (mmol/L)"],
  ["Anion Gap (AG)", "Na⁺ − (Cl⁻ + HCO₃⁻)"],
  ["Corrected Anion Gap", "AG + 2.5 × (4.0 − Albumin in g/dL)"],
  ["Osmolarity", "2 × Na⁺ + Glucose/18 + BUN/2.8"],
  ["PaO₂/FiO₂ Ratio", "PaO₂ (mmHg) / FiO₂"],
  ["Alveolar Gas Equation (PAO₂)", "FiO₂ × (Pb − PH₂O) − PaCO₂ / R"],
  ["A–a Gradient", "PAO₂ − PaO₂"],
  ["H⁺ Concentration", "[H⁺] = 24 × PaCO₂ / HCO₃⁻"],
  ["Bicarbonate from Henderson–Hasselbalch", "HCO₃⁻ = 0.03 × PaCO₂ × 10^(pH − 6.1)"],
];

function AbgFormula() {
  return (
    <div className="ot">
      <section className="otd-card abg" aria-label="ABG formula">
        <header className="ot-bar center"><h2>ABG Formula</h2></header>
        <ul className="abg-legend" aria-label="Colour legend">
          {ABG_LEGEND.map(([label, color]) => (
            <li key={label}><span className="abg-sw" style={{ background: color }} aria-hidden="true" />{label}</li>
          ))}
        </ul>
        <ol className="abg-list">
          {ABG_FORMULAS.map(([name, formula], i) => (
            <li key={name}><span className="abg-name"><b>{i + 1}.</b>{name}</span><span className="abg-formula">{formula}</span></li>
          ))}
        </ol>
      </section>
    </div>
  );
}

/* =====================================================================
   SCREEN: MData Form  (Activities: MRD forms list with View / Complete / Print, Add MRD Form)
===================================================================== */
const MF_FORMS = ["Nursing Assessment Form", "Vital Signs Chart", "Medication Administration", "Fluid Balance Chart", "Pain Assessment Form", "Fall Risk Assessment", "Wound Care Record", "Discharge Checklist"];
const MF_PAGE = 5;
const mfKey = (id) => `bl-mrdforms-${id}`;
const nurseLabel = (n) => (/^nurse\b/i.test(n) ? n : `Nurse ${String(n).split(" ")[0]}`);
const mfNo = (n) => `ENR-${String(n).padStart(6, "0")}`;
const mfSeed = (patient) => {
  const t = todayISO();
  return [
    { id: "m845", no: 845, form: "Nursing Assessment Form", d: addDaysISO(t, -1), by: "Elakiya K.", nurse: "Nurse Priya", status: "Pending", remarks: "" },
    { id: "m844", no: 844, form: "Vital Signs Chart", d: addDaysISO(t, -1), by: "Divya R.", nurse: "Nurse Anitha", status: "Pending", remarks: "" },
    { id: "m843", no: 843, form: "Medication Administration", d: addDaysISO(t, -2), by: "Sneha M.", nurse: "Nurse Kavya", status: "Pending", remarks: "" },
  ].map((r) => ({ ...r, enc: encounterOf(patient) }));
};

function MDataForm({ patient }) {
  const { toast } = useNurse();
  const key = mfKey(patient.id);
  const [rows, setRows] = useState([]);
  const [page, setPage] = useState(1);
  const [adding, setAdding] = useState(false);
  const [f, setF] = useState({ form: "", d: todayISO(), nurse: nurseLabel(NURSE.name), remarks: "" });
  const [errors, setErrors] = useState({});
  const [view, setView] = useState(null);
  const [done, setDone] = useState(null);

  useEffect(() => {
    const saved = readJSON(key, null);
    setRows(Array.isArray(saved) ? saved : mfSeed(patient));
    setPage(1); setAdding(false); setView(null); setDone(null); setErrors({});
  }, [key, patient]);

  const persist = (next) => { setRows(next); writeJSON(key, next); };
  const sorted = useMemo(() => [...rows].sort((a, b) => (a.d === b.d ? b.no - a.no : b.d.localeCompare(a.d))), [rows]);
  const pages = Math.max(1, Math.ceil(sorted.length / MF_PAGE));
  const cur = Math.min(page, pages);
  const start = (cur - 1) * MF_PAGE;
  const slice = sorted.slice(start, start + MF_PAGE);

  const set = (k) => (e) => {
    setF((x) => ({ ...x, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: "" }));
  };
  const openAdd = () => { setF({ form: "", d: todayISO(), nurse: nurseLabel(NURSE.name), remarks: "" }); setErrors({}); setAdding(true); };

  const save = () => {
    const err = {};
    if (!f.form) err.form = "Select the form";
    if (!f.d) err.d = "Select the date";
    else if (f.d > todayISO()) err.d = "Date cannot be in the future";
    if (!f.nurse) err.nurse = "Select the nurse";
    if (!err.form && !err.d && rows.some((r) => r.form === f.form && r.d === f.d)) err.form = "This form is already added for the selected date";
    setErrors(err);
    if (Object.keys(err).length) return;
    const no = rows.reduce((m, r) => Math.max(m, r.no), 842) + 1;
    persist([...rows, { id: `m${Date.now()}`, no, form: f.form, d: f.d, by: NURSE.name, enc: encounterOf(patient), nurse: f.nurse, status: "Pending", remarks: f.remarks.trim() }]);
    setAdding(false); setPage(1);
    toast("MRD form added");
  };

  const complete = (r) => {
    persist(rows.map((x) => (x.id === r.id ? { ...x, status: "Completed", doneOn: `${todayISO()} ${nowHHMM()}`, doneBy: NURSE.name } : x)));
    setDone(null);
    toast(`${r.form} marked complete`);
  };

  const print = (r) => {
    const row = (l, v) => `<tr><th>${pcEsc(l)}</th><td>${pcEsc(v || "-")}</td></tr>`;
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>${pcEsc(r.form)}</title><style>body{font-family:Inter,Arial,sans-serif;color:#172235;font-size:12px;padding:24px}h1{font-size:16px;margin:0 0 4px}p{margin:0 0 14px;color:#4a586b}table{border-collapse:collapse;width:100%}th,td{border:1px solid #cfe8f3;padding:7px 10px;text-align:left;vertical-align:top}th{width:200px;background:#e8f6fb}</style></head><body><h1>${pcEsc(r.form)}</h1><p>${pcEsc(titleName(patient))} / ${pcEsc(patient.age)} Y / ${pcEsc(patient.gender)} &middot; UHID ${pcEsc(uhidOf(patient))}</p><table>${row("Encounter No", mfNo(r.no))}${row("Form Name", r.form)}${row("Date", dmy(r.d))}${row("Created By", r.by)}${row("Encounter ID", r.enc)}${row("Nurse", r.nurse)}${row("Status", r.status)}${row("Completed On", r.doneOn ? `${dmy(r.doneOn.slice(0, 10))} ${r.doneOn.slice(11)}` : "")}${row("Completed By", r.doneBy)}${row("Remarks", r.remarks)}</table><p style="margin-top:14px">Printed by ${pcEsc(NURSE.name)} on ${pcEsc(todayDDMMYYYY())} ${pcEsc(nowHHMM())}</p></body></html>`;
    const fr = document.createElement("iframe");
    fr.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
    document.body.appendChild(fr);
    fr.contentDocument.open(); fr.contentDocument.write(html); fr.contentDocument.close();
    setTimeout(() => { try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch { /* print blocked */ } setTimeout(() => fr.remove(), 1500); }, 250);
  };

  return (
    <div className="fx mf">
      <section className="fx-card" aria-label="Activities">
        <header className="mf-head">
          <h2>Activities</h2>
          <button type="button" className="io-btn" onClick={openAdd}><Plus size={14} /> Add MRD Form</button>
        </header>

        <div className="ncp-table-card fx-inner">
          <div className="ncp-scroll">
            <table className="ncp-table mf-table">
              <colgroup><col style={{ width: "11%" }} /><col style={{ width: "19%" }} /><col style={{ width: "10%" }} /><col style={{ width: "11%" }} /><col style={{ width: "13%" }} /><col style={{ width: "11%" }} /><col style={{ width: "8.5%" }} /><col style={{ width: "9.5%" }} /><col style={{ width: "7%" }} /></colgroup>
              <thead><tr><th>Encounter No</th><th>Form Name</th><th>Date</th><th>Created By</th><th>Encounter ID</th><th>Nurse</th><th>View</th><th>Complete</th><th>Print</th></tr></thead>
              <tbody>
                {!slice.length && <tr className="inv-empty"><td colSpan={9} className="io-empty">No MRD forms added yet.</td></tr>}
                {slice.map((r) => (
                  <tr key={r.id}>
                    <td>{mfNo(r.no)}</td><td>{r.form}</td><td>{dmy(r.d)}</td><td>{r.by}</td><td>{r.enc}</td><td>{r.nurse}</td>
                    <td><button type="button" className="mf-btn view" onClick={() => setView(r)} aria-label={`View ${r.form}`}><Eye size={14} /> View</button></td>
                    <td>
                      {r.status === "Completed"
                        ? <button type="button" className="mf-btn complete on" disabled title={r.doneOn ? `Completed by ${r.doneBy}` : undefined}><Check size={14} /> Completed</button>
                        : <button type="button" className="mf-btn complete" onClick={() => setDone(r)} aria-label={`Complete ${r.form}`}><Check size={14} /> Complete</button>}
                    </td>
                    <td><button type="button" className="mf-btn view" onClick={() => print(r)} aria-label={`Print ${r.form}`}><Printer size={14} /> Print</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="sr-foot">
          <span>{sorted.length ? `Showing ${start + 1} – ${start + slice.length} of ${sorted.length} records` : "Showing 0 records"}</span>
          <div className="sr-pager" role="navigation" aria-label="Pagination">
            <button type="button" aria-label="Previous page" disabled={cur === 1} onClick={() => setPage(cur - 1)}><ChevronLeft size={14} /></button>
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => <button key={n} type="button" className={n === cur ? "on" : ""} aria-current={n === cur ? "page" : undefined} onClick={() => setPage(n)}>{n}</button>)}
            <button type="button" aria-label="Next page" disabled={cur === pages} onClick={() => setPage(cur + 1)}><ChevronRight size={14} /></button>
          </div>
        </div>
      </section>

      {adding && createPortal(
        <Modal title="Add MRD Form" subtitle={`${titleName(patient)} / ${patient.age} Y / ${patient.gender} - ${encounterOf(patient)}`} onClose={() => setAdding(false)} width={520}
          footer={<><button type="button" className="nd-btn ghost" onClick={() => setAdding(false)}>Cancel</button><button type="button" className="nd-btn primary" onClick={save}><Save size={15} /> Save</button></>}>
          <div className="mf-form">
            <Fld id="mf-form" label="Form Name" req err={errors.form}><Sel id="mf-form" value={f.form} onChange={set("form")} options={MF_FORMS} ph="Select form" invalid={!!errors.form} /></Fld>
            <Fld id="mf-d" label="Date" req err={errors.d}><input id="mf-d" type="date" className="inv-f" value={f.d} max={todayISO()} onChange={set("d")} aria-invalid={errors.d ? true : undefined} /></Fld>
            <Fld id="mf-nurse" label="Nurse" req err={errors.nurse}><Sel id="mf-nurse" value={f.nurse} onChange={set("nurse")} options={Array.from(new Set(STAFF.map(nurseLabel)))} ph="Select nurse" invalid={!!errors.nurse} /></Fld>
            <Fld id="mf-rem" label="Remarks"><textarea id="mf-rem" className="ncp-textarea" rows={3} value={f.remarks} onChange={set("remarks")} placeholder="Enter remarks (if any)" /></Fld>
          </div>
        </Modal>,
        document.body,
      )}

      {view && createPortal(
        <Modal title={view.form} subtitle={`${mfNo(view.no)} - ${titleName(patient)} / ${patient.age} Y / ${patient.gender}`} onClose={() => setView(null)} width={520}>
          <div className="mf-view">
            {[["Encounter No", mfNo(view.no)], ["Form Name", view.form], ["Date", dmy(view.d)], ["Created By", view.by], ["Encounter ID", view.enc], ["Nurse", view.nurse],
              ["Status", view.status], ["Completed On", view.doneOn ? `${dmy(view.doneOn.slice(0, 10))} ${view.doneOn.slice(11)}` : "-"], ["Completed By", view.doneBy || "-"], ["Remarks", view.remarks || "-"]].map(([l, v]) => (
              <div className="mf-vrow" key={l}><b>{l}</b><span>{v}</span></div>
            ))}
          </div>
        </Modal>,
        document.body,
      )}

      {done && createPortal(
        <ConfirmDialog title="Complete MRD form" message={`Mark "${done.form}" (${mfNo(done.no)}) as complete?`} confirmLabel="Complete" onConfirm={() => complete(done)} onClose={() => setDone(null)} />,
        document.body,
      )}
    </div>
  );
}

/* =====================================================================
   SCREEN: Discharge Plan  (Discharge Form: patient info, diagnosis, treatment, medications, follow up,
   notes + billing summary, payment, prepared by, authorised by with signature; draft / approve)
===================================================================== */
const DC_TYPES = ["Discharged", "LAMA", "Referred", "Absconded", "Expired"];
const DC_STATUS = ["Improved", "Stable", "Unchanged", "Deteriorated", "Expired"];
const DC_PAY = ["Cash", "Card", "UPI", "Net Banking", "Insurance"];
const DC_FORMS = ["Tablet", "Capsule", "Syrup", "Injection", "Ointment", "Drops"];
const DC_BILL = [["Room Charges", "room"], ["Consultation Fees", "consult"], ["Nursing Charges", "nursing"], ["Lab Investigations", "lab"], ["Procedures", "proc"], ["Medications", "meds"], ["Other Charges", "other"]];
const dcNum = (v) => { const n = parseFloat(v); return Number.isFinite(n) && n > 0 ? n : 0; };
const inr = (n) => `₹ ${Number(n || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const nowLocal = () => `${todayISO()}T${nowHHMM()}`;
const dcKey = (id) => `bl-discharge-${id}`;
const dcDraftKey = (id) => `bl-discharge-draft-${id}`;
const dcMed = (name, form, dose, freq, days, instr, i) => ({ id: `dm${i}`, name, form, dose, freq, days, instr });
const blankDc = (patient) => ({
  doctor: patient.doctor, dod: todayISO(), dtime: nowHHMM(), dtype: "Discharged", dstatus: "Improved",
  primary: detailsFor(patient).diagnosis, secondary: "Hypertension",
  treatment: "Patient was treated with medication, diet management and regular monitoring.", outcome: "Patient condition improved and stable.",
  meds: [
    dcMed("Metformin 500mg", "Tablet", "500 mg", "BD", "30 Days", "After Food", 1), dcMed("Glimepiride 2mg", "Tablet", "2 mg", "OD", "30 Days", "Before Breakfast", 2),
    dcMed("Telmisartan 40mg", "Tablet", "40 mg", "OD", "30 Days", "After Food", 3), dcMed("Atorvastatin 10mg", "Tablet", "10 mg", "OD (Night)", "30 Days", "After Dinner", 4),
    dcMed("Vitamin B Complex", "Tablet", "1 Tab", "OD", "30 Days", "After Food", 5),
  ],
  fuDate: addDaysISO(todayISO(), 10), fuDoctor: patient.doctor, fuInstr: "Low sugar diet, Regular exercise, Take medicines as per prescription.",
  notes: "Patient is hemodynamically stable. No active complaints. Advised regular follow up and medication continuation.", remarks: "",
  bill: { room: "3750", consult: "1000", nursing: "1250", lab: "2850", proc: "1550", meds: "4650", other: "700", discount: "1250", paid: "14500" },
  payMode: "Card", receipt: "", payDate: todayISO(),
  prepName: NURSE.name, prepDesig: "Discharge Nurse", prepAt: nowLocal(),
  authName: patient.doctor, authDesig: "Consultant", signature: "", authAt: nowLocal(),
});

function Money({ value, onChange, label, red }) {
  const [focus, setFocus] = useState(false);
  const shown = focus || value === "" ? value : `₹ ${Number(value).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  return (
    <input type="text" inputMode="decimal" className={`dp-amt${red ? " red" : ""}`} value={shown} placeholder="₹ 0.00" aria-label={label}
      onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
      onChange={(e) => { const v = e.target.value.replace(/[^\d.]/g, ""); if ((v.match(/\./g) || []).length > 1) return; onChange({ target: { value: v } }); }} />
  );
}

function SignPad({ onApply, onClose }) {
  const ref = useRef(null);
  const drawing = useRef(false);
  const [dirty, setDirty] = useState(false);
  useEffect(() => {
    const ctx = ref.current.getContext("2d");
    ctx.lineWidth = 2; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = "#172235";
  }, []);
  const pos = (e) => {
    const r = ref.current.getBoundingClientRect();
    return [((e.clientX - r.left) * ref.current.width) / r.width, ((e.clientY - r.top) * ref.current.height) / r.height];
  };
  const down = (e) => {
    drawing.current = true;
    ref.current.setPointerCapture(e.pointerId);
    const ctx = ref.current.getContext("2d"); const [x, y] = pos(e);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 0.1, y + 0.1); ctx.stroke(); setDirty(true);
  };
  const move = (e) => {
    if (!drawing.current) return;
    const ctx = ref.current.getContext("2d"); const [x, y] = pos(e);
    ctx.lineTo(x, y); ctx.stroke();
  };
  const clear = () => { ref.current.getContext("2d").clearRect(0, 0, ref.current.width, ref.current.height); setDirty(false); };
  return (
    <Modal title="Sign Here" subtitle="Draw the signature with your mouse, finger or stylus" onClose={onClose} width={560}
      footer={<><button type="button" className="nd-btn ghost" onClick={clear}>Clear</button><button type="button" className="nd-btn primary" disabled={!dirty} onClick={() => onApply(ref.current.toDataURL("image/png"))}><Check size={15} /> Apply</button></>}>
      <canvas ref={ref} className="dp-canvas" width={480} height={170} aria-label="Signature pad" onPointerDown={down} onPointerMove={move} onPointerUp={() => { drawing.current = false; }} onPointerLeave={() => { drawing.current = false; }} />
    </Modal>
  );
}

function DischargePlan({ patient }) {
  const { toast } = useNurse();
  const doctors = useDoctors();
  const key = dcKey(patient.id), draftKey = dcDraftKey(patient.id);
  const [d, setD] = useState(() => blankDc(patient));
  const [rec, setRec] = useState(null);
  const [errors, setErrors] = useState({});
  const [note, setNote] = useState("");
  const [sign, setSign] = useState(false);
  const [reopen, setReopen] = useState(false);

  useEffect(() => {
    const approved = readJSON(key, null);
    const draft = readJSON(draftKey, null);
    setRec(approved);
    setD(approved ? { ...blankDc(patient), ...approved.data } : draft ? { ...blankDc(patient), ...draft } : blankDc(patient));
    setNote(approved ? "" : draft ? "Saved draft restored" : "");
    setErrors({}); setSign(false); setReopen(false);
  }, [key, draftKey, patient]);

  const locked = rec?.status === "Approved";
  const adm = admIso(patient);
  const stay = d.dod && adm ? Math.max(1, Math.round((Date.parse(d.dod) - Date.parse(adm)) / 864e5)) : 0;
  const total = DC_BILL.reduce((n, [, k]) => n + dcNum(d.bill[k]), 0);
  const discount = dcNum(d.bill.discount), paid = dcNum(d.bill.paid);
  const payable = Math.max(0, total - discount);
  const balance = payable - paid;

  const set = (k) => (e) => {
    setD((x) => ({ ...x, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: "" }));
  };
  const setBill = (k) => (e) => { setD((x) => ({ ...x, bill: { ...x.bill, [k]: e.target.value } })); if (errors.bill) setErrors((x) => ({ ...x, bill: "" })); };
  const setMed = (id, k) => (e) => { setD((x) => ({ ...x, meds: x.meds.map((m) => (m.id === id ? { ...m, [k]: e.target.value } : m)) })); if (errors.meds) setErrors((x) => ({ ...x, meds: "" })); };
  const addMed = () => setD((x) => ({ ...x, meds: [...x.meds, dcMed("", "Tablet", "", "", "", "", Date.now())] }));
  const delMed = (id) => setD((x) => ({ ...x, meds: x.meds.filter((m) => m.id !== id) }));

  const validate = () => {
    const err = {};
    if (!d.dod) err.dod = "Required"; else if (adm && d.dod < adm) err.dod = "Before admission date";
    if (!d.dtime) err.dtime = "Required";
    if (!d.primary.trim()) err.primary = "Enter the primary diagnosis";
    if (!d.treatment.trim()) err.treatment = "Enter the treatment summary";
    if (d.fuDate && d.dod && d.fuDate < d.dod) err.fuDate = "Before discharge date";
    if (!d.meds.some((m) => m.name.trim())) err.meds = "Add at least one discharge medication";
    else if (d.meds.some((m) => !m.name.trim() && (m.dose || m.freq || m.days || m.instr))) err.meds = "Enter the medication name in every row";
    if (discount > total) err.bill = "Discount cannot exceed total charges";
    else if (paid > payable) err.bill = "Amount paid cannot exceed total payable";
    if (paid > 0 && !d.receipt.trim()) err.receipt = "Enter the receipt / transaction no";
    if (!d.prepName) err.prepName = "Select";
    if (!d.authName) err.authName = "Select";
    if (!d.signature) err.signature = "Signature is required to approve";
    return err;
  };

  const saveDraft = () => {
    writeJSON(draftKey, d);
    setNote("Draft saved"); toast("Discharge draft saved");
  };
  const approve = () => {
    const err = validate();
    setErrors(err);
    if (Object.keys(err).length) { setNote(""); return; }
    const record = { status: "Approved", approvedBy: NURSE.name, approvedOn: `${todayISO()} ${nowHHMM()}`, data: { ...d, meds: d.meds.filter((m) => m.name.trim()) } };
    writeJSON(key, record);
    try { localStorage.removeItem(draftKey); } catch { /* storage unavailable */ }
    setRec(record); setD({ ...d, meds: record.data.meds }); setNote("");
    toast("Discharge approved");
  };
  const reopenForm = () => {
    const next = { ...rec, status: "Reopened" };
    writeJSON(key, next); setRec(next); setReopen(false);
    toast("Discharge reopened for editing");
  };

  const errCount = Object.values(errors).filter(Boolean).length;
  const bad = (k) => (errors[k] ? true : undefined);
  const ro = (id, label, value) => <Fld id={id} label={label}><input id={id} className="inv-f dp-ro" value={value} readOnly tabIndex={-1} /></Fld>;
  const sec = (t) => <h3 className="dp-sec">{t}</h3>;

  return (
    <div className="dp">
      <div className="dp-grid">
        <section className="fx-card dp-main" aria-label="Discharge form">
          <h2 className="dp-title">Discharge Form</h2>
          <p className="dp-sub">Enter and manage patient discharge details</p>
          <fieldset className="dp-fs" disabled={locked}>
            {sec("Patient Information")}
            <div className="dp-g4">
              {ro("dp-uhid", "UHID / Encounter No", `${uhidOf(patient)} / ${encounterOf(patient)}`)}
              {ro("dp-name", "Patient Name", titleName(patient))}
              {ro("dp-age", "Age / Gender", `${patient.age} Y / ${patient.gender}`)}
              {ro("dp-phone", "Phone Number", detailsFor(patient).phone)}
              {ro("dp-ward", "Ward / Bed", `${fullWard(patient.ward)} / ${patient.room || "-"} / ${patient.bed}`)}
              <Fld id="dp-doc" label="Doctor"><Sel id="dp-doc" value={d.doctor} onChange={set("doctor")} options={doctors} ph="Select" /></Fld>
              {ro("dp-doa", "Date of Admission", dmy(adm))}
              <Fld id="dp-dod" label="Date of Discharge" err={errors.dod}><input id="dp-dod" type="date" className="inv-f" value={d.dod} min={adm || undefined} onChange={set("dod")} aria-invalid={bad("dod")} /></Fld>
              {ro("dp-stay", "Total Days of Stay", `${stay} ${stay === 1 ? "Day" : "Days"}`)}
              <Fld id="dp-dt" label="Discharge Time" err={errors.dtime}><input id="dp-dt" type="time" className="inv-f" value={d.dtime} onChange={set("dtime")} aria-invalid={bad("dtime")} /></Fld>
              <Fld id="dp-type" label="Discharge Type"><Sel id="dp-type" value={d.dtype} onChange={set("dtype")} options={DC_TYPES} ph="Select" /></Fld>
              <Fld id="dp-status" label="Discharge Status"><Sel id="dp-status" value={d.dstatus} onChange={set("dstatus")} options={DC_STATUS} ph="Select" /></Fld>
            </div>

            {sec("Diagnosis on Discharge")}
            <div className="dp-g2">
              <Fld id="dp-prim" label="Primary Diagnosis" err={errors.primary}><input id="dp-prim" className="inv-f" value={d.primary} onChange={set("primary")} aria-invalid={bad("primary")} /></Fld>
              <Fld id="dp-sec" label="Secondary Diagnosis"><input id="dp-sec" className="inv-f" value={d.secondary} onChange={set("secondary")} /></Fld>
            </div>

            {sec("Treatment Summary")}
            <div className="dp-g2">
              <Fld id="dp-treat" label="Treatment / Procedure" err={errors.treatment}><textarea id="dp-treat" className="ncp-textarea dp-ta" rows={2} value={d.treatment} onChange={set("treatment")} aria-invalid={bad("treatment")} /></Fld>
              <Fld id="dp-out" label="Outcome"><textarea id="dp-out" className="ncp-textarea dp-ta" rows={2} value={d.outcome} onChange={set("outcome")} /></Fld>
            </div>

            {sec("Medications on Discharge")}
            <div className="ncp-table-card fx-inner dp-meds"><div className="ncp-scroll">
              <table className="ncp-table dp-table">
                <colgroup><col style={{ width: "6%" }} /><col style={{ width: "24%" }} /><col style={{ width: "11%" }} /><col style={{ width: "11%" }} /><col style={{ width: "14%" }} /><col style={{ width: "13%" }} /><col style={{ width: "16%" }} /><col style={{ width: "5%" }} /></colgroup>
                <thead><tr><th>S.No</th><th>Medication Name</th><th>Form</th><th>Dose</th><th>Frequency</th><th>Duration / Days</th><th>Instructions</th><th><span className="sr-only">Remove</span></th></tr></thead>
                <tbody>
                  {d.meds.map((m, i) => (
                    <tr key={m.id}>
                      <td>{i + 1}</td>
                      <td><input className="inv-f dp-cell" value={m.name} onChange={setMed(m.id, "name")} aria-label={`Medication ${i + 1} name`} /></td>
                      <td><select className="inv-f dp-cell" value={m.form} onChange={setMed(m.id, "form")} aria-label={`Medication ${i + 1} form`}>{DC_FORMS.map((x) => <option key={x}>{x}</option>)}</select></td>
                      <td><input className="inv-f dp-cell" value={m.dose} onChange={setMed(m.id, "dose")} aria-label={`Medication ${i + 1} dose`} /></td>
                      <td><input className="inv-f dp-cell" list="dp-freq" value={m.freq} onChange={setMed(m.id, "freq")} aria-label={`Medication ${i + 1} frequency`} /></td>
                      <td><input className="inv-f dp-cell" value={m.days} onChange={setMed(m.id, "days")} aria-label={`Medication ${i + 1} duration`} /></td>
                      <td><input className="inv-f dp-cell" list="dp-instr" value={m.instr} onChange={setMed(m.id, "instr")} aria-label={`Medication ${i + 1} instructions`} /></td>
                      <td className="inv-c"><button type="button" className="inv-cancel dp-x" aria-label={`Remove medication ${i + 1}`} onClick={() => delMed(m.id)}><Trash2 size={13} /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <datalist id="dp-freq">{["OD", "BD", "TDS", "QID", "OD (Night)", "SOS"].map((x) => <option key={x} value={x} />)}</datalist>
              <datalist id="dp-instr">{["After Food", "Before Food", "Before Breakfast", "After Dinner", "With Water"].map((x) => <option key={x} value={x} />)}</datalist>
            </div></div>
            {errors.meds && <p className="cc-err" role="alert">{errors.meds}</p>}
            <button type="button" className="dp-add" onClick={addMed}><Plus size={13} /> Add medication</button>

            {sec("Follow Up")}
            <div className="dp-g3">
              <Fld id="dp-fud" label="Next Follow Up Date" err={errors.fuDate}><input id="dp-fud" type="date" className="inv-f" value={d.fuDate} onChange={set("fuDate")} aria-invalid={bad("fuDate")} /></Fld>
              <Fld id="dp-fudoc" label="Follow Up Doctor"><Sel id="dp-fudoc" value={d.fuDoctor} onChange={set("fuDoctor")} options={doctors} ph="Select" /></Fld>
              <Fld id="dp-fui" label="Instructions / Advice"><input id="dp-fui" className="inv-f" value={d.fuInstr} onChange={set("fuInstr")} /></Fld>
            </div>

            {sec("Discharge Summary Notes")}
            <textarea id="dp-notes" className="ncp-textarea dp-ta dp-notes" rows={4} value={d.notes} onChange={set("notes")} aria-label="Discharge summary notes" />
            <div className="dp-remarks"><label htmlFor="dp-rem">Remarks</label><input id="dp-rem" className="inv-f" value={d.remarks} onChange={set("remarks")} placeholder="Enter any additional remarks..." /></div>
          </fieldset>
        </section>

        <aside className="dp-side">
          <fieldset className="dp-fs" disabled={locked}>
            <section className="fx-card dp-card" aria-label="Billing summary">
              <h3 className="dp-sec dp-sec0">Billing Summary</h3>
              {DC_BILL.map(([label, k]) => (
                <label className="dp-bill" key={k}><span>{label}</span><Money value={d.bill[k]} onChange={setBill(k)} label={label} /></label>
              ))}
              <div className="dp-bill dp-sum"><span>Total Charges</span><b>{inr(total)}</b></div>
              <label className="dp-bill"><span>Discount</span><Money red value={d.bill.discount} onChange={setBill("discount")} label="Discount" /></label>
              <div className="dp-bill dp-sum big"><span>Total Payable</span><b className="blue">{inr(payable)}</b></div>
              <label className="dp-bill"><span>Amount Paid</span><Money value={d.bill.paid} onChange={setBill("paid")} label="Amount paid" /></label>
              <div className="dp-bill dp-sum"><span>Balance Amount</span><b className={balance > 0 ? "red" : "green"}>{inr(balance)}</b></div>
              {errors.bill && <p className="cc-err" role="alert">{errors.bill}</p>}
            </section>

            <section className="fx-card dp-card" aria-label="Payment details">
              <h3 className="dp-sec dp-sec0">Payment Details</h3>
              <Fld id="dp-pm" label="Payment Mode"><Sel id="dp-pm" value={d.payMode} onChange={set("payMode")} options={DC_PAY} ph="Select" /></Fld>
              <Fld id="dp-rc" label="Transaction / Receipt No" err={errors.receipt}><input id="dp-rc" className="inv-f" value={d.receipt} onChange={set("receipt")} placeholder="e.g. RCPT/2026/00789" aria-invalid={bad("receipt")} /></Fld>
              <Fld id="dp-pd" label="Payment Date"><input id="dp-pd" type="date" className="inv-f" value={d.payDate} onChange={set("payDate")} /></Fld>
            </section>

            <section className="fx-card dp-card" aria-label="Prepared by">
              <h3 className="dp-sec dp-sec0">Prepared By</h3>
              <div className="dp-line"><label htmlFor="dp-pn">Name</label><div><Sel id="dp-pn" value={d.prepName} onChange={set("prepName")} options={STAFF} ph="Select" invalid={!!errors.prepName} /></div></div>
              <div className="dp-line"><label htmlFor="dp-pdg">Designation</label><input id="dp-pdg" className="inv-f" value={d.prepDesig} onChange={set("prepDesig")} /></div>
              <div className="dp-line"><label htmlFor="dp-pat">Date &amp; Time</label><input id="dp-pat" type="datetime-local" className="inv-f" value={d.prepAt} onChange={set("prepAt")} /></div>
            </section>

            <section className="fx-card dp-card" aria-label="Authorised by">
              <h3 className="dp-sec dp-sec0">Authorised By</h3>
              <div className="dp-line"><label htmlFor="dp-an">Name</label><div><Sel id="dp-an" value={d.authName} onChange={set("authName")} options={doctors} ph="Select" invalid={!!errors.authName} /></div></div>
              <div className="dp-line"><label htmlFor="dp-adg">Designation</label><input id="dp-adg" className="inv-f" value={d.authDesig} onChange={set("authDesig")} /></div>
              <div className="dp-line"><span className="dp-lbl">Signature</span>
                <div>
                  <button type="button" className={`dp-sign${errors.signature ? " err" : ""}`} onClick={() => setSign(true)} aria-label={d.signature ? "Change signature" : "Sign here"}>
                    {d.signature ? <img src={d.signature} alt="Signature" /> : <><Pencil size={13} /> Sign Here</>}
                  </button>
                  {errors.signature && <span className="cc-err" role="alert">{errors.signature}</span>}
                </div>
              </div>
              <div className="dp-line"><label htmlFor="dp-aat">Date &amp; Time</label><input id="dp-aat" type="datetime-local" className="inv-f" value={d.authAt} onChange={set("authAt")} /></div>
            </section>
          </fieldset>
        </aside>
      </div>

      <div className="dp-foot">
        <span className="dp-note">
          {locked ? <><span className="inv-pill done">Approved</span> by {rec.approvedBy} on {dmy(rec.approvedOn.slice(0, 10))} {rec.approvedOn.slice(11)}</>
            : errCount > 0 ? <span className="cc-err" role="alert">{errCount} field{errCount > 1 ? "s need" : " needs"} attention</span> : note}
        </span>
        {locked
          ? <button type="button" className="bt-btn grey" onClick={() => setReopen(true)}>Reopen</button>
          : <>
            <button type="button" className="dp-draft" onClick={saveDraft}><Save size={14} /> Save as Draft</button>
            <button type="button" className="bt-btn solid dp-approve" onClick={approve}><Check size={14} /> Approve Discharge</button>
          </>}
      </div>

      {sign && createPortal(<SignPad onClose={() => setSign(false)} onApply={(url) => { setD((x) => ({ ...x, signature: url })); setErrors((x) => ({ ...x, signature: "" })); setSign(false); }} />, document.body)}
      {reopen && createPortal(<ConfirmDialog title="Reopen discharge" message="Reopen the approved discharge form for editing? It must be approved again." confirmLabel="Reopen" onConfirm={reopenForm} onClose={() => setReopen(false)} />, document.body)}
    </div>
  );
}

/* =====================================================================
   PAGE: Patient Assessment (banner + 27 tiles + the screen of the selected tile)
   Add each new tile screen above as its own component and render it below.
===================================================================== */
/* =====================================================================
   SCREEN: Radiology  (Requests List + Request Details panel, and the
   "Create Radiology Booking Request" form opened by "New Radiology Request")
===================================================================== */
const RD_KEY = (id) => `bl-radiology-${id}`;
const RD_STATUS_CLASS = { Pending: "req", Scheduled: "violet", "In Progress": "blue", Completed: "done", Cancelled: "cancelled" };
const RD_BAR = { Pending: "#e0a800", Scheduled: "#7a5bd0", "In Progress": "#2455c3", Completed: "#12a05c", Cancelled: "#d92d35" };
const RD_PRIORITIES = ["Routine", "High", "Urgent", "STAT"];
const RD_PRI_CLASS = { Routine: "blue", High: "cancelled", Urgent: "req", STAT: "cancelled" };
const RD_PAY_CLASS = { Paid: "done", Unpaid: "req" };
const RD_RANGES = [["today", "Today"], ["7", "Last 7 days"], ["30", "Last 30 days"]];
const RD_REQ_TYPES = ["New Request", "Repeat Study", "Follow-up Study"];
const RD_REF_DEPTS = ["General Medicine", "Cardiology", "Orthopaedics", "Neurology", "Surgery", "Obstetrics & Gynaecology", "Urology", "Paediatrics"];
const RD_MODALITIES = ["X-Ray", "CT", "MRI", "USG", "Mammography", "Fluoroscopy"];
const RD_PARTS = {
  "X-Ray": ["Chest", "Abdomen", "KUB", "Skull", "Spine", "Pelvis", "Right Knee", "Left Knee"],
  CT: ["Brain", "Chest", "Abdomen", "Spine"],
  MRI: ["Brain", "Spine", "Knee Joint", "Abdomen"],
  USG: ["Abdomen", "Pelvis", "Abdomen and Pelvis", "KUB", "Neck"],
  Mammography: ["Both Breasts"],
  Fluoroscopy: ["Barium Swallow", "Barium Meal"],
};
const RD_VIEWS = { "X-Ray": ["PA View", "AP View", "Lateral View", "Oblique View"], CT: ["Plain", "Contrast"], MRI: ["Plain", "Contrast"], USG: ["Standard"], Mammography: ["CC View", "MLO View"], Fluoroscopy: ["Standard"] };
const RD_TECHS = ["Dr. Ramesh Iyer (Radiologist)", "Dr. Meena Subramanian (Radiologist)", "Technician Arun K", "Technician Divya S"];
const RD_MAX = { ind: 500, prep: 200, remarks: 200 };
const RD_FILE_OK = /\.(pdf|jpe?g|png)$/i;
const RD_FILE_MAX = 5 * 1024 * 1024;
const RD_NOFLT = { range: "", status: "All", pri: "All", mod: "All", pay: "All" };
const RD_REQUIRED = { dt: "Select the request date & time", pri: "Select the priority", type: "Select the request type", by: "Select who is requesting", doctor: "Select the ordering doctor", dept: "Select the department", mod: "Select the imaging modality", part: "Select the body part / region", view: "Select the view / projection", ind: "Enter the clinical history / indication", test: "Enter the test / examination", sd: "Select the schedule date", st: "Select the schedule time" };

const rdStamp = () => `${todayISO()} ${nowHHMM()}`;
const rdFmt = (s) => (s ? `${dmy(s.slice(0, 10))} ${t12(s.slice(11, 16))}` : "-");
const rdPad3 = (n) => String(n).padStart(3, "0");
const rdCmp = (a, b) => `${b.d} ${b.t}`.localeCompare(`${a.d} ${a.t}`);
const rdAddMin = (t, n) => { const [h, m] = t.split(":").map(Number); const x = (h * 60 + m + n + 1440) % 1440; return `${pad2(Math.floor(x / 60))}:${pad2(x % 60)}`; };
const rdTest = (mod, part, view) => [mod, part, view && view !== "Standard" ? view : ""].filter(Boolean).join(" ");
const rdBytes = (n) => (n < 1048576 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1048576).toFixed(1)} MB`);

/* demonstration requests, dated relative to today; real saves replace them in localStorage */
const rdSeed = (patient) => {
  const t = todayISO();
  const doc = patient.doctor || "Dr. Raghavan K";
  /* [day offset, time, doctor, department, modality, test, priority, status, payment, schedule offset, schedule time, indication, instructions] */
  const rows = [
    [0, "11:20", doc, "Cardiology", "USG", "USG Abdomen", "Routine", "Pending", "Paid", null, "", "Fever with abdominal pain.", "Please ensure fasting for 6 hours before scan."],
    [0, "08:05", "Dr. Priya Menon", "Physician", "X-Ray", "X-Ray Chest PA View", "Routine", "Pending", "Paid", null, "", "Cough and breathlessness for 3 days.", "No special preparation required."],
    [-1, "10:15", "Dr. Priya Menon", "Physician", "CT", "CT Brain Plain", "High", "Scheduled", "Paid", 1, "16:00", "Sudden onset headache with giddiness.", "Remove all metallic objects before the scan."],
    [-1, "16:10", "Dr. Saravanan P", "Ortho", "MRI", "MRI Knee Joint", "Routine", "In Progress", "Paid", 0, "09:30", "Right knee pain after a fall.", "Check for metal implants before the scan."],
    [-2, "13:30", "Dr. Saravanan P", "Ortho", "X-Ray", "X-Ray KUB", "Routine", "Completed", "Paid", -1, "15:00", "Right flank pain, suspected renal stone.", "No special preparation required."],
    [-2, "09:40", doc, "Cardiology", "CT", "CT Chest Contrast", "High", "Pending", "Unpaid", null, "", "Persistent cough, rule out mass lesion.", "Check serum creatinine before contrast."],
    [-3, "12:00", "Dr. Priya Menon", "Physician", "USG", "USG Pelvis", "Routine", "Scheduled", "Unpaid", 2, "10:30", "Lower abdominal pain.", "Full bladder required. Drink 1 litre of water."],
    [-3, "15:25", "Dr. Saravanan P", "Ortho", "X-Ray", "X-Ray Right Knee AP View", "Routine", "Pending", "Paid", null, "", "Swelling after a fall.", "No special preparation required."],
    [-4, "14:50", "Dr. Priya Menon", "Physician", "CT", "CT Abdomen Contrast", "Routine", "Completed", "Paid", -3, "11:00", "Abdominal distension, rule out obstruction.", "Take the oral contrast 1 hour before the scan."],
    [-4, "09:15", doc, "Cardiology", "MRI", "MRI Brain Plain", "High", "Scheduled", "Paid", 3, "11:30", "Recurrent syncope, evaluate for a structural cause.", "Remove all metallic objects before the scan."],
  ];
  return rows.map(([off, tm, doctor, refDept, mod, proc, pri, status, pay, sOff, st, ind, ins], i) => {
    const d = addDaysISO(t, off);
    const sd = sOff === null ? "" : addDaysISO(t, sOff);
    const events = [
      { label: "Request Created", by: doctor, on: `${d} ${tm}` },
      { label: "Request Received in Radiology", by: "Radiology", on: `${d} ${rdAddMin(tm, 2)}` },
    ];
    if (status !== "Pending") events.push({ label: `Accepted and scheduled for ${dmy(sd)} ${t12(st)}`, by: "Radiology", on: `${d} ${rdAddMin(tm, 10)}` });
    if (status === "In Progress" || status === "Completed") events.push({ label: "Scan started", by: "Radiology", on: `${sd} ${st}` });
    if (status === "Completed") events.push({ label: "Scan completed", by: "Radiology", on: `${sd} ${rdAddMin(st, 25)}` });
    return {
      id: `RAD${d.replace(/-/g, "")}${rdPad3(i + 1)}`, seed: true, d, t: tm, doctor, refDept, mod, proc, pri, status, pay, sd, st,
      assigned: status === "Pending" ? "" : RD_TECHS[0], ind, ins, attach: null, waiting: false, events,
    };
  });
};

function Radiology({ patient }) {
  const { toast } = useNurse();
  const key = RD_KEY(patient.id);
  const [list, setList] = useState([]);
  const [view, setView] = useState("list"); /* list | new */
  const [selId, setSelId] = useState("");
  const [panel, setPanel] = useState(true);
  const [checked, setChecked] = useState([]);
  const [query, setQuery] = useState("");
  const [more, setMore] = useState(false);
  const [flt, setFlt] = useState(RD_NOFLT);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [menu, setMenu] = useState(null);
  const [dlg, setDlg] = useState(null); /* { kind: schedule | note | history | reject, id } */
  const [dlgF, setDlgF] = useState({ date: "", time: "", who: "", note: "" });
  const [dlgErr, setDlgErr] = useState("");

  const readList = () => {
    const saved = readJSON(key, null);
    return Array.isArray(saved) && saved.length ? saved : rdSeed(patient);
  };

  useEffect(() => {
    const arr = readList();
    setList(arr);
    setSelId([...arr].sort(rdCmp)[0]?.id || "");
    setPanel(true); setView("list"); setChecked([]); setQuery(""); setMore(false); setFlt(RD_NOFLT); setPage(1); setMenu(null); setDlg(null);
  }, [key]);

  useEffect(() => {
    if (!menu) return undefined;
    const close = () => setMenu(null);
    const onKey = (e) => { if (e.key === "Escape") close(); };
    const onDown = (e) => { if (!e.target.closest?.(".sr-menu, .rd-opt")) close(); };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    return () => {
      window.removeEventListener("keydown", onKey); window.removeEventListener("mousedown", onDown);
      window.removeEventListener("resize", close); window.removeEventListener("scroll", close, true);
    };
  }, [menu]);

  const commit = (next) => { setList(next); writeJSON(key, next); };
  const sel = list.find((r) => r.id === selId) || null;
  const dlgReq = dlg ? list.find((r) => r.id === dlg.id) : null;

  const counts = useMemo(() => {
    const c = { Pending: 0, Scheduled: 0, "In Progress": 0, Completed: 0, Cancelled: 0 };
    list.forEach((r) => { c[r.status] += 1; });
    return c;
  }, [list]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const t = todayISO();
    const from = flt.range === "today" ? t : flt.range === "7" ? addDaysISO(t, -7) : flt.range === "30" ? addDaysISO(t, -30) : "";
    return list.filter((r) => {
      if (from && r.d < from) return false;
      if (flt.status !== "All" && r.status !== flt.status) return false;
      if (flt.pri !== "All" && r.pri !== flt.pri) return false;
      if (flt.mod !== "All" && r.mod !== flt.mod) return false;
      if (flt.pay !== "All" && r.pay !== flt.pay) return false;
      if (q && !`${r.id} ${patient.name} ${uhidOf(patient)} ${r.proc} ${r.doctor}`.toLowerCase().includes(q)) return false;
      return true;
    }).sort(rdCmp);
  }, [list, query, flt, patient]);

  const pages = Math.max(1, Math.ceil(rows.length / size));
  const cur = Math.min(page, pages);
  const start = (cur - 1) * size;
  const slice = rows.slice(start, start + size);
  const allOn = slice.length > 0 && slice.every((r) => checked.includes(r.id));
  const filtered = query.trim() || Object.keys(RD_NOFLT).some((k) => flt[k] !== RD_NOFLT[k]);

  const setF = (k) => (e) => { setFlt((x) => ({ ...x, [k]: e.target.value })); setPage(1); };
  const pick = (id) => { setSelId(id); setPanel(true); setChecked([id]); };
  const toggleOne = (id) => { setChecked((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id])); if (!checked.includes(id)) { setSelId(id); setPanel(true); } };
  const toggleAll = () => setChecked((c) => (allOn ? c.filter((id) => !slice.some((r) => r.id === id)) : Array.from(new Set([...c, ...slice.map((r) => r.id)]))));

  const refresh = () => { const arr = readList(); setList(arr); if (!arr.some((r) => r.id === selId)) setSelId([...arr].sort(rdCmp)[0]?.id || ""); toast("Radiology requests refreshed"); };
  const exportCsv = () => {
    const src = checked.length ? rows.filter((r) => checked.includes(r.id)) : rows;
    if (!src.length) { toast("No requests to export"); return; }
    const head = ["Request ID", "Request Date", "Request Time", "Patient", "UHID", "Requested By", "Modality / Procedure", "Priority", "Scheduled Date & Time", "Status", "Payment"];
    const body = src.map((r) => [r.id, dmy(r.d), t12(r.t), titleName(patient), uhidOf(patient), `${r.doctor} (${r.refDept})`, r.proc, r.pri, r.sd ? `${dmy(r.sd)} ${t12(r.st)}` : "-", r.status, r.pay]);
    const csv = [head, ...body].map((row) => row.map(csvCell).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = `radiology-requests-${patient.id}-${todayISO()}.csv`;
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    toast(`${src.length} request${src.length > 1 ? "s" : ""} exported`);
  };

  /* every change keeps a timeline entry with the nurse's name and the real time */
  const change = (id, patch, label, msg, bad) => {
    commit(list.map((r) => (r.id === id ? { ...r, ...patch, events: label ? [...r.events, { label, by: NURSE.name, on: rdStamp(), ...(bad ? { bad: true } : {}) }] : r.events } : r)));
    if (msg) toast(msg);
  };

  const openDlg = (kind, r) => {
    setMenu(null); setDlgErr("");
    setDlgF({ date: r.sd || r.prefDate || todayISO(), time: r.st || r.prefTime || nowHHMM(), who: r.assigned || "", note: "" });
    setDlg({ kind, id: r.id });
  };
  const closeDlg = () => { setDlg(null); setDlgErr(""); };

  const submitSchedule = () => {
    if (!dlgF.date || !dlgF.time || !dlgF.who) { setDlgErr("Select the date, time and who it is assigned to"); return; }
    if (dlgF.date < todayISO() || (dlgF.date === todayISO() && dlgF.time < nowHHMM())) { setDlgErr("Schedule cannot be in the past"); return; }
    change(dlg.id, { status: "Scheduled", sd: dlgF.date, st: dlgF.time, assigned: dlgF.who, waiting: false }, `Accepted and scheduled for ${dmy(dlgF.date)} ${t12(dlgF.time)}`, "Request accepted and scheduled");
    closeDlg();
  };
  const submitNote = () => {
    if (!dlgF.note.trim()) { setDlgErr("Enter the note"); return; }
    change(dlg.id, {}, `Note: ${dlgF.note.trim()}`, "Note added");
    closeDlg();
  };

  const openMenu = (id) => (e) => {
    if (menu && menu.id === id) { setMenu(null); return; }
    const b = e.currentTarget.getBoundingClientRect();
    const top = b.bottom + 4 + 150 > window.innerHeight ? b.top - 4 - 146 : b.bottom + 4;
    setMenu({ id, top, left: Math.max(8, b.right - 168) });
  };
  const menuReq = menu && list.find((r) => r.id === menu.id);

  const created = (entry) => {
    commit([...list, entry]);
    setFlt(RD_NOFLT); setQuery(""); setPage(1); setSelId(entry.id); setPanel(true); setChecked([entry.id]); setView("list");
    toast(`Radiology request ${entry.id} created`);
  };

  if (view === "new") {
    return <RadiologyForm patient={patient} list={list} onCancel={() => setView("list")} onCreate={created} />;
  }

  const KPIS = [
    ["Total Requests", list.length, FileText, "#e6f0ff", "#2455c3"],
    ["Pending", counts.Pending, Clock, "#fff1de", "#946200"],
    ["Scheduled", counts.Scheduled, Calendar, "#f1e8ff", "#5b3fb0"],
    ["In Progress", counts["In Progress"], Activity, "#e0f8fd", "#078fbe"],
    ["Completed", counts.Completed, CircleCheck, "#e5f8ea", "#087b4b"],
    ["Cancelled", counts.Cancelled, CircleX, "#ffe9ee", "#c8222a"],
  ];
  const canSchedule = sel && sel.status === "Pending";
  const canWait = sel && sel.status === "Pending" && !sel.waiting;
  const canReject = sel && (sel.status === "Pending" || sel.status === "Scheduled");
  const nowItem = sel && ({
    Pending: sel.waiting ? "Waiting list - pending with Radiology Department" : "Pending with Radiology Department",
    Scheduled: `Awaiting scan on ${dmy(sel.sd)} ${t12(sel.st)}`,
    "In Progress": "Scan in progress",
  })[sel.status];

  return (
    <div className="rd">
      <div className="rd-top">
        <div className="rd-kpis">
          {KPIS.map(([label, n, Icon, tint, color]) => (
            <div className="rd-kpi" key={label}>
              <span className="rd-kpi-ic" style={{ background: tint, color }}><Icon size={16} strokeWidth={1.8} /></span>
              <span><small>{label}</small><b>{n}</b></span>
            </div>
          ))}
        </div>
        <div className="rd-btns">
          <button type="button" className="rd-btn ghost" onClick={refresh}><RefreshCw size={13} /> Refresh</button>
          <button type="button" className="rd-btn ghost" onClick={exportCsv}><Download size={13} /> Export</button>
          <button type="button" className="rd-btn primary" onClick={() => setView("new")}><Plus size={14} /> New Radiology Request</button>
        </div>
      </div>
      <div className={panel && sel ? "rd-grid" : "rd-grid solo"}>
        <div className="rd-left">
          <section className="sr-card rd-card" aria-label="Radiology requests">
            <div className="rd-filters">
              <div className="inv-fld"><label htmlFor="rd-range">Date Range</label>
                <select id="rd-range" className="inv-f inv-sel" value={flt.range} onChange={setF("range")}>
                  <option value="">Select Date Range</option>{RD_RANGES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </div>
              <div className="inv-fld"><label htmlFor="rd-status">Status</label>
                <select id="rd-status" className="inv-f inv-sel" value={flt.status} onChange={setF("status")}>
                  {["All", ...Object.keys(RD_STATUS_CLASS)].map((o) => <option key={o}>{o}</option>)}
                </select>
              </div>
              <div className="inv-fld"><label htmlFor="rd-pri">Priority</label>
                <select id="rd-pri" className="inv-f inv-sel" value={flt.pri} onChange={setF("pri")}>
                  {["All", ...RD_PRIORITIES].map((o) => <option key={o}>{o}</option>)}
                </select>
              </div>
              <div className="inv-fld"><label htmlFor="rd-mod">Modality</label>
                <select id="rd-mod" className="inv-f inv-sel" value={flt.mod} onChange={setF("mod")}>
                  {["All", ...RD_MODALITIES].map((o) => <option key={o}>{o}</option>)}
                </select>
              </div>
              <span className="sr-search rd-search">
                <input className="inv-f" placeholder="Search by Patient / Request ID / UHID" value={query} aria-label="Search requests" onChange={(e) => { setQuery(e.target.value); setPage(1); }} />
                <Search size={14} />
              </span>
              <button type="button" className={more || flt.pay !== "All" ? "rd-btn ghost rd-fbtn on" : "rd-btn ghost rd-fbtn"} aria-pressed={more} onClick={() => setMore(!more)}>Filters <Funnel size={13} /></button>
            </div>
            {more && (
              <div className="rd-more">
                <div className="inv-fld"><label htmlFor="rd-pay">Payment</label>
                  <select id="rd-pay" className="inv-f inv-sel" value={flt.pay} onChange={setF("pay")}>{["All", "Paid", "Unpaid"].map((o) => <option key={o}>{o}</option>)}</select>
                </div>
                <button type="button" className="sr-clear" onClick={() => { setFlt(RD_NOFLT); setQuery(""); setPage(1); }}>Clear all</button>
              </div>
            )}

            <h3 className="rd-list-title">Requests List ({rows.length})</h3>
            <div className="ncp-table-card sr-table-card">
              <div className="ncp-scroll">
                <table className="ncp-table rd-table">
                  <colgroup><col style={{ width: "3.5%" }} /><col style={{ width: "11%" }} /><col style={{ width: "10%" }} /><col style={{ width: "12%" }} /><col style={{ width: "12%" }} /><col style={{ width: "11%" }} /><col style={{ width: "7.5%" }} /><col style={{ width: "10%" }} /><col style={{ width: "8.5%" }} /><col style={{ width: "6.5%" }} /><col style={{ width: "8%" }} /></colgroup>
                  <thead>
                    <tr>
                      <th className="rd-c"><input type="checkbox" checked={allOn} onChange={toggleAll} aria-label="Select all requests on this page" /></th>
                      <th>Request ID</th><th>Request Date &amp; Time</th><th>Patient</th><th>Requested By</th><th>Modality / Procedure</th>
                      <th>Priority</th><th>Scheduled Date &amp; Time</th><th className="inv-c">Status</th><th className="inv-c">Payment</th><th className="inv-c">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {slice.map((r) => (
                      <tr key={r.id} className={r.id === selId && panel ? "rd-on" : ""} style={{ "--rd-bar": RD_BAR[r.status] }} onClick={() => pick(r.id)}>
                        <td className="rd-c" onClick={(e) => e.stopPropagation()}><input type="checkbox" checked={checked.includes(r.id)} onChange={() => toggleOne(r.id)} aria-label={`Select ${r.id}`} /></td>
                        <td><b className="rd-id">{r.id}</b></td>
                        <td><b>{dmy(r.d)}</b><small>{t12(r.t)}</small></td>
                        <td><span className="rd-pt"><i className="rd-ip">IP</i><b>{patient.name}</b></span><small>{uhidOf(patient)}</small></td>
                        <td><b>{r.doctor}</b><small>({r.refDept})</small></td>
                        <td>{r.proc}</td>
                        <td><span className={`inv-pill ${RD_PRI_CLASS[r.pri]}`}>{r.pri}</span></td>
                        <td>{r.sd ? <><b>{dmy(r.sd)}</b><small>{t12(r.st)}</small></> : "-"}</td>
                        <td className="inv-c"><span className={`inv-pill ${RD_STATUS_CLASS[r.status]}`}>{r.status}</span></td>
                        <td className="inv-c"><span className={`inv-pill ${RD_PAY_CLASS[r.pay]}`}>{r.pay}</span></td>
                        <td className="inv-c" onClick={(e) => e.stopPropagation()}>
                          <span className="rd-acts">
                            <button type="button" className="rd-ic" aria-label={`View ${r.id}`} onClick={() => pick(r.id)}><Eye size={15} /></button>
                            <button type="button" className="rd-ic rd-opt" aria-label={`More options for ${r.id}`} aria-haspopup="menu" aria-expanded={menu?.id === r.id} onClick={openMenu(r.id)}><EllipsisVertical size={15} /></button>
                          </span>
                        </td>
                      </tr>
                    ))}
                    {!slice.length && <tr className="inv-empty"><td colSpan={11}>{filtered ? "No radiology requests match the filters." : "No radiology requests yet."}</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="sr-foot">
              <span>{rows.length ? `Showing ${start + 1} to ${start + slice.length} of ${rows.length} entries` : "Showing 0 entries"}</span>
              <div className="rd-foot-r">
                <div className="sr-pager" role="navigation" aria-label="Pagination">
                  <button type="button" aria-label="Previous page" disabled={cur === 1} onClick={() => setPage(cur - 1)}><ChevronLeft size={14} /></button>
                  {Array.from({ length: pages }, (_, i) => i + 1).map((n) => <button key={n} type="button" className={n === cur ? "on" : ""} aria-current={n === cur ? "page" : undefined} onClick={() => setPage(n)}>{n}</button>)}
                  <button type="button" aria-label="Next page" disabled={cur === pages} onClick={() => setPage(cur + 1)}><ChevronRight size={14} /></button>
                </div>
                <select className="inv-f inv-sel rd-size" aria-label="Rows per page" value={size} onChange={(e) => { setSize(Number(e.target.value)); setPage(1); }}>
                  {[5, 10, 20, 50].map((n) => <option key={n} value={n}>{n} / page</option>)}
                </select>
              </div>
            </div>
          </section>
        </div>

        {panel && sel && (
          <aside className="rd-side" aria-label="Request details">
            <header className="rd-side-head"><h3>Request Details</h3><button type="button" className="rd-x" aria-label="Close details" onClick={() => setPanel(false)}><X size={16} /></button></header>
            <div className="rd-side-id"><span>Request ID : <b>{sel.id}</b></span><span className={`inv-pill ${RD_STATUS_CLASS[sel.status]}`}>{sel.status}</span></div>

            <div className="rd-kv">
              <div>
                <p><span>Patient :</span><b>{patient.name} ({patient.age} Y / {patient.gender}) <i className="rd-ip">IP</i></b></p>
                <p><span>UHID :</span><b>{uhidOf(patient)}</b></p>
                <p><span>Requested By :</span><b>{sel.doctor} ({sel.refDept})</b></p>
                <p><span>Request Date &amp; Time :</span><b>{dmy(sel.d)} {t12(sel.t)}</b></p>
              </div>
              <div>
                <p><span>Priority :</span><b>{sel.pri}</b></p>
                <p><span>Modality / Procedure :</span><b>{sel.proc}</b></p>
                <p><span>Payment Status :</span><b>{sel.pay}</b></p>
                {sel.attach && <p><span>Attachment :</span><b>{sel.attach.name}</b></p>}
              </div>
            </div>

            <div className="rd-note">
              <p><span>Clinical Indication / Reason</span>{sel.ind || "-"}</p>
              <p><span>Special Instructions</span>{sel.ins || "-"}</p>
            </div>
            <div className="rd-sched">
              <p><span>Scheduled Date &amp; Time :</span><b>{sel.sd ? `${dmy(sel.sd)} ${t12(sel.st)}` : "-"}</b></p>
              <p><span>Assigned To :</span><b>{sel.assigned || "-"}</b></p>
            </div>

            <h4 className="rd-sec">Actions</h4>
            <div className="rd-acts3">
              <button type="button" className="rd-act ok" disabled={!canSchedule} onClick={() => openDlg("schedule", sel)}><Calendar size={13} /> Accept &amp; Schedule</button>
              <button type="button" className="rd-act wait" disabled={!canWait} onClick={() => change(sel.id, { waiting: true }, "Marked as waiting", "Request marked as waiting")}><Clock size={13} /> Mark as Waiting</button>
              <button type="button" className="rd-act bad" disabled={!canReject} onClick={() => openDlg("reject", sel)}><CircleX size={13} /> Reject Request</button>
            </div>
            <div className="rd-acts2">
              <button type="button" className="rd-btn ghost" onClick={() => openDlg("history", sel)}><Eye size={13} /> View History</button>
              <button type="button" className="rd-btn ghost" onClick={() => openDlg("note", sel)}><StickyNote size={13} /> Add Note</button>
            </div>

            <h4 className="rd-sec">Timeline</h4>
            <ol className="rd-tl">
              {sel.events.map((ev, i) => (
                <li key={`${ev.on}-${i}`} className={ev.bad ? "bad" : ev.label.startsWith("Note:") ? "note" : "ok"}>
                  <i aria-hidden="true">{ev.bad ? <X size={9} strokeWidth={3} /> : ev.label.startsWith("Note:") ? null : <Check size={9} strokeWidth={3} />}</i>
                  <b>{ev.label}</b>
                  <small>{rdFmt(ev.on)} by {ev.by}</small>
                </li>
              ))}
              {nowItem && <li className="now"><i aria-hidden="true" /><b>{nowItem}</b></li>}
            </ol>
          </aside>
        )}
      </div>

      {menu && menuReq && createPortal(
        <div className="sr-menu" role="menu" style={{ top: menu.top, left: menu.left }}>
          <button type="button" role="menuitem" onClick={() => { pick(menuReq.id); setMenu(null); }}><Eye size={13} /> View details</button>
          <button type="button" role="menuitem" disabled={menuReq.status !== "Scheduled"} onClick={() => { change(menuReq.id, { status: "In Progress" }, "Scan started", "Scan started"); setMenu(null); }}><Play size={13} /> Start scan</button>
          <button type="button" role="menuitem" disabled={menuReq.status !== "In Progress"} onClick={() => { change(menuReq.id, { status: "Completed" }, "Scan completed", "Request marked as completed"); setMenu(null); }}><CircleCheck size={13} /> Mark completed</button>
          <button type="button" role="menuitem" className="danger" disabled={menuReq.status !== "Pending" && menuReq.status !== "Scheduled"} onClick={() => openDlg("reject", menuReq)}><Trash2 size={13} /> Cancel request</button>
        </div>,
        document.body,
      )}

      {dlg && dlgReq && dlg.kind === "reject" && createPortal(
        <ConfirmDialog title="Reject radiology request" message={`Reject ${dlgReq.id} (${dlgReq.proc})? The request will be marked as Cancelled.`} confirmLabel="Reject request" danger
          onConfirm={() => change(dlg.id, { status: "Cancelled", waiting: false }, "Request rejected", "Request rejected", true)} onClose={closeDlg} />,
        document.body,
      )}

      {dlg && dlgReq && dlg.kind === "schedule" && createPortal(
        <Modal title="Accept & Schedule" subtitle={`${dlgReq.id} - ${dlgReq.proc}`} onClose={closeDlg} width={440}
          footer={<><button type="button" className="rd-btn ghost" onClick={closeDlg}>Cancel</button><button type="button" className="rd-btn primary" onClick={submitSchedule}><Check size={14} /> Schedule</button></>}>
          <div className="rd-dlg">
            <div className="rd-g2">
              <Fld id="rd-d-date" label="Schedule Date" req><input id="rd-d-date" type="date" className="inv-f" min={todayISO()} value={dlgF.date} onChange={(e) => setDlgF((x) => ({ ...x, date: e.target.value }))} /></Fld>
              <Fld id="rd-d-time" label="Schedule Time" req><input id="rd-d-time" type="time" className="inv-f" value={dlgF.time} onChange={(e) => setDlgF((x) => ({ ...x, time: e.target.value }))} /></Fld>
            </div>
            <Fld id="rd-d-who" label="Assigned To" req><Sel id="rd-d-who" value={dlgF.who} onChange={(e) => setDlgF((x) => ({ ...x, who: e.target.value }))} options={RD_TECHS} ph="Select radiologist / technician" /></Fld>
            {dlgErr && <span className="cc-err" role="alert">{dlgErr}</span>}
          </div>
        </Modal>,
        document.body,
      )}

      {dlg && dlgReq && dlg.kind === "note" && createPortal(
        <Modal title="Add Note" subtitle={`${dlgReq.id} - ${dlgReq.proc}`} onClose={closeDlg} width={440}
          footer={<><button type="button" className="rd-btn ghost" onClick={closeDlg}>Cancel</button><button type="button" className="rd-btn primary" onClick={submitNote}><Save size={14} /> Save note</button></>}>
          <div className="rd-dlg">
            <Fld id="rd-d-note" label="Note" req>
              <textarea id="rd-d-note" className="ncp-textarea" rows={4} maxLength={300} placeholder="Enter note..." value={dlgF.note} onChange={(e) => setDlgF((x) => ({ ...x, note: e.target.value }))} />
              <span className="rd-count">{dlgF.note.length} / 300</span>
            </Fld>
            {dlgErr && <span className="cc-err" role="alert">{dlgErr}</span>}
          </div>
        </Modal>,
        document.body,
      )}

      {dlg && dlgReq && dlg.kind === "history" && createPortal(
        <Modal title="Request History" subtitle={`${dlgReq.id} - ${dlgReq.proc}`} onClose={closeDlg} width={520}
          footer={<button type="button" className="rd-btn ghost" onClick={closeDlg}>Close</button>}>
          <ol className="rd-hist">
            {[...dlgReq.events].reverse().map((ev, i) => (
              <li key={`${ev.on}-${i}`}><b>{ev.label}</b><small>{rdFmt(ev.on)} by {ev.by}</small></li>
            ))}
          </ol>
        </Modal>,
        document.body,
      )}
    </div>
  );
}

const blankRd = (patient) => ({
  dt: `${todayISO()}T${nowHHMM()}`, pri: "Routine", type: "New Request", by: `Nursing Staff (${NURSE.name})`, doctor: patient.doctor || "", dept: "Radiology", ref: "General Medicine",
  mod: "", part: "", view: "", ind: "", test: "", testTouched: false, contrast: "No", preg: patient.gender === "F" ? "No" : "NA", allergy: "No",
  sd: todayISO(), st: nowHHMM(), prep: "", transport: "No", consent: false, ack: false, remarks: "", file: null,
});

function RadiologyForm({ patient, list, onCancel, onCreate }) {
  const doctors = useDoctors();
  const fileRef = useRef(null);
  const [f, setF] = useState(() => blankRd(patient));
  const [errors, setErrors] = useState({});

  const clear = (k) => { if (errors[k]) setErrors((x) => ({ ...x, [k]: "" })); };
  const set = (k) => (e) => { setF((x) => ({ ...x, [k]: e.target.value })); clear(k); };
  const radio = (k, v) => { setF((x) => ({ ...x, [k]: v })); clear(k); };
  const withTest = (x) => (x.testTouched ? x : { ...x, test: rdTest(x.mod, x.part, x.view) });
  const setMod = (e) => {
    const mod = e.target.value;
    const views = RD_VIEWS[mod] || [];
    setF((x) => withTest({ ...x, mod, part: "", view: views.length === 1 ? views[0] : "" }));
    setErrors((x) => ({ ...x, mod: "", part: "", view: "", test: "" }));
  };
  const setPart = (e) => { setF((x) => withTest({ ...x, part: e.target.value })); setErrors((x) => ({ ...x, part: "", test: "" })); };
  const setView = (e) => { setF((x) => withTest({ ...x, view: e.target.value })); setErrors((x) => ({ ...x, view: "", test: "" })); };
  const setTest = (e) => { setF((x) => ({ ...x, test: e.target.value, testTouched: true })); clear("test"); };

  const pickFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!RD_FILE_OK.test(file.name)) { setErrors((x) => ({ ...x, file: "Only PDF, JPG or PNG files are allowed" })); return; }
    if (file.size > RD_FILE_MAX) { setErrors((x) => ({ ...x, file: "File is larger than 5 MB" })); return; }
    setF((x) => ({ ...x, file: { name: file.name, size: file.size } }));
    clear("file");
  };

  const submit = () => {
    const err = {};
    Object.keys(RD_REQUIRED).forEach((k) => { if (!String(f[k]).trim()) err[k] = RD_REQUIRED[k]; });
    if (!err.sd && f.sd < todayISO()) err.sd = "Schedule date cannot be in the past";
    if (!err.sd && !err.st && f.sd === todayISO() && f.st < nowHHMM()) err.st = "Schedule time cannot be in the past";
    if (!f.consent) err.consent = "Patient consent is required";
    if (!f.ack) err.ack = "Please acknowledge the details";
    setErrors(err);
    if (Object.keys(err).length) return;

    const [d, t] = f.dt.split("T");
    let n = list.length + 1;
    const idOf = (i) => `RAD${d.replace(/-/g, "")}${rdPad3(i)}`;
    while (list.some((r) => r.id === idOf(n))) n += 1;
    onCreate({
      id: idOf(n), d, t, doctor: f.doctor, refDept: f.ref, reqBy: f.by, type: f.type, mod: f.mod, part: f.part, view: f.view, proc: f.test.trim(), pri: f.pri,
      status: "Pending", pay: "Unpaid", sd: "", st: "", assigned: "", prefDate: f.sd, prefTime: f.st, ind: f.ind.trim(), ins: f.prep.trim(),
      contrast: f.contrast, preg: f.preg, allergy: f.allergy, transport: f.transport, remarks: f.remarks.trim(), attach: f.file, waiting: false, createdBy: NURSE.name,
      events: [
        { label: "Request Created", by: NURSE.name, on: `${d} ${t}` },
        { label: "Request Received in Radiology", by: "Radiology", on: rdStamp() },
      ],
    });
  };

  const bad = (k) => (errors[k] ? true : undefined);
  const parts = RD_PARTS[f.mod] || [];
  const views = RD_VIEWS[f.mod] || [];
  const recent = [...list].sort(rdCmp).slice(0, 3);
  const yn = (k, opts, disabled) => (
    <div className="pa-radios rd-radios">
      {opts.map((o) => <label key={o}><input type="radio" name={`rd-${k}`} checked={f[k] === o} disabled={disabled && o !== "NA"} onChange={() => radio(k, o)} />{o}</label>)}
    </div>
  );

  return (
    <div className="rd rd-form">
      <div className="rd-fgrid">
        <section className="fx-card rd-fcard" aria-label="Create radiology booking request">
          <h2 className="rd-ftitle">Create Radiology Booking Request</h2>

          <div className="rd-g4">
            <Fld id="rd-dt" label="Request Date & Time" req err={errors.dt}><input id="rd-dt" type="datetime-local" className="inv-f" value={f.dt} onChange={set("dt")} aria-invalid={bad("dt")} /></Fld>
            <Fld id="rd-pri" label="Priority" req err={errors.pri}><Sel id="rd-pri" value={f.pri} onChange={set("pri")} options={RD_PRIORITIES} ph="Select priority" invalid={bad("pri")} /></Fld>
            <Fld id="rd-type" label="Request Type" req err={errors.type}><Sel id="rd-type" value={f.type} onChange={set("type")} options={RD_REQ_TYPES} ph="Select request type" invalid={bad("type")} /></Fld>
            <Fld id="rd-by" label="Requested By" req err={errors.by}><Sel id="rd-by" value={f.by} onChange={set("by")} options={[`Nursing Staff (${NURSE.name})`, ...doctors]} ph="Select" invalid={bad("by")} /></Fld>
            <Fld id="rd-doc" label="Ordering Doctor" req err={errors.doctor}><Sel id="rd-doc" value={f.doctor} onChange={set("doctor")} options={doctors} ph="Select doctor" invalid={bad("doctor")} /></Fld>
            <Fld id="rd-dept" label="Department" req err={errors.dept}><Sel id="rd-dept" value={f.dept} onChange={set("dept")} options={["Radiology"]} ph="Select department" invalid={bad("dept")} /></Fld>
            <Fld id="rd-pt" label="Patient Type"><div className="rd-ptype"><i className="rd-ip">IP</i><span>In Patient</span></div></Fld>
            <Fld id="rd-ref" label="Referring Department"><Sel id="rd-ref" value={f.ref} onChange={set("ref")} options={RD_REF_DEPTS} ph="Select department" /></Fld>
          </div>

          <h3 className="rd-sec-t">Examination / Test Details</h3>
          <div className="rd-g4 rd-exam">
            <Fld id="rd-mod" label="Imaging Modality" req err={errors.mod}><Sel id="rd-mod" value={f.mod} onChange={setMod} options={RD_MODALITIES} ph="Select modality" invalid={bad("mod")} /></Fld>
            <Fld id="rd-part" label="Body Part / Region" req err={errors.part}><Sel id="rd-part" value={f.part} onChange={setPart} options={parts} ph={f.mod ? "Select body part" : "Select modality first"} invalid={bad("part")} /></Fld>
            <Fld id="rd-view" label="View / Projection" req err={errors.view}><Sel id="rd-view" value={f.view} onChange={setView} options={views} ph={f.mod ? "Select view" : "Select modality first"} invalid={bad("view")} /></Fld>
            <Fld id="rd-ind" label="Clinical History / Indication" req err={errors.ind} className="rd-ind">
              <textarea id="rd-ind" className="ncp-textarea" rows={3} maxLength={RD_MAX.ind} placeholder="Enter clinical history / indication" value={f.ind} onChange={set("ind")} aria-invalid={bad("ind")} />
              <span className="rd-count">{f.ind.length} / {RD_MAX.ind}</span>
            </Fld>
            <Fld id="rd-test" label="Test / Examination" req err={errors.test}><input id="rd-test" className="inv-f" placeholder="Test / examination name" value={f.test} onChange={setTest} aria-invalid={bad("test")} /></Fld>
            <Fld id="rd-contrast" label="Contrast Required">{yn("contrast", ["Yes", "No"])}</Fld>
            <div className="rd-pair">
              <Fld id="rd-preg" label="Pregnancy">{yn("preg", ["Yes", "No", "NA"], patient.gender !== "F")}</Fld>
              <Fld id="rd-allergy" label="Allergy to Contrast">{yn("allergy", ["Yes", "No"])}</Fld>
            </div>
          </div>

          <h3 className="rd-sec-t">Schedule Details</h3>
          <div className="rd-gs">
            <Fld id="rd-sd" label="Schedule Date" req err={errors.sd}><input id="rd-sd" type="date" className="inv-f" min={todayISO()} value={f.sd} onChange={set("sd")} aria-invalid={bad("sd")} /></Fld>
            <Fld id="rd-st" label="Schedule Time" req err={errors.st}><input id="rd-st" type="time" className="inv-f" value={f.st} onChange={set("st")} aria-invalid={bad("st")} /></Fld>
            <Fld id="rd-prep" label="Preparation / Instructions">
              <textarea id="rd-prep" className="ncp-textarea rd-ta2" rows={2} maxLength={RD_MAX.prep} placeholder="Enter preparation / instructions" value={f.prep} onChange={set("prep")} />
              <span className="rd-count">{f.prep.length} / {RD_MAX.prep}</span>
            </Fld>
            <Fld id="rd-transport" label="Transport Required">{yn("transport", ["Yes", "No"])}</Fld>
          </div>

          <section className="rd-add" aria-label="Additional information">
            <h3 className="rd-sec-t first">Additional Information</h3>
            <div className="rd-g4 rd-addg">
              <Fld id="rd-consent" label="Patient Consent" req err={errors.consent}>
                <label className="rd-chk"><input id="rd-consent" type="checkbox" checked={f.consent} onChange={(e) => { setF((x) => ({ ...x, consent: e.target.checked })); clear("consent"); }} />Patient / Attendant consent obtained for radiology procedure.</label>
              </Fld>
              <Fld id="rd-ack" label="Acknowledgement" req err={errors.ack}>
                <label className="rd-chk"><input id="rd-ack" type="checkbox" checked={f.ack} onChange={(e) => { setF((x) => ({ ...x, ack: e.target.checked })); clear("ack"); }} />I acknowledge and confirm the above details are correct.</label>
              </Fld>
              <Fld id="rd-remarks" label="Remarks (Optional)">
                <textarea id="rd-remarks" className="ncp-textarea rd-ta2" rows={3} maxLength={RD_MAX.remarks} placeholder="Enter remarks if any..." value={f.remarks} onChange={set("remarks")} />
                <span className="rd-count">{f.remarks.length} / {RD_MAX.remarks}</span>
              </Fld>
              <Fld id="rd-file" label="Attachments (Optional)" err={errors.file}>
                <div className="rd-upload">
                  <input ref={fileRef} id="rd-file" type="file" accept=".pdf,.jpg,.jpeg,.png" hidden onChange={pickFile} />
                  <button type="button" className="rd-btn ghost" onClick={() => fileRef.current?.click()}><Upload size={13} /> Upload Document</button>
                  <span className="rd-fname">{f.file ? <>{f.file.name} <small>({rdBytes(f.file.size)})</small> <button type="button" className="rd-rm" aria-label="Remove file" onClick={() => setF((x) => ({ ...x, file: null }))}><X size={12} /></button></> : "No file chosen"}</span>
                </div>
                <small className="rd-allowed">Allowed: PDF, JPG, PNG (Max 5MB)</small>
              </Fld>
            </div>
            <div className="rd-foot">
              <button type="button" className="rd-btn ghost rd-cancel" onClick={onCancel}>Cancel</button>
              <button type="button" className="rd-btn primary rd-create" onClick={submit}>Create Radiology Request</button>
            </div>
          </section>
        </section>

        <aside className="fx-card rd-recent" aria-label="Recent radiology requests">
          <h3>Recent Radiology Requests</h3>
          {recent.map((r) => (
            <div className="rd-rc" key={r.id}>
              <div className="rd-rc-top"><b>{r.id}</b><span className={`inv-pill ${RD_STATUS_CLASS[r.status]}`}>{r.status}</span></div>
              <p><span>Test :</span>{r.proc}</p>
              <p><span>Date :</span>{dmy(r.d)} {t12(r.t)}</p>
              <p><span>Status :</span>{r.status}</p>
            </div>
          ))}
          {!recent.length && <p className="rd-none">No radiology requests yet.</p>}
          <button type="button" className="rd-btn ghost rd-viewall" onClick={onCancel}>View All Radiology Requests</button>
        </aside>
      </div>
    </div>
  );
}

export default function PatientAssessment() {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { patients, toast } = useNurse();
  const patient = patients.find((p) => p.id === patientId);
  const storeKey = `bl-assessment-${patientId}`;

  const [data, setData] = useState(DEFAULTS);
  const [activeTile, setActiveTile] = useState("General Assessment");

  /* links such as the MRD case file open the assessment straight on the module they name */
  useEffect(() => {
    const t = location.state?.tile;
    if (t && TILES.some((x) => x[0] === t)) setActiveTile(t);
  }, [location.key]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storeKey) || "null");
      setData(saved ? { ...DEFAULTS, ...saved } : DEFAULTS);
    } catch { setData(DEFAULTS); }
  }, [storeKey]);

  const set = (k) => (e) => setData((d) => ({ ...d, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
  const activeTileData = TILES.find((t) => t[0] === activeTile) || TILES[0];
  const fallTotal = useMemo(() => [0, 1, 2, 3, 4].reduce((n, i) => n + (data[`fall${i}`] === "Yes" ? 1 : 0), 0), [data]);

  const save = () => {
    try { localStorage.setItem(storeKey, JSON.stringify(data)); } catch { /* storage unavailable */ }
    toast(`Assessment saved for ${patient.name}`);
  };

  if (!patient) {
    return (
      <div className="pa-page">
        <section className="nd-card pa-missing">
          <p>Patient not found.</p>
          <button type="button" className="nd-btn primary" onClick={() => navigate("/ip-patient-list")}><ArrowLeft size={14} /> Back to IP Patient List</button>
        </section>
      </div>
    );
  }

  const title = `${patient.gender === "F" ? "Mrs." : "Mr."} ${patient.name} / ${patient.age} Y / ${patient.gender}`;
  const uhid = `1234-${Number(patient.bed) - 100}`;
  const select = (k, opts, ph = "Select...") => (
    <select className="pa-select" value={data[k]} onChange={set(k)} aria-label={ph}>
      <option value="">{ph}</option>{opts.map((o) => <option key={o}>{o}</option>)}
    </select>
  );

  return (
    <div className="pa-page">
      {/* patient banner */}
      <div className="pa-topbar">
        <button type="button" className="pa-back" onClick={() => navigate("/ip-patient-list")}><ArrowLeft size={15} /> Back to IP Patient List</button>
      </div>

      <section className="pa-banner" aria-label="Patient details">
        <div className="pa-col">
          <div className="pa-name"><UserRound size={22} strokeWidth={1.8} /><h1>{title}</h1></div>
          <InfoRow icon={UserRound} label="Consultant">{patient.doctor}</InfoRow>
          <InfoRow icon={ClipboardList} label="Diagnosis">{patient.condition || "-"}</InfoRow>
          <InfoRow icon={TriangleAlert} label="Allergies"><b className="pa-nil">NIL</b></InfoRow>
          <InfoRow icon={ShieldCheck} label="Referral Type">Not Disclosed / Self</InfoRow>
        </div>
        <div className="pa-col pa-col-mid">
          <InfoRow icon={IdCard} label="UHID / Encounter No.">{uhid} / 9026073{String(patient.bed).padStart(5, "0")}</InfoRow>
          <InfoRow icon={BedDouble} label="Ward Details">{fullWard(patient.ward)} / {patient.room || "-"} / {patient.bed}</InfoRow>
          <InfoRow icon={CreditCard} label="Billing Type">Self Pay</InfoRow>
          <InfoRow icon={UserRound} label="Referred By">Self</InfoRow>
        </div>
        <div className="pa-col pa-col-end">
          <InfoRow icon={CalendarDays} label="DOA">{patient.admitted || "-"}</InfoRow>
          <InfoRow icon={BedDouble} label="Day Of Stay">{daysBetween(patient.admitted, NURSE.date)} Days</InfoRow>
          <InfoRow icon={Pencil} label="Date Of Surgery">-</InfoRow>
          <InfoRow icon={Clock} label="Prev. OP Day">-</InfoRow>
          <InfoRow icon={HeartPulse} label="Vitals" wide>
            <span className="pa-vitals">BP 100 / 70 <i /> PR: 84 <i /> TEMP: 97.8 <i /> RR: 20 <i /> SpO2: 98 <i /> MEWS: 7</span>
          </InfoRow>
        </div>
      </section>

      {/* module tiles */}
      <nav className="pa-tiles" aria-label="Assessment modules">
        {TILES.map(([label, img, tint]) => (
          <button key={label} type="button" className={activeTile === label ? "pa-tile on" : "pa-tile"} aria-pressed={activeTile === label} onClick={() => setActiveTile(label)}>
            <span className="pa-tile-ic" style={{ background: tint }}><img src={img} alt="" /></span>
            <span className="pa-tile-label">{label}</span>
          </button>
        ))}
      </nav>

      {activeTile === "Vitals" && <PatientVitalChart patient={patient} />}

      {activeTile === "Nursing Care Plan" && <NursingCarePlan patient={patient} />}

      {activeTile === "Care Chart" && <CareChart patient={patient} />}

      {activeTile === "Investigation" && <Investigation patient={patient} />}

      {activeTile === "Service Rendered" && <ServiceRendered patient={patient} />}

      {activeTile === "Drug Chart" && <DrugChart patient={patient} />}

      {activeTile === "GRBS Chart" && <GrbsChart patient={patient} />}

      {activeTile === "Intravenous Fluid" && <IntravenousFluid patient={patient} onExit={() => setActiveTile("General Assessment")} />}

      {activeTile === "Blood Transfusion" && <BloodTransfusion patient={patient} />}

      {activeTile === "Intake / Output Chart" && <IntakeOutput patient={patient} />}

      {activeTile === "ISBAR" && <Isbar patient={patient} />}

      {activeTile === "Diet" && <DietChart patient={patient} onExit={() => setActiveTile("General Assessment")} />}

      {activeTile === "Equipments" && <Equipments patient={patient} />}

      {activeTile === "Multidisciplinary Care Plan" && <MultidisciplinaryCarePlan />}

      {activeTile === "Problem List" && <ProblemList patient={patient} />}

      {activeTile === "Doctor Assessment" && <DoctorAssessment patient={patient} onExit={() => setActiveTile("General Assessment")} />}

      {activeTile === "Prescription" && <Prescription patient={patient} />}

      {activeTile === "Result" && <ResultScreen patient={patient} />}

      {activeTile === "Diagnosis" && <Diagnosis patient={patient} />}

      {activeTile === "Progress Counselling" && <ProgressCounselling patient={patient} />}

      {activeTile === "OT Document" && <OtDocument patient={patient} />}

      {activeTile === "OT Booking Request" && <OtBookingRequest patient={patient} />}

      {activeTile === "ABC" && <AbgFormula />}

      {activeTile === "MData Form" && <MDataForm patient={patient} />}

      {activeTile === "Discharge Plan" && <DischargePlan patient={patient} />}

      {activeTile === "Radiology" && <Radiology patient={patient} />}

      {!["General Assessment", "Vitals", "Nursing Care Plan", "Care Chart", "Investigation", "Service Rendered", "Drug Chart", "GRBS Chart", "Intravenous Fluid", "Blood Transfusion", "Intake / Output Chart", "ISBAR", "Diet", "Equipments", "Multidisciplinary Care Plan", "Problem List", "Doctor Assessment", "Prescription", "Result", "Diagnosis", "Progress Counselling", "OT Document", "OT Booking Request", "ABC", "MData Form", "Discharge Plan", "Radiology"].includes(activeTile) && (
        <section className="pa-card pa-soon" aria-live="polite">
          <div className="pa-soon-ic" style={{ background: activeTileData[2] }}><img src={activeTileData[1]} alt="" /></div>
          <h2>{activeTile}</h2>
          <p>This screen will be added next.</p>
        </section>
      )}

      {activeTile === "General Assessment" && (
        <>
      {/* chief complaints / general examination / high risk */}
      <div className="pa-row3">
        <Card icon={MessageSquareText} title="Chief Complaints">
          <textarea className="pa-textarea big" rows={4} placeholder="Enter chief complaints..." value={data.complaints} onChange={set("complaints")} aria-label="Chief complaints" />
          <Accordion title="Systemic Enquiry" value={data.systemic} onChange={set("systemic")} />
          <Accordion title="Past History" value={data.pastHistory} onChange={set("pastHistory")} />
          <Accordion title="Allergies" value={data.allergies} onChange={set("allergies")} />
          <Accordion title="Social History" value={data.social} onChange={set("social")} />
        </Card>

        <Card icon={Stethoscope} title="General Examination">
          <div className="pa-two">
            <div>
              <Pair label="Temperature">{select("temp", ["°F", "°C"], "°F")}</Pair>
              <Pair label="Respiratory Rate/min">{select("resp", ["12", "16", "18", "20", "24"])}</Pair>
              <Pair label="Systolic blood pressure (mmHg)"><input className="pa-input" inputMode="numeric" value={data.sbp} onChange={set("sbp")} /></Pair>
              <Pair label="Height">{select("height", ["kg/m²", "cm"], "kg/m²")}</Pair>
              <Pair label="ABW">{select("abw", ["kg/m²", "kg"], "kg/m²")}</Pair>
              <Pair label="LMP">{select("lmp", ["Regular", "Irregular", "N/A"])}</Pair>
              <Pair label="Symptoms: communicable disease">{select("symptoms", ["None", "Cough", "Fever"])}</Pair>
            </div>
            <div>
              <Pair label="Pulse"><input className="pa-input" inputMode="numeric" value={data.pulse} onChange={set("pulse")} /></Pair>
              <Pair label="SpO₂">{select("spo2", ["90", "92", "94", "96", "98", "100"])}</Pair>
              <Pair label="Diastolic blood pressure (mmHg)"><input className="pa-input" inputMode="numeric" value={data.dbp} onChange={set("dbp")} /></Pair>
              <Pair label="Weight">{select("weight", ["kg", "lb"], "kg")}</Pair>
              <Pair label="BSA">{select("bsa", ["m²"], "m²")}</Pair>
              <Pair label="MEWS"><input className="pa-input" inputMode="numeric" value={data.mews} onChange={set("mews")} /></Pair>
              <Pair label="RBS">
                <span className="pa-date"><input className="pa-input" value={data.rbs} onChange={set("rbs")} aria-label="RBS" /><Calendar size={13} /></span>
              </Pair>
            </div>
          </div>
          <div className="pa-yn-grid">
            <YesNo label="Height" name="heightYn" value={data.heightYn} onChange={set("heightYn")} />
            <YesNo label="Rush" name="rush" value={data.rush} onChange={set("rush")} />
            <YesNo label="Bleeding" name="bleeding" value={data.bleeding} onChange={set("bleeding")} />
            <YesNo label="Purging reflex" name="purging" value={data.purging} onChange={set("purging")} />
            <YesNo label="Calm" name="calm" value={data.calm} onChange={set("calm")} />
            <YesNo label="Diarrhoea" name="diarrhoea" value={data.diarrhoea} onChange={set("diarrhoea")} />
            <div className="pa-yn pa-chest">
              <span>Chest</span>
              <div>
                <label><input type="checkbox" checked={data.chest} onChange={set("chest")} />Yes</label>
                <input className="pa-input" placeholder="Specify others..." value={data.chestOther} onChange={set("chestOther")} aria-label="Chest, specify others" />
              </div>
            </div>
          </div>
          <label className="pa-lbl" htmlFor="pa-att">Patient and attendants are</label>
          <input id="pa-att" className="pa-input full" placeholder="Enter details about patient and attendants..." value={data.attendants} onChange={set("attendants")} />
        </Card>

        <Card icon={ShieldCheck} title="Patient belong to high-risk category">
          <select className="pa-select full" value={data.riskCategory} onChange={set("riskCategory")} aria-label="High-risk category">
            <option value="">Select</option><option>Low risk</option><option>Moderate risk</option><option>High risk</option>
          </select>
          <h3 className="pa-sub">Vulnerable</h3>
          <div className="pa-checks">
            {[["vCommunicable", "Communication disease"], ["vCovid", "COVID"], ["vPsych", "Psychiatric"], ["vImmuno", "Immunosuppressed/poor example"], ["vDiabetic", "Diabetic"], ["vPostSurgery", "Post-surgery"]].map(([k, l]) => (
              <label key={k}><input type="checkbox" checked={data[k]} onChange={set(k)} />{l}</label>
            ))}
            <label className="pa-others"><input type="checkbox" checked={data.vOthers} onChange={set("vOthers")} />Others</label>
            <input className="pa-input pa-others-in" placeholder="Specify others..." value={data.vOthersText} onChange={set("vOthersText")} aria-label="Specify others" />
          </div>
          <label className="pa-lbl" htmlFor="pa-risk">Patient and attendants are</label>
          <textarea id="pa-risk" className="pa-textarea big" rows={3} placeholder="Enter details about nurses, recoverers and attendants..." value={data.riskDetails} onChange={set("riskDetails")} />
          <Accordion title="Local examination" value={data.localExam} onChange={set("localExam")} />
          <Accordion title="Systemic examination" value={data.systemicExam} onChange={set("systemicExam")} />
        </Card>
      </div>

      {/* pain / fall risk */}
      <div className="pa-row2">
        <Card icon={Zap} title="Pain">
          <div className="pa-pain-top">
            <span className="pa-lbl-inline">Pain</span>
            <div className="pa-radios">
              {["yes", "no"].map((o) => (
                <label key={o}><input type="radio" name="pain" value={o} checked={data.pain === o} onChange={set("pain")} />{o === "yes" ? "Yes" : "No"}</label>
              ))}
            </div>
            <select className="pa-select grow" value={data.painType} onChange={set("painType")} aria-label="Pain type">
              <option value="">Select pain type</option><option>Acute</option><option>Chronic</option><option>Neuropathic</option>
            </select>
          </div>
          <div className="pa-wong">
            <span className="pa-lbl-inline">Wong Baker scale</span>
            <div className="pa-faces">
              {WONG_BAKER.map((f, i) => (
                <button key={f.score} type="button" className={String(f.score) === data.painScore ? "on" : ""} aria-pressed={String(f.score) === data.painScore}
                  onClick={() => setData((d) => ({ ...d, painScore: String(f.score) }))}>
                  <Face i={i} color={f.color} on={String(f.score) === data.painScore} />
                  <b>{f.score}</b><small>{f.label}</small>
                </button>
              ))}
            </div>
          </div>
          <div className="pa-line"><label htmlFor="pa-ps">Pain score</label>
            <select id="pa-ps" className="pa-select grow" value={data.painScore} onChange={set("painScore")}>
              <option value="">Select...</option>{WONG_BAKER.map((f) => <option key={f.score} value={f.score}>{f.score}</option>)}
            </select>
          </div>
          <div className="pa-line"><label htmlFor="pa-loc">Location</label>
            <input id="pa-loc" className="pa-input grow" placeholder="Enter location of pain..." value={data.painLocation} onChange={set("painLocation")} />
          </div>
        </Card>

        <Card icon={PersonStanding} title="Fall Risk Assessment">
          <div className="pa-fall">
            {FALL_ITEMS.map((t, i) => (
              <div className="pa-fall-row" key={t}>
                <span>{t}</span>
                <select className="pa-select" value={data[`fall${i}`]} onChange={set(`fall${i}`)} aria-label={t}>
                  <option value="">Select</option><option>Yes</option><option>No</option>
                </select>
              </div>
            ))}
            <div className="pa-total"><span>Total score</span><b>{fallTotal}</b></div>
          </div>
        </Card>
      </div>

      <div className="pa-actions">
        <button type="button" className="nd-btn outline pa-btn" onClick={() => navigate("/ip-patient-list")}><Eye size={16} /> View List</button>
        <button type="button" className="nd-btn primary pa-btn" onClick={save}><Save size={16} /> Save</button>
      </div>
        </>
      )}
    </div>
  );
}
