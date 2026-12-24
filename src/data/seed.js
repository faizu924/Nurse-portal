/* Demonstration data only - not connected to any hospital system or medical device. */

export const NURSE = { name: "Nurse Sarah", ward: "ICU-A", shift: "Morning Shift ( 7 Am - 3 Pm )", date: "24 May 2025" };

/* The nurse covers several wards; each patient sits in a bed of one of them. */
const WARD_BY_BED = {
  101: "General Ward", 102: "Surgical Ward", 103: "Cardiac Ward", 104: "Maternity Ward", 105: "Orthopedic Ward", 106: "Orthopedic Ward",
  107: "General Ward", 108: "Surgical Ward", 109: "Medical Ward", 110: "Cardiac Ward", 111: "General Ward", 112: "Urology Ward",
  113: "Neuro Ward", 114: "Cardiac Ward", 115: "Medical Ward", 116: "ICU-A", 117: "Orthopedic Ward", 118: "ICU-A",
  119: "Medical Ward", 120: "Neuro Ward", 121: "General Ward", 122: "Neuro Ward", 123: "General Ward", 124: "Orthopedic Ward",
};
/* Room / unit within each ward, assigned per bed so Dashboard and View All stay consistent. */
const ROOM_BY_BED = {
  101: "General Room A", 102: "Surgical Room A", 103: "Cardiac Room B", 104: "Maternity Room A", 105: "Orthopedic Room A", 106: "Orthopedic Room A",
  107: "General Room A", 108: "Surgical Room B", 109: "Medical Room A", 110: "Cardiac Room A", 111: "General Room B", 112: "Urology Room A",
  113: "Neuro Room A", 114: "Cardiac Room A", 115: "Medical Room A", 116: "ICU-A", 117: "Orthopedic Room B", 118: "ICU-A",
  119: "Medical Room B", 120: "Neuro Room A", 121: "General Room B", 122: "Neuro Room B", 123: "General Room B", 124: "Orthopedic Room B",
};
const ADMITTED_BY_BED = {
  101: "22 May 2025", 102: "23 May 2025", 103: "20 May 2025", 104: "23 May 2025", 105: "21 May 2025", 106: "22 May 2025",
  107: "24 May 2025", 108: "23 May 2025", 109: "19 May 2025", 110: "24 May 2025", 111: "24 May 2025", 112: "22 May 2025",
  113: "23 May 2025", 114: "18 May 2025", 115: "22 May 2025", 116: "21 May 2025", 117: "20 May 2025", 118: "23 May 2025",
  119: "21 May 2025", 120: "19 May 2025", 121: "24 May 2025", 122: "23 May 2025", 123: "24 May 2025", 124: "22 May 2025",
};

const P = (bed, name, age, gender, condition, doctor, status, av, diet) => ({
  id: `p${bed}`,
  bed,
  ward: WARD_BY_BED[bed],
  room: ROOM_BY_BED[bed],
  admitted: ADMITTED_BY_BED[bed],
  name,
  age,
  gender,
  condition,
  doctor,
  status,
  mrn: `MRN: 100${String(bed - 100).padStart(3, "0")}`,
  avatar: av,
  diet,
});

