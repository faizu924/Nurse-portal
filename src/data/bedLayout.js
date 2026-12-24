/* Presentation-only layout for the Bed Management page. The bed records themselves (status, patient)
   are unchanged; this file only groups bed numbers into floors / units and gives each bed a type. */
export const BED_UNITS = [
  { key: "u1", floor: "First Floor", unit: "ICU-A Bay 1", from: 1, to: 12 },
  { key: "u2", floor: "First Floor", unit: "ICU-A Bay 2", from: 13, to: 24 },
  { key: "u3", floor: "Second Floor", unit: "ICU-A Bay 3", from: 25, to: 36 },
  { key: "u4", floor: "Second Floor", unit: "ICU-A Bay 4", from: 37, to: 48 },
];

export const BED_TYPES = ["ICU Bed", "Ventilator Bed", "Isolation Bed"];

/* Within every bay: 6 ICU beds, 4 ventilator beds, 2 isolation beds. */
export const bedTypeOf = (number) => {
  const i = (number - 1) % 12;
  return i < 6 ? "ICU Bed" : i < 10 ? "Ventilator Bed" : "Isolation Bed";
};

export const FLOORS = [...new Set(BED_UNITS.map((u) => u.floor))];