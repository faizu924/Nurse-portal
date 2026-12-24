import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search, ChevronDown, ChevronLeft, ChevronRight, Eye, MoreHorizontal, Plus, BellRing, Target, Clock,
  CheckCircle2, Download, FilterX, Check, Trash2, Play, RotateCcw, CalendarDays,
} from "lucide-react";

import { useNurse } from "../context/NurseContext";
import { avatarFor } from "../data/avatars";
import { NURSE } from "../data/seed";
import { ALERT_TYPES, defaultDetail, alertId, seedEmergencyAlerts, TODAY_ISO } from "../data/emergencyAlerts";
import Modal, { ConfirmDialog } from "../components/Modal";
import "./PageTable.css";
import "./EmergencyAlertsPage.css";

const STORAGE_KEY = "bloomlife-emergency-alerts-v1";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fmtDate = (iso) => { const [y, m, d] = iso.slice(0, 10).split("-").map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };
const fmtTime = (iso) => { const [h, m] = iso.slice(11, 16).split(":").map(Number); return `${String(h % 12 || 12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`; };
const slug = (s) => s.toLowerCase().replace(/\s+/g, "-");
const prioTone = { High: "high", Medium: "medium", Low: "low" };

const loadAlerts = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) { const parsed = JSON.parse(raw); if (Array.isArray(parsed)) return parsed; }
  } catch { /* fall through to seed */ }
  return seedEmergencyAlerts;
};

const Pill = ({ children, kind }) => <span className={`ea-pill ea-${kind}`}>{children}</span>;

function Select({ value, onChange, options, label }) {
  return (
    <label className="pt-select ea-select">
      <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={label}>
        {options.map((o) => (typeof o === "string" ? <option key={o} value={o}>{o}</option> : <option key={o.value} value={o.value}>{o.label}</option>))}
      </select>
      <ChevronDown size={14} />
    </label>
  );
}

