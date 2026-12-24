/* Presentation-only helper. Patient records keep their original `ward` value. */
export const fullWard = (ward) => (ward === "ICU-A" ? "ICU Ward" : ward || "—");
