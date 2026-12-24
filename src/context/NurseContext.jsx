import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from "react";
import {
  patients as seedPatients,
  medications as seedMeds,
  timeline as seedTimeline,
  shiftNotes as seedNotes,
  alerts as seedAlerts,
  tasks as seedTasks,
  beds as seedBeds,
  COMPLETED_TODAY_BASE,
  DIET_BASELINE,
  DIET_TYPES,
} from "../data/seed";

const STORAGE_KEY = "bloomlife-nurse-demo-v1";

const initialState = {
  patients: seedPatients,
  medications: seedMeds,
  timeline: seedTimeline,
  notes: seedNotes,
  alerts: seedAlerts,
  tasks: seedTasks,
  beds: seedBeds,
};

const load = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialState;
    const saved = { ...initialState, ...JSON.parse(raw) };
    /* Older saved sessions may lack ward / room / admitted date: fill any missing value from the seed data. */
    const seedById = Object.fromEntries(seedPatients.map((p) => [p.id, p]));
    saved.patients = (saved.patients || []).map((p) => {
      const base = seedById[p.id];
      if (!base) return p;
      return { ...p, ward: p.ward || base.ward, room: p.room || base.room, admitted: p.admitted || base.admitted };
    });
    return saved;
  } catch {
    return initialState;
  }
};

const uid = (p) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

function reducer(state, action) {
  const { type, payload } = action;
  switch (type) {
    case "RESET":
      return initialState;

    /* patients */
    case "PATIENT_UPDATE":
      return { ...state, patients: state.patients.map((p) => (p.id === payload.id ? { ...p, ...payload.changes } : p)) };

    /* medications */
    case "MED_ADD":
      return { ...state, medications: [{ ...payload, id: uid("m") }, ...state.medications] };
    case "MED_UPDATE":
      return { ...state, medications: state.medications.map((m) => (m.id === payload.id ? { ...m, ...payload.changes } : m)) };
    case "MED_DELETE":
      return { ...state, medications: state.medications.filter((m) => !payload.ids.includes(m.id)) };
    case "MED_GIVEN":
      return {
        ...state,
        medications: state.medications.map((m) => (payload.ids.includes(m.id) ? { ...m, status: "Given" } : m)),
      };

    /* timeline */
    case "TIMELINE_STATUS":
      return { ...state, timeline: state.timeline.map((t) => (t.id === payload.id ? { ...t, status: payload.status } : t)) };

    /* notes */
    case "NOTES_SET":
      return { ...state, notes: payload };

    /* alerts */
    case "ALERT_ADD":
      return { ...state, alerts: [{ id: uid("a"), resolved: false, critical: false, ...payload }, ...state.alerts] };
    case "ALERT_RESOLVE":
      return { ...state, alerts: state.alerts.map((a) => (a.id === payload.id ? { ...a, resolved: payload.resolved } : a)) };
    case "ALERT_DELETE":
      return { ...state, alerts: state.alerts.filter((a) => a.id !== payload.id) };

    /* tasks */
    case "TASK_TOGGLE":
      return { ...state, tasks: state.tasks.map((t) => (t.id === payload.id ? { ...t, done: !t.done } : t)) };
    case "TASK_ADD":
      return { ...state, tasks: [...state.tasks, { id: uid("k"), text: payload.text, done: false }] };
    case "TASK_DELETE":
      return { ...state, tasks: state.tasks.filter((t) => t.id !== payload.id) };

    /* beds */
    case "BED_STATUS":
      return {
        ...state,
        beds: state.beds.map((b) =>
          b.id === payload.id
            ? { ...b, status: payload.status, patientId: payload.status === "Occupied" ? payload.patientId ?? b.patientId : null }
            : b
        ),
      };
    default:
      return state;
  }
}

const NurseContext = createContext(null);

export function NurseProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage unavailable - demo continues in memory */
    }
  }, [state]);

  const toast = useCallback((message, tone = "success") => {
    const id = uid("t");
    setToasts((t) => [...t, { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800);
  }, []);

  const derived = useMemo(() => {
    const open = state.medications.filter((m) => m.status !== "Given");
    const given = state.medications.length - open.length;
    const dueSoon = open.filter((m) => m.status === "Due Soon").length;
    const overdue = open.filter((m) => m.status === "Overdue").length;

    const seedDiet = Object.fromEntries(seedPatients.map((p) => [p.id, p.diet]));
    const diet = { ...DIET_BASELINE };
    state.patients.forEach((p) => {
      if (seedDiet[p.id] && seedDiet[p.id] !== p.diet) {
        diet[seedDiet[p.id]] -= 1;
        diet[p.diet] += 1;
      }
    });

    const bedCounts = { Available: 0, Occupied: 0, Cleaning: 0, Reserved: 0 };
    state.beds.forEach((b) => (bedCounts[b.status] += 1));

    return {
      pendingCount: open.length,
      dueSoon,
      overdue,
      completedToday: COMPLETED_TODAY_BASE + given,
      dietCounts: DIET_TYPES.map((name) => ({ name, value: diet[name] })),
      bedCounts,
      criticalAlerts: state.alerts.filter((a) => a.critical && !a.resolved).length,
      openAlerts: state.alerts.filter((a) => !a.resolved).length,
    };
  }, [state]);

  const actions = useMemo(
    () => ({
      reset: () => dispatch({ type: "RESET" }),
      updatePatient: (id, changes) => dispatch({ type: "PATIENT_UPDATE", payload: { id, changes } }),
      addMedication: (m) => dispatch({ type: "MED_ADD", payload: m }),
      updateMedication: (id, changes) => dispatch({ type: "MED_UPDATE", payload: { id, changes } }),
      deleteMedications: (ids) => dispatch({ type: "MED_DELETE", payload: { ids } }),
      giveMedications: (ids) => dispatch({ type: "MED_GIVEN", payload: { ids } }),
      setTimelineStatus: (id, status) => dispatch({ type: "TIMELINE_STATUS", payload: { id, status } }),
      setNotes: (notes) => dispatch({ type: "NOTES_SET", payload: notes }),
      addAlert: (a) => dispatch({ type: "ALERT_ADD", payload: a }),
      resolveAlert: (id, resolved = true) => dispatch({ type: "ALERT_RESOLVE", payload: { id, resolved } }),
      deleteAlert: (id) => dispatch({ type: "ALERT_DELETE", payload: { id } }),
      toggleTask: (id) => dispatch({ type: "TASK_TOGGLE", payload: { id } }),
      addTask: (text) => dispatch({ type: "TASK_ADD", payload: { text } }),
      deleteTask: (id) => dispatch({ type: "TASK_DELETE", payload: { id } }),
      setBedStatus: (id, status, patientId) => dispatch({ type: "BED_STATUS", payload: { id, status, patientId } }),
    }),
    []
  );

  const value = useMemo(
    () => ({ ...state, ...derived, ...actions, toast, toasts, uid }),
    [state, derived, actions, toast, toasts]
  );
  return <NurseContext.Provider value={value}>{children}</NurseContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useNurse = () => {
  const ctx = useContext(NurseContext);
  if (!ctx) throw new Error("useNurse must be used inside NurseProvider");
  return ctx;
};
