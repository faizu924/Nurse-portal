import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { UserRound, LayoutGrid, ChartLine, Plus, Maximize2, Minimize2, ArrowLeft, Activity } from "lucide-react";
import { useNurse } from "../context/NurseContext";
import { NURSE } from "../data/seed";
import "./PatientVitalChart.css";

/* demo readings (time is 24h "HH:MM"); any field may be missing on a reading */
const SEED = [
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

export default function PatientVitalChart({ patient }) {
  const { toast } = useNurse();
  const storeKey = `bl-vitals-${patient.id}`;
  const [readings, setReadings] = useState(SEED);
  const [view, setView] = useState("chart");
  const [adding, setAdding] = useState(false);
  const [full, setFull] = useState(false);
  const [navH, setNavH] = useState(0);
  const [form, setForm] = useState(blankForm);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storeKey) || "null");
      setReadings(Array.isArray(saved) && saved.length ? saved : SEED);
    } catch { setReadings(SEED); }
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

/* ==========================================
   Vitals Trend card (used by the Multidisciplinary Care Plan screen)
========================================== */
const TREND_SEED = [
  { id: "v1", at: "25/07/2026 08:00", temp: 102.4, pulse: 102, resp: 22, bp: "128/84", spo2: 92, remarks: "Fever", by: "Anitha M" },
  { id: "v2", at: "25/07/2026 14:00", temp: 99.2, pulse: 98, resp: 20, bp: "124/80", spo2: 95, remarks: "Improving", by: "Anitha M" },
  { id: "v3", at: "25/07/2026 20:00", temp: 98.8, pulse: 92, resp: 18, bp: "122/78", spo2: 96, remarks: "Stable", by: "Parameswari" },
  { id: "v4", at: "26/07/2026 08:00", temp: 98.4, pulse: 88, resp: 18, bp: "120/76", spo2: 97, remarks: "Stable", by: "Anitha M" },
];

export function VitalsTrend({ rows = TREND_SEED }) {
  return (
    <section className="vt-card" aria-label="Vitals trend">
      <header className="vt-head"><Activity size={18} strokeWidth={1.7} /><h2>Vitals Trend</h2></header>
      <div className="vt-scroll">
        <table className="vt-table">
          <thead>
            <tr>
              <th>Date / Time</th><th>Temp (°F)</th><th>Pulse (bpm)</th><th>Resp (br/min)</th><th>BP (mmHg)</th><th>SPO2 (%)</th><th>Remarks</th><th>Recorded By</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{r.at}</td>
                <td className={r.temp > 100.4 ? "vt-hot" : ""}>{r.temp.toFixed(1)}</td>
                <td>{r.pulse}</td><td>{r.resp}</td><td>{r.bp}</td><td>{r.spo2}</td>
                <td>{r.remarks}</td><td>{r.by}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
