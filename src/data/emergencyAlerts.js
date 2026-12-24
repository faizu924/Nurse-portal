/* Demonstration data only - not connected to any hospital system or medical device.
   Each alert points at an existing patient (patientId) so ward / bed / MRN stay consistent with the rest of the app. */

export const ALERT_TYPES = [
  { type: "Low Oxygen Level", detail: "SpO₂ < 90%" },
  { type: "High Fever", detail: "Temp > 102°F" },
  { type: "High Blood Pressure", detail: "BP > 160/100" },
  { type: "Low BP", detail: "BP < 90/60" },
  { type: "Pain Level High", detail: "Pain Score > 7" },
  { type: "Irregular Heartbeat", detail: "HR > 120 bpm" },
  { type: "High Blood Sugar", detail: "Glucose > 300 mg/dL" },
  { type: "Fall Detected", detail: "Patient fall near bedside" },
  { type: "Medication Reaction", detail: "Allergic reaction suspected" },
];

const detailOf = (type) => ALERT_TYPES.find((t) => t.type === type)?.detail || "";
export const defaultDetail = detailOf;

/* [number, patientId, type, priority, date-time, status, raisedBy, resolvedOn] */
const rows = [
  [24, "p103", "Low Oxygen Level", "High", "2025-05-24T10:30", "Active", "Nurse Sarah"],
  [23, "p102", "High Fever", "Medium", "2025-05-24T09:45", "In Progress", "Nurse Lisa"],
  [22, "p105", "High Blood Pressure", "High", "2025-05-24T09:20", "Active", "Nurse Sarah"],
  [21, "p104", "Pain Level High", "Medium", "2025-05-24T08:55", "In Progress", "Nurse James"],
  [20, "p101", "Low BP", "Low", "2025-05-24T08:30", "Resolved", "Nurse Sarah", "2025-05-24"],
  [19, "p110", "Irregular Heartbeat", "Medium", "2025-05-24T08:10", "Active", "Nurse Lisa"],
  [18, "p114", "High Blood Pressure", "High", "2025-05-24T07:50", "In Progress", "Nurse Sarah"],
  [17, "p109", "High Blood Sugar", "Medium", "2025-05-24T07:35", "Resolved", "Nurse James", "2025-05-24"],
  [16, "p116", "Low Oxygen Level", "High", "2025-05-24T07:15", "In Progress", "Nurse Lisa"],
  [15, "p120", "Fall Detected", "Medium", "2025-05-24T07:05", "Resolved", "Nurse Sarah", "2025-05-24"],
  [14, "p112", "Pain Level High", "Medium", "2025-05-23T18:40", "Resolved", "Nurse Lisa", "2025-05-24"],
  [13, "p122", "Medication Reaction", "High", "2025-05-23T16:20", "Resolved", "Nurse Sarah", "2025-05-24"],
  [12, "p107", "High Fever", "Low", "2025-05-23T14:05", "Resolved", "Nurse James", "2025-05-23"],
  [11, "p108", "Pain Level High", "Medium", "2025-05-23T11:30", "Resolved", "Nurse Lisa", "2025-05-23"],
  [10, "p113", "High Blood Pressure", "Low", "2025-05-23T09:10", "Resolved", "Nurse Sarah", "2025-05-23"],
  [9, "p117", "Low BP", "Medium", "2025-05-22T20:15", "Resolved", "Nurse James", "2025-05-22"],
  [8, "p118", "Low Oxygen Level", "High", "2025-05-22T17:45", "Resolved", "Nurse Sarah", "2025-05-22"],
  [7, "p106", "Fall Detected", "Low", "2025-05-22T13:25", "Resolved", "Nurse Lisa", "2025-05-22"],
  [6, "p119", "High Blood Sugar", "Medium", "2025-05-21T19:00", "Resolved", "Nurse James", "2025-05-21"],
  [5, "p115", "Pain Level High", "Low", "2025-05-21T15:30", "Resolved", "Nurse Sarah", "2025-05-21"],
  [4, "p111", "High Fever", "Low", "2025-05-21T10:10", "Resolved", "Nurse Lisa", "2025-05-21"],
  [3, "p123", "Irregular Heartbeat", "Medium", "2025-05-20T21:40", "Resolved", "Nurse James", "2025-05-20"],
  [2, "p121", "Low BP", "Low", "2025-05-20T12:15", "Resolved", "Nurse Sarah", "2025-05-20"],
  [1, "p124", "Pain Level High", "Low", "2025-05-19T08:50", "Resolved", "Nurse Lisa", "2025-05-19"],
];

export const alertId = (n) => `AL-2025-${String(n).padStart(3, "0")}`;

export const seedEmergencyAlerts = rows.map(([n, patientId, type, priority, at, status, raisedBy, resolvedOn]) => ({
  id: alertId(n),
  n,
  patientId,
  type,
  detail: detailOf(type),
  priority,
  at,
  status,
  raisedBy,
  resolvedOn: resolvedOn || null,
  notes: "",
}));

export const TODAY_ISO = "2025-05-24"; /* matches the shift date shown in the header */
