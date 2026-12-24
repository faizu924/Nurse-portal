/* Presentation data for the individual patient page and the Pending Medication cards.
   Demonstration data only - not connected to any hospital system or medical device. */

import { medications as seedMeds } from "./seed";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/* The demo "today" matches the nurse banner (24 May 2025) and the reference time (07:45 AM). */
export const TODAY = new Date(2025, 4, 24);
export const NOW_MINUTES = 7 * 60 + 45;

export const SLOTS = [
  { key: "M", label: "Morning", time: "08:00 AM" },
  { key: "A", label: "Afternoon", time: "02:00 PM" },
  { key: "E", label: "Evening", time: "06:00 PM" },
  { key: "N", label: "Night", time: "10:00 PM" },
];

export const fmtDate = (d) => `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
export const isoDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/* oldest -> newest, ending today */
export const dayList = (count) =>
  Array.from({ length: count }, (_, i) => new Date(2025, 4, 24 - (count - 1 - i)));

export const dayLabel = (d) => {
  const diff = Math.round((TODAY - d) / 86400000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  return `${diff} Days Ago`;
};

export const timeToMinutes = (t) => {
  const m = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(t || "");
  if (!m) return 0;
  return ((Number(m[1]) % 12) + (m[3].toUpperCase() === "PM" ? 12 : 0)) * 60 + Number(m[2]);
};

export const slotOfTime = (t) => {
  const m = timeToMinutes(t);
  if (m < 12 * 60) return "M";
  if (m < 17 * 60) return "A";
  if (m < 21 * 60) return "E";
  return "N";
};

/* "In 15 mins", "In 1 hr 15 mins" ... measured from the demo clock */
export const untilLabel = (t) => {
  const diff = timeToMinutes(t) - NOW_MINUTES;
  if (diff < 0) {
    const late = -diff;
    return late < 60 ? `${late} mins late` : `${Math.floor(late / 60)} hr${late % 60 ? ` ${late % 60} mins` : ""} late`;
  }
  if (diff < 60) return `In ${diff} mins`;
  const h = Math.floor(diff / 60);
  const m = diff % 60;
  return `In ${h} hr${m ? ` ${m} mins` : ""}`;
};

const hash = (str) => {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
};

/* ---- extra clinical details per bed (101 - 124) ---- */
const BLOOD = ["O+ve", "A+ve", "B+ve", "O-ve", "AB+ve", "A-ve", "B-ve", "O+ve", "A+ve", "AB-ve", "B+ve", "O+ve", "A+ve", "O-ve", "B+ve", "A+ve", "O+ve", "B-ve", "AB+ve", "A+ve", "O+ve", "B+ve", "A-ve", "O+ve"];
const DIAGNOSIS = ["Pneumonia", "Post-operative Care", "Coronary Artery Disease", "Post-natal Care", "Tibia Fracture Repair", "Femur Fracture", "Acute Dehydration", "Post Appendectomy", "Type 2 Diabetes", "Unstable Angina", "Viral Infection", "Renal Calculi", "Chronic Migraine", "Hypertensive Crisis", "Acute Gastritis", "Community Pneumonia", "Hip Replacement Recovery", "Bronchial Asthma", "Hypothyroidism", "Ischemic Stroke", "Iron Deficiency Anemia", "Traumatic Brain Injury", "Gastroenteritis", "Lumbar Disc Prolapse"];
const ALLERGY = ["Penicillin", "None Known", "Sulfa Drugs", "None Known", "Latex", "None Known", "Aspirin", "Iodine", "None Known", "Penicillin", "Dust", "None Known", "Ibuprofen", "None Known", "Seafood", "Penicillin", "None Known", "Pollen", "None Known", "Sulfa Drugs", "None Known", "Latex", "None Known", "Aspirin"];
const INSURANCE = ["Star Health Insurance", "HDFC Ergo Health", "Niva Bupa", "Care Health Insurance", "ICICI Lombard", "Star Health Insurance", "Bajaj Allianz", "New India Assurance", "Niva Bupa", "HDFC Ergo Health", "Care Health Insurance", "ICICI Lombard", "Star Health Insurance", "Bajaj Allianz", "Niva Bupa", "New India Assurance", "HDFC Ergo Health", "Care Health Insurance", "Star Health Insurance", "ICICI Lombard", "Niva Bupa", "Bajaj Allianz", "New India Assurance", "HDFC Ergo Health"];

export const detailsFor = (patient) => {
  const i = (Number(patient.bed) - 101 + 24) % 24;
  const n = hash(`${patient.id}-phone`);
  return {
    blood: BLOOD[i],
    diagnosis: DIAGNOSIS[i],
    allergies: ALLERGY[i],
    insurance: INSURANCE[i],
    phone: patient.id === "p101" ? "+91 98765 43210" : `+91 9${String(n % 10000).padStart(4, "0")} ${String((n >> 4) % 100000).padStart(5, "0")}`,
    genderLabel: patient.gender === "F" ? "Female" : "Male",
  };
};

/* ---- regimen (the medicines a patient is on) ---- */
const POOL = [
  { drug: "Paracetamol", dose: "650 mg", type: "Tablet" },
  { drug: "Insulin", dose: "10 Units", type: "Injection" },
  { drug: "Ceftriaxone", dose: "1 gm IV", type: "Injection" },
  { drug: "Amlodipine", dose: "5 mg", type: "Tablet" },
  { drug: "Pantoprazole", dose: "40 mg", type: "Injection" },
  { drug: "Metformin", dose: "500 mg", type: "Tablet" },
  { drug: "Atorvastatin", dose: "20 mg", type: "Tablet" },
  { drug: "Vitamin D3", dose: "60K IU", type: "Tablet" },
];

/* How often each medicine is given: M = Morning, A = Afternoon, E = Evening, N = Night */
const SCHEDULE = {
  Paracetamol: ["M", "A", "E", "N"], Insulin: ["M", "E"], Ceftriaxone: ["M", "E"], Amlodipine: ["M"], Pantoprazole: ["M", "E"],
  Metformin: ["M", "E"], Atorvastatin: ["N"], "Vitamin D3": ["A"], "Normal Saline": ["M", "A", "E"], "ORS Solution": ["M", "A", "E"],
  Aspirin: ["M"], Cetirizine: ["N"], Diclofenac: ["M", "E"], Sumatriptan: ["M", "N"], Atenolol: ["M", "A"], "Antacid Gel": ["M", "A", "N"],
  Azithromycin: ["M"], Enoxaparin: ["M", "N"], Salbutamol: ["M", "E"], Levothyroxine: ["M"], Mannitol: ["M", "E"], "Iron Sucrose": ["A"],
  Ondansetron: ["M", "A", "E"], "Ringer Lactate": ["M", "E"], Ibuprofen: ["M", "A", "N"],
};
const ORDER = ["M", "A", "E", "N"];

/* the slot that holds the pending record is always part of the schedule */
const slotsFor = (drug, recordSlot) => {
  const set = new Set(SCHEDULE[drug] || ["M"]);
  if (recordSlot) set.add(recordSlot);
  return ORDER.filter((k) => set.has(k));
};

export const regimenFor = (patient, medications) => {
  const records = medications.filter((m) => m.patientId === patient.id);
  const items = [];
  const seen = new Set();
  records.forEach((m) => {
    if (seen.has(m.medication)) return;
    seen.add(m.medication);
    const recordSlot = slotOfTime(m.time);
    items.push({
      key: m.medication, drug: m.medication, dose: m.dose, type: m.type, doctor: m.doctor,
      slots: slotsFor(m.medication, recordSlot), record: m, recordSlot,
    });
  });
  const start = (Number(patient.bed) - 101 + POOL.length) % POOL.length;
  for (let k = 0; items.length < 5 && k < POOL.length; k += 1) {
    const p = POOL[(start + k) % POOL.length];
    if (seen.has(p.drug)) continue;
    seen.add(p.drug);
    items.push({ key: p.drug, drug: p.drug, dose: p.dose, type: p.type, doctor: patient.doctor, slots: slotsFor(p.drug, null), record: null, recordSlot: null });
  }
  return items;
};

/* ---- dose status: taken | missed | scheduled | none ----
   Rules
   - past days: a dose is either taken or missed
   - today: a dose is "scheduled" until it is given; a dose whose time has passed without being given is missed
   - a MISSED dose is final: it can never be changed to taken (a late administration is recorded as a note instead) */
export const doseKey = (drug, date, slot) => `${drug}|${isoDate(date)}|${slot}`;

const SEED_STATUS = Object.fromEntries(seedMeds.map((m) => [m.id, m.status]));

const baseStatus = (patient, item, date, slot) => {
  const today = isoDate(date) === isoDate(TODAY);
  if (today) {
    if (item.record && item.recordSlot === slot) {
      if (item.record.status === "Overdue" || SEED_STATUS[item.record.id] === "Overdue") return "missed"; // given late is still a missed dose
      if (item.record.status === "Given") return "taken";
      return "scheduled";
    }
    const slotMinutes = timeToMinutes(SLOTS.find((s) => s.key === slot).time);
    return slotMinutes < NOW_MINUTES ? "missed" : "scheduled";
  }
  if (patient.id === "p101" && item.drug === "Paracetamol" && slot === "E") return "missed"; // matches the reference
  return hash(`${patient.id}|${item.drug}|${isoDate(date)}|${slot}`) % 100 < 7 ? "missed" : "taken";
};

export const doseStatus = (patient, item, date, slot, overrides = {}) => {
  if (!item.slots.includes(slot)) return "none";
  const base = baseStatus(patient, item, date, slot);
  if (base === "missed") return "missed"; // locked
  return overrides[doseKey(item.drug, date, slot)] || base;
};

export const summarize = (patient, regimen, days, overrides) => {
  const out = { taken: 0, missed: 0, scheduled: 0, events: [] };
  days.forEach((d) => {
    regimen.forEach((item) => {
      SLOTS.forEach((s) => {
        const st = doseStatus(patient, item, d, s.key, overrides);
        if (st === "none") return;
        out[st] += 1;
        out.events.push({ item, date: d, slot: s, status: st });
      });
    });
  });
  return out;
};

/* ---- vitals (generated, deterministic) ---- */
export const vitalsFor = (patient) => {
  const crit = patient.status === "Critical" ? 1 : patient.status === "Observation" ? 0.5 : 0;
  const pts = [];
  dayList(3).forEach((d) => {
    ["06:00", "12:00", "18:00", "22:00"].forEach((t) => {
      const h = hash(`${patient.id}|${isoDate(d)}|${t}`);
      pts.push({
        label: `${d.getDate()} ${MONTHS[d.getMonth()]} ${t}`,
        hr: Math.round(72 + crit * 14 + (h % 11) - 5),
        spo2: Math.round(98 - crit * 3 + ((h >> 3) % 3) - 1),
        sys: Math.round(120 + crit * 18 + ((h >> 5) % 13) - 6),
        dia: Math.round(78 + crit * 8 + ((h >> 7) % 9) - 4),
        temp: Number((36.8 + crit * 0.7 + ((h >> 9) % 9) / 10 - 0.4).toFixed(1)),
      });
    });
  });
  return pts;
};