/* First five rows are taken from the reference. The rest complete the 24 patients assigned. */
export const patients = [
  P(101, "John Michael", 45, "M", "Fever", "Dr. Smith", "Stable", 1, "Normal Diet"),
  P(102, "Sara Williams", 32, "F", "Post Surgery", "Dr. Adams", "Observation", 1, "Liquid Diet"),
  P(103, "David Brown", 60, "M", "Heart Problem", "Dr. Smith", "Critical", 2, "Diabetic Diet"),
  P(104, "Emily Davis", 28, "F", "Normal Delivery", "Dr. Lisa", "Stable", 2, "Normal Diet"),
  P(105, "Johnson", 35, "M", "Leg Surgery", "Dr.Robertson", "Stable", 3, "Normal Diet"),
  P(106, "Arun", 41, "M", "Fracture", "Dr. Adams", "Stable", 4, "Normal Diet"),
  P(107, "Karthick", 29, "M", "Dehydration", "Dr. Lisa", "Stable", 5, "Liquid Diet"),
  P(108, "Priya", 36, "F", "Appendectomy", "Dr. Smith", "Observation", 3, "Liquid Diet"),
  P(109, "Meera", 52, "F", "Diabetes", "Dr. Adams", "Stable", 4, "Diabetic Diet"),
  P(110, "Suresh", 58, "M", "Chest Pain", "Dr.Robertson", "Critical", 6, "Fasting"),
  P(111, "Kavya", 24, "F", "Viral Fever", "Dr. Lisa", "Stable", 5, "Normal Diet"),
  P(112, "Vikram", 47, "M", "Kidney Stone", "Dr. Smith", "Observation", 7, "Liquid Diet"),
  P(113, "Divya", 31, "F", "Migraine", "Dr. Adams", "Stable", 6, "Normal Diet"),
  P(114, "Ramesh", 66, "M", "Hypertension", "Dr.Robertson", "Critical", 8, "Diabetic Diet"),
  P(115, "Anitha", 39, "F", "Gastritis", "Dr. Lisa", "Stable", 7, "Liquid Diet"),
  P(116, "Sunil", 44, "M", "Pneumonia", "Dr. Smith", "Observation", 9, "Normal Diet"),
  P(117, "Lakshmi", 57, "F", "Hip Surgery", "Dr. Adams", "Stable", 8, "Normal Diet"),
  P(118, "Manoj", 33, "M", "Asthma", "Dr.Robertson", "Stable", 10, "Normal Diet"),
  P(119, "Deepa", 49, "F", "Thyroid", "Dr. Lisa", "Stable", 9, "Diabetic Diet"),
  P(120, "Ganesh", 62, "M", "Stroke Recovery", "Dr. Smith", "Observation", 11, "Fasting"),
  P(121, "Nisha", 27, "F", "Anemia", "Dr. Adams", "Stable", 10, "Normal Diet"),
  P(122, "Rahul", 38, "M", "Head Injury", "Dr.Robertson", "Observation", 12, "Fasting"),
  P(123, "Pooja", 30, "F", "Food Poisoning", "Dr. Lisa", "Stable", 11, "Liquid Diet"),
  P(124, "Balaji", 54, "M", "Back Pain", "Dr. Smith", "Stable", 1, "Fasting"),
];

/* ---- Pending medication ---- */
const M = (id, pid, bed, med, sub, dose, time, status, doc) => ({
  id, patientId: pid, bed: `ICU-A ${bed}`, medication: med, detail: sub, dose, time, date: "24 May 2025", status, type: "", doctor: doc,
});

