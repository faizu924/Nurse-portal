// Resolves avatar images bundled in src/assets/avatars
const files = import.meta.glob("../assets/avatars/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});

export const avatarFor = (gender, n) => {
  const key = `../assets/avatars/avatar-${gender === "F" ? "female" : "male"}-${String(
    ((n - 1) % 12) + 1
  ).padStart(2, "0")}.webp`;
  return files[key];
};
