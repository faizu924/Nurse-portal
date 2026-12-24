import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus, MoreHorizontal, CloudCheck, CalendarClock, TriangleAlert, CircleCheck,
  Search, ChevronDown, SlidersHorizontal, SquareCheckBig, SquarePen, Download, Trash2, X, Eye,
} from "lucide-react";
import { useNurse } from "../context/NurseContext";
import { avatarFor } from "../data/avatars";
import StatusPill from "../components/StatusPill";
import MedicationForm, { MED_TYPES } from "../components/MedicationForm";
import MedicationDueTimeline from "../components/MedicationDueTimeline";
import MedicationSummary from "../components/MedicationSummary";
import { ConfirmDialog } from "../components/Modal";
import "./PendingMedication.css";

const PAGE_SIZE = 8;
const timeKey = (t) => {
  const m = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(t);
  if (!m) return 0;
  return ((Number(m[1]) % 12) + (m[3].toUpperCase() === "PM" ? 12 : 0)) * 60 + Number(m[2]);
};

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
  return (
    <div className={`pmx-menu ${align}`} ref={ref}>
      {children}
    </div>
  );
}

export default function PendingMedication() {
  const { medications, patients, pendingCount, dueSoon, overdue, completedToday, giveMedications, deleteMedications, updateMedication, toast } = useNurse();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All Status");
  const [type, setType] = useState("All Types");
  const [doctor, setDoctor] = useState("All Doctors");
  const [sort, setSort] = useState("time");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState([]);

  const [form, setForm] = useState(null); // null | "new" | medication
  const [rowMenu, setRowMenu] = useState(null);
  const [headMenu, setHeadMenu] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const navigate = useNavigate();

  const doctors = useMemo(() => [...new Set(patients.map((p) => p.doctor))], [patients]);
  const patientById = useMemo(() => Object.fromEntries(patients.map((p) => [p.id, p])), [patients]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let rows = medications.filter((m) => (status === "Given" ? m.status === "Given" : m.status !== "Given"));
    rows = rows.filter((m) => {
      const p = patientById[m.patientId];
      const hay = `${p?.name ?? ""} ${m.medication} ${m.bed} ${m.dose}`.toLowerCase();
      return (
        (!q || hay.includes(q)) &&
        (status === "All Status" || status === "Given" || m.status === status) &&
        (type === "All Types" || m.type === type) &&
        (doctor === "All Doctors" || m.doctor === doctor)
      );
    });
    const by = {
      time: (a, b) => timeKey(a.time) - timeKey(b.time),
      patient: (a, b) => (patientById[a.patientId]?.name ?? "").localeCompare(patientById[b.patientId]?.name ?? ""),
      bed: (a, b) => a.bed.localeCompare(b.bed, undefined, { numeric: true }),
    }[sort];
    return sort === "time" && !search && status === "All Status" && type === "All Types" && doctor === "All Doctors"
      ? rows // keep the order shown in the reference until the user chooses to sort
      : [...rows].sort(by);
  }, [medications, patientById, search, status, type, doctor, sort]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const allChecked = rows.length > 0 && rows.every((r) => selected.includes(r.id));

  const resetPage = (fn) => (v) => {
    fn(v);
    setPage(1);
  };
  const clearFilters = () => {
    setSearch("");
    setStatus("All Status");
    setType("All Types");
    setDoctor("All Doctors");
    setSort("time");
    setPage(1);
    toast("Filters cleared");
  };
  const filtersActive = search || status !== "All Status" || type !== "All Types" || doctor !== "All Doctors" || sort !== "time";

  const toggleAll = () =>
    setSelected((s) => (allChecked ? s.filter((id) => !rows.some((r) => r.id === id)) : [...new Set([...s, ...rows.map((r) => r.id)])]));
  const toggleOne = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const give = (ids) => {
    giveMedications(ids);
    setSelected((s) => s.filter((x) => !ids.includes(x)));
    toast(ids.length > 1 ? `${ids.length} medications marked as given` : "Medication marked as given");
  };

  const exportCsv = () => {
    const head = ["Patient", "MRN", "Bed", "Medication", "Dose", "Time", "Date", "Status", "Prescribed By"];
    const lines = filtered.map((m) => {
      const p = patientById[m.patientId];
      return [p?.name, p?.mrn, m.bed, m.medication, m.dose, m.time, m.date, m.status, m.doctor].map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",");
    });
    const blob = new Blob([[head.join(","), ...lines].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "pending-medication.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast("Exported pending-medication.csv");
  };

  const reschedule = (m) => {
    const mins = timeKey(m.time) + 30;
    const h = Math.floor(mins / 60) % 24;
    const mm = String(mins % 60).padStart(2, "0");
    const t = `${String(h % 12 || 12).padStart(2, "0")}:${mm} ${h >= 12 ? "PM" : "AM"}`;
    updateMedication(m.id, { time: t, status: "Pending" });
    toast(`Rescheduled to ${t}`);
  };

  const stats = [
    { label: "Total Pending", value: pendingCount, sub: "Medications", Icon: CloudCheck, tone: "blue" },
    { label: "Due Soon", value: dueSoon, sub: "Within 30 mins", Icon: CalendarClock, tone: "amber" },
    { label: "Overdue", value: overdue, sub: "Need immediate care", Icon: TriangleAlert, tone: "red" },
    { label: "Completed Today", value: completedToday, sub: "Medications given", Icon: CircleCheck, tone: "green" },
  ];

  return (
    <div className="pmx">
      <div className="pmx-head">
        <div>
          <h2>Pending Medication</h2>
          <p>Track and manage pending medications for patients</p>
        </div>
        <div className="pmx-head-actions">
          <button type="button" className="nd-btn primary" onClick={() => setForm("new")}>
            <Plus size={15} /> Add Medication
          </button>
          <div className="pmx-pos">
            <button type="button" className="pmx-more" aria-label="More actions" onClick={() => setHeadMenu((v) => !v)}>
              <MoreHorizontal size={16} />
            </button>
            {headMenu && (
              <Menu onClose={() => setHeadMenu(false)}>
                <button type="button" onClick={() => { exportCsv(); setHeadMenu(false); }}><Download size={14} /> Export CSV</button>
                <button type="button" disabled={!selected.length} onClick={() => { give(selected); setHeadMenu(false); }}><SquareCheckBig size={14} /> Mark selected as given</button>
                <button type="button" disabled={!selected.length} className="danger" onClick={() => { setConfirm({ ids: selected }); setHeadMenu(false); }}><Trash2 size={14} /> Delete selected</button>
                <button type="button" onClick={() => { clearFilters(); setHeadMenu(false); }}><X size={14} /> Clear filters</button>
              </Menu>
            )}
          </div>
        </div>
      </div>

      <div className="pmx-stats">
        {stats.map(({ label, value, sub, Icon, tone }) => (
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

      <div className="pmx-panel">
        <div className="pmx-toolbar">
          <label className="pmx-search">
            <input
              type="text"
              placeholder="Search patient / medication / bed no."
              value={search}
              onChange={(e) => resetPage(setSearch)(e.target.value)}
              aria-label="Search medications"
            />
            <Search size={16} />
          </label>
          <label className="pmx-select">
            <select value={status} onChange={(e) => resetPage(setStatus)(e.target.value)} aria-label="Filter by status">
              {["All Status", "Due Soon", "Pending", "Overdue", "Given"].map((s) => <option key={s}>{s}</option>)}
            </select>
            <ChevronDown size={14} />
          </label>
          <label className="pmx-select">
            <select value={type} onChange={(e) => resetPage(setType)(e.target.value)} aria-label="Filter by type">
              {["All Types", ...MED_TYPES].map((s) => <option key={s}>{s}</option>)}
            </select>
            <ChevronDown size={14} />
          </label>
          <label className="pmx-select">
            <select value={doctor} onChange={(e) => resetPage(setDoctor)(e.target.value)} aria-label="Filter by doctor">
              {["All Doctors", ...doctors].map((s) => <option key={s}>{s}</option>)}
            </select>
            <ChevronDown size={14} />
          </label>
          <div className="pmx-pos">
            <button type="button" className={`pmx-filter ${filtersActive ? "on" : ""}`} onClick={() => setFilterOpen((v) => !v)}>
              <SlidersHorizontal size={14} /> Filter
            </button>
            {filterOpen && (
              <Menu onClose={() => setFilterOpen(false)}>
                <div className="pmx-sort">
                  <span>Sort by</span>
                  {[["time", "Time"], ["patient", "Patient name"], ["bed", "Bed number"]].map(([v, l]) => (
                    <label key={v}>
                      <input type="radio" name="sort" checked={sort === v} onChange={() => { setSort(v); setPage(1); }} /> {l}
                    </label>
                  ))}
                </div>
                <button type="button" onClick={() => { clearFilters(); setFilterOpen(false); }}><X size={14} /> Clear all filters</button>
              </Menu>
            )}
          </div>
        </div>

        {selected.length > 0 && (
          <div className="pmx-bulk">
            <strong>{selected.length} selected</strong>
            <button type="button" onClick={() => give(selected)}><SquareCheckBig size={13} /> Mark as given</button>
            <button type="button" className="danger" onClick={() => setConfirm({ ids: selected })}><Trash2 size={13} /> Delete</button>
            <button type="button" onClick={() => setSelected([])}>Clear</button>
          </div>
        )}

        <div className="pmx-scroll">
          <table className="pmx-table">
            <thead>
              <tr>
                <th className="chk"><input type="checkbox" checked={allChecked} onChange={toggleAll} aria-label="Select all" /></th>
                <th>Patient Details</th>
                <th>Bed No.</th>
                <th>Medication</th>
                <th>Dose</th>
                <th>Time</th>
                <th>Status</th>
                <th>Prescribed By</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((m) => {
                const p = patientById[m.patientId];
                return (
                  <tr key={m.id} className={selected.includes(m.id) ? "sel" : ""}>
                    <td className="chk"><input type="checkbox" checked={selected.includes(m.id)} onChange={() => toggleOne(m.id)} aria-label={`Select ${p?.name}`} /></td>
                    <td>
                      <button type="button" className="pmx-patient pmx-patient-btn" onClick={() => navigate(`/patient/${m.patientId}`)} aria-label={`Open ${p?.name} details`}>
                        <img src={avatarFor(p?.gender, p?.avatar)} alt="" />
                        <div>
                          <strong>{p?.name}</strong>
                          <small>{p?.mrn} | {p?.age} Y/{p?.gender}</small>
                        </div>
                      </button>
                    </td>
                    <td><button type="button" className="pmx-bed" onClick={() => navigate(`/patient/${m.patientId}`)}>{m.bed}</button></td>
                    <td><strong className="d">{m.medication}</strong><small>{m.detail}</small></td>
                    <td className="dose">{m.dose}</td>
                    <td><strong className="d">{m.time}</strong><small>{m.date}</small></td>
                    <td><StatusPill status={m.status} variant="med" /></td>
                    <td className="doc">{m.doctor}</td>
                    <td>
                      <div className="pmx-actions">
                        <button type="button" className="a green" aria-label="Mark as given" title="Mark as given" disabled={m.status === "Given"} onClick={() => give([m.id])}>
                          <SquareCheckBig size={15} />
                        </button>
                        <button type="button" className="a eye" aria-label={`View ${p?.name} details`} title="View patient details" onClick={() => navigate(`/patient/${m.patientId}`)}>
                          <Eye size={15} />
                        </button>
                        <button type="button" className="a blue" aria-label="Edit medication" title="Edit" onClick={() => setForm(m)}>
                          <SquarePen size={15} />
                        </button>
                        <div className="pmx-pos">
                          <button type="button" className="a dots" aria-label="More options" onClick={() => setRowMenu(rowMenu === m.id ? null : m.id)}>
                            <MoreHorizontal size={14} />
                          </button>
                          {rowMenu === m.id && (
                            <Menu onClose={() => setRowMenu(null)}>
                              <button type="button" disabled={m.status === "Given"} onClick={() => { give([m.id]); setRowMenu(null); }}><SquareCheckBig size={14} /> Mark as given</button>
                              <button type="button" onClick={() => { setForm(m); setRowMenu(null); }}><SquarePen size={14} /> Edit</button>
                              <button type="button" disabled={m.status === "Given"} onClick={() => { reschedule(m); setRowMenu(null); }}><CalendarClock size={14} /> Delay 30 mins</button>
                              <button type="button" className="danger" onClick={() => { setConfirm({ ids: [m.id] }); setRowMenu(null); }}><Trash2 size={14} /> Delete</button>
                            </Menu>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {rows.length === 0 && <p className="nd-empty">No medications match your filters.</p>}
        </div>

        <div className="pmx-foot">
          <span>
            {filtered.length === 0 ? "0 results" : `Showing ${(current - 1) * PAGE_SIZE + 1}-${Math.min(current * PAGE_SIZE, filtered.length)} of ${filtered.length}`}
          </span>
          <div>
            <button type="button" disabled={current <= 1} onClick={() => setPage(current - 1)}>Previous</button>
            <b>{current} / {pages}</b>
            <button type="button" disabled={current >= pages} onClick={() => setPage(current + 1)}>Next</button>
          </div>
        </div>
      </div>

      <div className="pmx-bottom">
        <MedicationDueTimeline />
        <MedicationSummary />
      </div>

      {form && <MedicationForm medication={form === "new" ? null : form} onClose={() => setForm(null)} />}
      {confirm && (
        <ConfirmDialog
          title="Delete medication?"
          message={`This removes ${confirm.ids.length} medication ${confirm.ids.length > 1 ? "entries" : "entry"} from the list.`}
          confirmLabel="Delete"
          danger
          onConfirm={() => {
            deleteMedications(confirm.ids);
            setSelected((s) => s.filter((id) => !confirm.ids.includes(id)));
            toast("Medication deleted");
          }}
          onClose={() => setConfirm(null)}
        />
      )}
    </div>
  );
}