export const medications = [
  { ...M("m1", "p101", 101, "Paracetamol", "650 mg", "650 mg", "08:00 AM", "Due Soon", "Dr. Smith"), type: "Tablet" },
  { ...M("m2", "p102", 102, "Insulin", "10 Units", "10 Units", "08:30 AM", "Pending", "Dr. Adams"), type: "Injection" },
  { ...M("m3", "p103", 103, "Normal Saline", "IV Fluid", "500 ml", "09:00 AM", "Overdue", "Dr. Smith"), type: "IV Fluid" },
  { ...M("m4", "p104", 104, "Ceftriaxone", "1 gm IV", "1 gm", "09:30 AM", "Pending", "Dr. Lisa"), type: "Injection" },
  { ...M("m5", "p105", 105, "Amlodipine", "5 mg", "5 mg", "10:00 AM", "Due Soon", "Dr.Robertson"), type: "Tablet" },
  { ...M("m6", "p106", 106, "Paracetamol", "500 mg", "500 mg", "10:30 AM", "Pending", "Dr. Adams"), type: "Tablet" },
  { ...M("m7", "p107", 107, "ORS Solution", "200 ml", "200 ml", "10:45 AM", "Due Soon", "Dr. Lisa"), type: "Syrup" },
  { ...M("m8", "p108", 108, "Pantoprazole", "40 mg IV", "40 mg", "11:00 AM", "Due Soon", "Dr. Smith"), type: "Injection" },
  { ...M("m9", "p109", 109, "Metformin", "500 mg", "500 mg", "11:00 AM", "Due Soon", "Dr. Adams"), type: "Tablet" },
  { ...M("m10", "p110", 110, "Aspirin", "75 mg", "75 mg", "11:15 AM", "Overdue", "Dr.Robertson"), type: "Tablet" },
  { ...M("m11", "p111", 111, "Cetirizine", "10 mg", "10 mg", "11:30 AM", "Pending", "Dr. Lisa"), type: "Tablet" },
  { ...M("m12", "p112", 112, "Diclofenac", "75 mg IM", "75 mg", "11:30 AM", "Due Soon", "Dr. Smith"), type: "Injection" },
  { ...M("m13", "p113", 113, "Sumatriptan", "50 mg", "50 mg", "11:45 AM", "Due Soon", "Dr. Adams"), type: "Tablet" },
  { ...M("m14", "p114", 114, "Atenolol", "50 mg", "50 mg", "12:00 PM", "Overdue", "Dr.Robertson"), type: "Tablet" },
  { ...M("m15", "p115", 115, "Antacid Gel", "10 ml", "10 ml", "12:00 PM", "Pending", "Dr. Lisa"), type: "Syrup" },
  { ...M("m16", "p116", 116, "Azithromycin", "500 mg", "500 mg", "12:15 PM", "Due Soon", "Dr. Smith"), type: "Tablet" },
  { ...M("m17", "p117", 117, "Enoxaparin", "40 mg SC", "40 mg", "12:30 PM", "Pending", "Dr. Adams"), type: "Injection" },
  { ...M("m18", "p118", 118, "Salbutamol", "2 Puffs", "2 Puffs", "12:45 PM", "Pending", "Dr.Robertson"), type: "Inhaler" },
  { ...M("m19", "p119", 119, "Levothyroxine", "75 mcg", "75 mcg", "01:00 PM", "Pending", "Dr. Lisa"), type: "Tablet" },
  { ...M("m20", "p120", 120, "Mannitol", "100 ml IV", "100 ml", "01:00 PM", "Overdue", "Dr. Smith"), type: "IV Fluid" },
  { ...M("m21", "p121", 121, "Iron Sucrose", "100 mg IV", "100 mg", "01:15 PM", "Pending", "Dr. Adams"), type: "Injection" },
  { ...M("m22", "p122", 122, "Ondansetron", "4 mg IV", "4 mg", "01:30 PM", "Pending", "Dr.Robertson"), type: "Injection" },
  { ...M("m23", "p123", 123, "Ringer Lactate", "500 ml", "500 ml", "01:45 PM", "Pending", "Dr. Lisa"), type: "IV Fluid" },
  { ...M("m24", "p124", 124, "Ibuprofen", "400 mg", "400 mg", "02:00 PM", "Pending", "Dr. Smith"), type: "Tablet" },
];

export const COMPLETED_TODAY_BASE = 36;

/* ---- Medication timeline on dashboard ("Ward Patient List" second card) ---- */
export const timeline = [
  { id: "t1", time: "09:00 Am", name: "Johnson", bed: 101, drug: "Paracetamol - 650 mg", status: "Given" },
  { id: "t2", time: "10:00 Am", name: "Sara williams", bed: 102, drug: "Insulin - 10 Units", status: "Pending" },
  { id: "t3", time: "10:00 Am", name: "David Brown", bed: 103, drug: "IV Fluid - Normal Saline", status: "Pending" },
  { id: "t4", time: "11:00 Am", name: "Emily Davis", bed: 104, drug: "Vitamins D - 1 Tap", status: "Upcoming" },
  { id: "t5", time: "12:00 Pm", name: "Sunil", bed: 105, drug: "Fluid - Normal Saline", status: "Upcoming" },
  { id: "t6", time: "01:00 Pm", name: "Arun", bed: 106, drug: "Paracetamol", status: "Upcoming" },
  { id: "t7", time: "02:00 Pm", name: "Karthick", bed: 107, drug: "Energy drinks", status: "Upcoming" },
];

export const shiftNotes = [
  { id: "n1", text: "Bed 3 patient pain reduced ." },
  { id: "n2", text: "Bed 7 medicines given ." },
  { id: "n3", text: "Bed 12 discharge process started ." },
  { id: "n4", text: "Doctor round completed at 10:30 Am ." },
  { id: "n5", text: "Bed 11 patient pain reduced ." },
  { id: "n6", text: "Bed 15 discharge process started ." },
  { id: "n7", text: "Bed 8 patient pain reduced ." },
];