export default function EmergencyAlertsPage() {
  const { patients, toast } = useNurse();
  const [alerts, setAlerts] = useState(loadAlerts);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("All Status");
  const [type, setType] = useState("All Types");
  const [priority, setPriority] = useState("All Priority");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [perPage, setPerPage] = useState(5);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState([]);
  const [rowMenu, setRowMenu] = useState(null);
  const [headMenu, setHeadMenu] = useState(false);
  const [viewId, setViewId] = useState(null);
  const [raiseOpen, setRaiseOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const tableRef = useRef(null);

  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(alerts)); } catch { /* storage unavailable */ } }, [alerts]);

  const byId = useMemo(() => Object.fromEntries(patients.map((p) => [p.id, p])), [patients]);
  const sorted = useMemo(() => [...alerts].sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : b.n - a.n)), [alerts]);

  const counts = useMemo(() => ({
    total: alerts.length,
    active: alerts.filter((a) => a.status === "Active").length,
    progress: alerts.filter((a) => a.status === "In Progress").length,
    resolvedToday: alerts.filter((a) => a.status === "Resolved" && a.resolvedOn === TODAY_ISO).length,
  }), [alerts]);

  const rows = useMemo(() => sorted.filter((a) => {
    const p = byId[a.patientId];
    const hay = `${a.id} ${p?.name} ${p?.bed} ${p?.mrn} ${p?.ward} ${a.type} ${a.detail} ${a.raisedBy}`.toLowerCase();
    const d = a.at.slice(0, 10);
    return (
      (!q.trim() || hay.includes(q.trim().toLowerCase())) &&
      (status === "All Status" || (status === "Open Alerts" ? a.status !== "Resolved" : a.status === status)) &&
      (type === "All Types" || a.type === type) &&
      (priority === "All Priority" || a.priority === priority) &&
      (!from || d >= from) && (!to || d <= to)
    );
  }), [sorted, byId, q, status, type, priority, from, to]);

  useEffect(() => { setPage(1); setSelected([]); }, [q, status, type, priority, from, to, perPage]);

  const pages = Math.max(1, Math.ceil(rows.length / perPage));
  const cur = Math.min(page, pages);
  const start = (cur - 1) * perPage;
  const pageRows = rows.slice(start, start + perPage);
  const filtersOn = q || status !== "All Status" || type !== "All Types" || priority !== "All Priority" || from || to;

  /* close floating menus on outside click / scroll / resize */
  useEffect(() => {
    if (!rowMenu && !headMenu) return undefined;
    const close = () => { setRowMenu(null); setHeadMenu(false); };
    const onDown = (e) => { if (!e.target.closest(".ea-menu, .ea-more")) close(); };
    document.addEventListener("mousedown", onDown);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    return () => { document.removeEventListener("mousedown", onDown); window.removeEventListener("resize", close); window.removeEventListener("scroll", close, true); };
  }, [rowMenu, headMenu]);

  const resetFilters = () => { setQ(""); setStatus("All Status"); setType("All Types"); setPriority("All Priority"); setFrom(""); setTo(""); };
  const filterBy = (s) => { setStatus(s); setQ(""); setType("All Types"); setPriority("All Priority"); setFrom(""); setTo(""); tableRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }); };

  const setAlertStatus = (ids, next) => {
    setAlerts((list) => list.map((a) => (ids.includes(a.id)
      ? { ...a, status: next, resolvedOn: next === "Resolved" ? TODAY_ISO : null }
      : a)));
    toast(next === "Resolved" ? (ids.length > 1 ? `${ids.length} alerts resolved` : "Alert resolved") : next === "In Progress" ? "Alert acknowledged" : "Alert reopened");
  };

  const removeAlert = (id) => { setAlerts((list) => list.filter((a) => a.id !== id)); setSelected((s) => s.filter((x) => x !== id)); toast("Alert deleted"); };

  const exportCsv = () => {
    const head = ["Alert ID", "Patient", "MRN", "Bed", "Ward", "Alert Type", "Reading", "Priority", "Date", "Time", "Status", "Raised By"];
    const lines = rows.map((a) => { const p = byId[a.patientId] || {}; return [a.id, p.name, p.mrn, p.bed, p.ward, a.type, a.detail, a.priority, fmtDate(a.at), fmtTime(a.at), a.status, a.raisedBy]; });
    const csv = [head, ...lines].map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a"); a.href = url; a.download = "emergency-alerts.csv"; a.click(); URL.revokeObjectURL(url);
    toast(`Exported ${rows.length} alerts`);
  };

  const openRowMenu = (e, id) => {
    const r = e.currentTarget.getBoundingClientRect();
    setRowMenu((m) => (m?.id === id ? null : { id, top: r.bottom + 4, left: Math.max(8, r.right - 176) }));
  };

  const allOnPage = pageRows.length > 0 && pageRows.every((a) => selected.includes(a.id));
  const toggleAll = () => setSelected(allOnPage ? selected.filter((id) => !pageRows.some((a) => a.id === id)) : [...new Set([...selected, ...pageRows.map((a) => a.id)])]);
  const toggleOne = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const recent = sorted.filter((a) => a.status !== "Resolved").slice(0, 3);
  const viewAlert = alerts.find((a) => a.id === viewId);
  const menuAlert = rowMenu && alerts.find((a) => a.id === rowMenu.id);

  const pageNumbers = (() => {
    if (pages <= 5) return Array.from({ length: pages }, (_, i) => i + 1);
    const s = Math.min(Math.max(cur - 2, 1), pages - 4);
    return Array.from({ length: 5 }, (_, i) => s + i);
  })();

  const PatientCell = ({ p }) => (p ? (
    <div className="pt-patient">
      <img src={avatarFor(p.gender, p.avatar)} alt="" />
      <div><strong>{p.name}</strong><small>{p.mrn} | {p.age} Y/{p.gender}</small></div>
    </div>
  ) : <span>—</span>);

  const summary = [
    { key: "total", label: "Total Alerts", value: counts.total, sub: "All Time", Icon: BellRing, tone: "blue", onClick: () => filterBy("All Status"), on: status === "All Status" },
    { key: "active", label: "Active Alerts", value: counts.active, sub: "Require Immediate Action", Icon: Target, tone: "red", onClick: () => filterBy("Active"), on: status === "Active" },
    { key: "progress", label: "In Progress", value: counts.progress, sub: "Under Management", Icon: Clock, tone: "amber", onClick: () => filterBy("In Progress"), on: status === "In Progress" },
    { key: "resolved", label: "Resolved Today", value: counts.resolvedToday, sub: "Alerts Resolved", Icon: CheckCircle2, tone: "green", onClick: () => filterBy("Resolved"), on: status === "Resolved" },
  ];

  return (
    <div className="pt-page ea-page">
      <nav className="ea-crumbs" aria-label="Breadcrumb"><Link to="/dashboard">Dashboard</Link><span>/</span><b>Emergency Alerts</b></nav>
      <div className="nd-page-head">
        <div>
          <h1>Emergency Alerts</h1>
          <p>Track and manage critical alerts and emergencies in real-time</p>
        </div>
        <div className="ea-head-actions">
          <button type="button" className="nd-btn danger" onClick={() => setRaiseOpen(true)}><Plus size={15} /> Raise New Alert</button>
          <div className="ea-head-menu">
            <button type="button" className="nd-btn ghost ea-more" aria-label="More options" aria-expanded={headMenu} onClick={() => setHeadMenu((v) => !v)}><MoreHorizontal size={16} /></button>
            {headMenu && (
              <div className="ea-menu ea-menu-abs" role="menu">
                <button type="button" role="menuitem" onClick={() => { setHeadMenu(false); exportCsv(); }}><Download size={14} /> Export as CSV</button>
                <button type="button" role="menuitem" onClick={() => { setHeadMenu(false); resetFilters(); }}><FilterX size={14} /> Reset filters</button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="ea-summary">
        {summary.map(({ key, label, value, sub, Icon, tone, onClick, on }) => (
          <button key={key} type="button" className={`ea-sum tone-${tone} ${on ? "on" : ""}`} onClick={onClick} aria-pressed={on}>
            <span className="ea-sum-icon"><Icon size={24} strokeWidth={1.8} /></span>
            <span className="ea-sum-text"><small>{label}</small><strong>{value}</strong><em>{sub}</em></span>
          </button>
        ))}
      </div>

      <section className="nd-card ea-table-card" ref={tableRef}>
        <div className="pt-toolbar ea-toolbar">
          <label className="pt-search">
            <input placeholder="Search patient / bed no. / alert type" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search alerts" />
            <Search size={16} />
          </label>
          <Select label="Filter by status" value={status} onChange={setStatus} options={["All Status", "Open Alerts", "Active", "In Progress", "Resolved"]} />
          <Select label="Filter by alert type" value={type} onChange={setType} options={["All Types", ...ALERT_TYPES.map((t) => t.type)]} />
          <Select label="Filter by priority" value={priority} onChange={setPriority} options={["All Priority", "High", "Medium", "Low"]} />
          <div className="ea-range" title="Filter by alert date">
            <CalendarDays size={15} />
            <input type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} aria-label="From date" />
            <span>–</span>
            <input type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} aria-label="To date" />
          </div>
          <button type="button" className="nd-btn ghost ea-clear" onClick={resetFilters} disabled={!filtersOn}><FilterX size={14} /> Clear</button>
        </div>

        {selected.length > 0 && (
          <div className="ea-bulk" role="status">
            <b>{selected.length} selected</b>
            <button type="button" className="nd-btn small primary" onClick={() => { setAlertStatus(selected, "Resolved"); setSelected([]); }}><Check size={13} /> Mark Resolved</button>
            <button type="button" className="nd-btn small ghost" onClick={() => setSelected([])}>Clear selection</button>
          </div>
        )}

        <div className="pt-scroll">
          <table className="pt-table ea-table">
            <thead>
              <tr>
                <th className="ea-chk"><input type="checkbox" checked={allOnPage} onChange={toggleAll} aria-label="Select all alerts on this page" /></th>
                <th>Alert ID</th><th>Patient Details</th><th>Bed No.</th><th>Alert Type</th><th>Priority</th><th>Alert Time</th><th>Status</th><th>Raised By</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.map((a) => {
                const p = byId[a.patientId];
                return (
                  <tr key={a.id} className={selected.includes(a.id) ? "sel" : ""}>
                    <td className="ea-chk"><input type="checkbox" checked={selected.includes(a.id)} onChange={() => toggleOne(a.id)} aria-label={`Select ${a.id}`} /></td>
                    <td><button type="button" className={`ea-id ${prioTone[a.priority]}`} onClick={() => setViewId(a.id)}>{a.id}</button></td>
                    <td><PatientCell p={p} /></td>
                    <td><strong className="ea-bed">{p?.bed ?? "—"}</strong><small className="ea-sub">{p?.ward}</small></td>
                    <td><strong className="ea-type">{a.type}</strong><small className="ea-sub">{a.detail}</small></td>
                    <td><Pill kind={prioTone[a.priority]}>{a.priority}</Pill></td>
                    <td><strong className="ea-type">{fmtTime(a.at)}</strong><small className="ea-sub">{fmtDate(a.at)}</small></td>
                    <td><Pill kind={slug(a.status)}>{a.status}</Pill></td>
                    <td>{a.raisedBy}</td>
                    <td>
                      <div className="ea-actions">
                        <button type="button" className="pt-eye" aria-label={`View ${a.id}`} onClick={() => setViewId(a.id)}><Eye size={15} /></button>
                        <button type="button" className="pt-eye ea-more" aria-label={`More actions for ${a.id}`} aria-expanded={rowMenu?.id === a.id} onClick={(e) => openRowMenu(e, a.id)}><MoreHorizontal size={15} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {pageRows.length === 0 && (<tr><td colSpan={10} className="nd-empty">No alerts match the selected filters.</td></tr>)}
            </tbody>
          </table>
        </div>

        <div className="ea-foot">
          <span className="ea-count">{rows.length === 0 ? "Showing 0 entries" : `Showing ${start + 1} to ${Math.min(start + perPage, rows.length)} of ${rows.length} entries`}</span>
          <div className="ea-pager">
            <label className="ea-rows">Rows per page:
              <select value={perPage} onChange={(e) => setPerPage(Number(e.target.value))} aria-label="Rows per page">{[5, 10, 20].map((n) => <option key={n} value={n}>{n}</option>)}</select>
            </label>
            <button type="button" className="ea-pg" disabled={cur === 1} onClick={() => setPage(cur - 1)} aria-label="Previous page"><ChevronLeft size={15} /></button>
            {pageNumbers.map((n) => <button key={n} type="button" className={`ea-pg ${n === cur ? "on" : ""}`} onClick={() => setPage(n)} aria-current={n === cur ? "page" : undefined}>{n}</button>)}
            <button type="button" className="ea-pg" disabled={cur === pages} onClick={() => setPage(cur + 1)} aria-label="Next page"><ChevronRight size={15} /></button>
          </div>
        </div>
      </section>

      <section className="nd-card ea-recent">
        <header className="ea-recent-head">
          <h3>Recent Active Alerts</h3>
          <button type="button" className="ea-link" onClick={() => filterBy("Open Alerts")}>View All Active Alerts</button>
        </header>
        {recent.length === 0 ? <p className="nd-empty">No active alerts right now.</p> : (
          <ul className="ea-recent-list">
            {recent.map((a) => {
              const p = byId[a.patientId];
              return (
                <li key={a.id}>
                  <span className={`ea-dot ${prioTone[a.priority]}`} aria-hidden="true" />
                  <div className="ea-r-time"><strong>{fmtTime(a.at)}</strong><small>{fmtDate(a.at)}</small></div>
                  <div className="ea-r-patient">{p && <img src={avatarFor(p.gender, p.avatar)} alt="" />}<div><strong>{p?.name}</strong><small>{p?.ward} · Bed {p?.bed}</small></div></div>
                  <div className="ea-r-alert"><strong>{a.type}</strong><small>{a.detail}</small></div>
                  <Pill kind={slug(a.status)}>{a.status}</Pill>
                  <div className="ea-r-by"><small>Raised by</small><strong>{a.raisedBy}</strong></div>
                  <button type="button" className="pt-eye" aria-label={`View ${a.id}`} onClick={() => setViewId(a.id)}><Eye size={15} /></button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {menuAlert && (
        <div className="ea-menu" role="menu" style={{ top: rowMenu.top, left: rowMenu.left }}>
          <button type="button" role="menuitem" onClick={() => { setViewId(menuAlert.id); setRowMenu(null); }}><Eye size={14} /> View details</button>
          {menuAlert.status === "Active" && <button type="button" role="menuitem" onClick={() => { setAlertStatus([menuAlert.id], "In Progress"); setRowMenu(null); }}><Play size={14} /> Acknowledge</button>}
          {menuAlert.status !== "Resolved" && <button type="button" role="menuitem" onClick={() => { setAlertStatus([menuAlert.id], "Resolved"); setRowMenu(null); }}><Check size={14} /> Mark resolved</button>}
          {menuAlert.status === "Resolved" && <button type="button" role="menuitem" onClick={() => { setAlertStatus([menuAlert.id], "Active"); setRowMenu(null); }}><RotateCcw size={14} /> Reopen</button>}
          <button type="button" role="menuitem" className="danger" onClick={() => { setDeleteId(menuAlert.id); setRowMenu(null); }}><Trash2 size={14} /> Delete</button>
        </div>
      )}

      {viewAlert && (
        <Modal
          title={viewAlert.id}
          subtitle={`${viewAlert.type} · ${fmtDate(viewAlert.at)}, ${fmtTime(viewAlert.at)}`}
          onClose={() => setViewId(null)}
          width={540}
          footer={(
            <>
              <button type="button" className="nd-btn ghost" onClick={() => setViewId(null)}>Close</button>
              {viewAlert.status === "Active" && <button type="button" className="nd-btn outline" onClick={() => setAlertStatus([viewAlert.id], "In Progress")}><Play size={14} /> Acknowledge</button>}
              {viewAlert.status !== "Resolved" && <button type="button" className="nd-btn primary" onClick={() => setAlertStatus([viewAlert.id], "Resolved")}><Check size={14} /> Mark Resolved</button>}
              {viewAlert.status === "Resolved" && <button type="button" className="nd-btn outline" onClick={() => setAlertStatus([viewAlert.id], "Active")}><RotateCcw size={14} /> Reopen</button>}
            </>
          )}
        >
          {(() => {
            const p = byId[viewAlert.patientId];
            return (
              <div className="ea-detail">
                <PatientCell p={p} />
                <dl>
                  <div><dt>Ward</dt><dd>{p?.ward}</dd></div>
                  <div><dt>Room / Unit</dt><dd>{p?.room}</dd></div>
                  <div><dt>Bed No.</dt><dd>{p?.bed}</dd></div>
                  <div><dt>Doctor</dt><dd>{p?.doctor}</dd></div>
                  <div><dt>Alert Type</dt><dd>{viewAlert.type}</dd></div>
                  <div><dt>Reading / Trigger</dt><dd>{viewAlert.detail}</dd></div>
                  <div><dt>Priority</dt><dd><Pill kind={prioTone[viewAlert.priority]}>{viewAlert.priority}</Pill></dd></div>
                  <div><dt>Status</dt><dd><Pill kind={slug(viewAlert.status)}>{viewAlert.status}</Pill></dd></div>
                  <div><dt>Raised By</dt><dd>{viewAlert.raisedBy}</dd></div>
                  <div><dt>Resolved On</dt><dd>{viewAlert.resolvedOn ? fmtDate(viewAlert.resolvedOn) : "—"}</dd></div>
                </dl>
                {viewAlert.notes && <p className="ea-notes"><b>Notes:</b> {viewAlert.notes}</p>}
              </div>
            );
          })()}
        </Modal>
      )}

      {raiseOpen && (
        <RaiseModal
          patients={patients}
          onClose={() => setRaiseOpen(false)}
          onSave={(form) => {
            const n = Math.max(0, ...alerts.map((a) => a.n)) + 1;
            const now = new Date();
            const at = `${TODAY_ISO}T${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
            setAlerts((list) => [{ id: alertId(n), n, ...form, at, status: "Active", raisedBy: NURSE.name, resolvedOn: null }, ...list]);
            setRaiseOpen(false);
            resetFilters();
            toast("Emergency alert raised");
          }}
        />
      )}

      {deleteId && <ConfirmDialog title="Delete alert?" message={`${deleteId} will be permanently removed from the alert list.`} confirmLabel="Delete" danger onConfirm={() => removeAlert(deleteId)} onClose={() => setDeleteId(null)} />}
    </div>
  );
}

function RaiseModal({ patients, onClose, onSave }) {
  const [patientId, setPatientId] = useState("");
  const [type, setType] = useState(ALERT_TYPES[0].type);
  const [detail, setDetail] = useState(defaultDetail(ALERT_TYPES[0].type));
  const [priority, setPriority] = useState("High");
  const [notes, setNotes] = useState("");
  const [err, setErr] = useState("");

  const submit = () => {
    if (!patientId) { setErr("Please select a patient."); return; }
    onSave({ patientId, type, detail: detail.trim() || defaultDetail(type), priority, notes: notes.trim() });
  };

  return (
    <Modal
      title="Raise New Alert"
      subtitle={`Raised by ${NURSE.name}`}
      onClose={onClose}
      width={520}
      footer={(<><button type="button" className="nd-btn ghost" onClick={onClose}>Cancel</button><button type="button" className="nd-btn danger" onClick={submit}><Plus size={14} /> Raise Alert</button></>)}
    >
      <div className="nd-field">
        <label htmlFor="ea-patient">Patient</label>
        <select id="ea-patient" className="nd-select" value={patientId} onChange={(e) => { setPatientId(e.target.value); setErr(""); }}>
          <option value="">Select patient</option>
          {patients.map((p) => <option key={p.id} value={p.id}>{p.bed} · {p.name} · {p.ward}</option>)}
        </select>
        {err && <span className="ea-err">{err}</span>}
      </div>
      <div className="nd-field">
        <label htmlFor="ea-type">Alert Type</label>
        <select id="ea-type" className="nd-select" value={type} onChange={(e) => { setType(e.target.value); setDetail(defaultDetail(e.target.value)); }}>
          {ALERT_TYPES.map((t) => <option key={t.type}>{t.type}</option>)}
        </select>
      </div>
      <div className="ea-two">
        <div className="nd-field">
          <label htmlFor="ea-detail">Reading / Trigger</label>
          <input id="ea-detail" className="nd-input" value={detail} onChange={(e) => setDetail(e.target.value)} />
        </div>
        <div className="nd-field">
          <label htmlFor="ea-prio">Priority</label>
          <select id="ea-prio" className="nd-select" value={priority} onChange={(e) => setPriority(e.target.value)}>{["High", "Medium", "Low"].map((p) => <option key={p}>{p}</option>)}</select>
        </div>
      </div>
      <div className="nd-field">
        <label htmlFor="ea-notes">Notes (optional)</label>
        <textarea id="ea-notes" className="nd-textarea" value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>
    </Modal>
  );
}