export const alerts = [
  { id: "a1", text: "Bed 06 : Low Oxygen Level .", resolved: false, critical: true },
  { id: "a2", text: "Bed 12 : High fever .", resolved: false, critical: false },
  { id: "a3", text: "Bed 13 : High Pressure .", resolved: false, critical: false },
  { id: "a4", text: "Bed 19 : Low Oxygen Level .", resolved: false, critical: true },
  { id: "a5", text: "Bed 01 : High Fever .", resolved: false, critical: false },
  { id: "a6", text: "Bed 13 : High Pressure .", resolved: false, critical: false },
];

export const tasks = [
  { id: "k1", text: "Check Bp for Bed 101", done: false },
  { id: "k2", text: "Administer Medicines - Bed 102", done: false },
  { id: "k3", text: "Updates Shift Notes", done: false },
  { id: "k4", text: "Check Room 204 Patients", done: false },
  { id: "k5", text: "Prepare Discharge Summary - Bed 12", done: false },
  { id: "k6", text: "Record Vitals - Bed 103 (Cardiac Ward)", done: false },
  { id: "k7", text: "Change Dressing - Bed 105 (Orthopedic Ward)", done: false },
  { id: "k8", text: "Insulin Dose Check - Bed 102 (Surgical Ward)", done: true },
  { id: "k9", text: "Post-delivery Care Round - Bed 104 (Maternity Ward)", done: false },
  { id: "k10", text: "Monitor Oxygen Level - Bed 110 (Cardiac Ward)", done: false },
  { id: "k11", text: "IV Fluid Change - Bed 107 (General Ward)", done: false },
  { id: "k12", text: "Blood Sugar Test - Bed 109 (Medical Ward)", done: false },
  { id: "k13", text: "Neuro Check - Bed 120 (Neuro Ward)", done: false },
  { id: "k14", text: "Assist Physiotherapy - Bed 117 (Orthopedic Ward)", done: true },
  { id: "k15", text: "Collect Lab Samples - Bed 114 (Cardiac Ward)", done: false },
  { id: "k16", text: "Nebulisation - Bed 118 (ICU-A)", done: false },
  { id: "k17", text: "Update Diet Chart - Bed 112 (Urology Ward)", done: false },
  { id: "k18", text: "Doctor Round Support - Bed 116 (ICU-A)", done: false },
  { id: "k19", text: "Check Drain Output - Bed 108 (Surgical Ward)", done: false },
  { id: "k20", text: "Hand Over Report to Evening Shift", done: false },
  { id: "k21", text: "Refill Medicine Trolley - General Ward", done: false },
  { id: "k22", text: "Verify Discharge Papers - Bed 111 (General Ward)", done: false },
  { id: "k23", text: "Pain Score Assessment - Bed 124 (Orthopedic Ward)", done: false },
  { id: "k24", text: "Head Injury Observation - Bed 122 (Neuro Ward)", done: false },
];

/* Bed Management: 18 Available, 24 Occupied, 4 Cleaning, 2 Reserved (48 beds) */
const bedStatuses = [
  ...Array(24).fill("Occupied"),
  ...Array(18).fill("Available"),
  ...Array(4).fill("Cleaning"),
  ...Array(2).fill("Reserved"),
];
export const beds = bedStatuses.map((status, i) => ({
  id: `b${i + 1}`,
  number: i + 1,
  status,
  patientId: status === "Occupied" && i < 24 ? patients[i]?.id ?? null : null,
}));

export const DIET_COLORS = {
  "Normal Diet": "#279b82",
  "Liquid Diet": "#3687c8",
  "Diabetic Diet": "#83bfe0",
  Fasting: "#e4b45e",
};
export const DIET_TYPES = Object.keys(DIET_COLORS);

/* Diet Distribution baseline shown in the reference donut (12 / 18 / 06 / 04).
   Changing a patient's diet moves one count from the old diet to the new one. */
export const DIET_BASELINE = { "Normal Diet": 12, "Liquid Diet": 18, "Diabetic Diet": 6, Fasting: 4 };
