export const ICON_NAMES = [
  "GraduationCap",
  "ShieldCheck",
  "Users",
  "Star",
  "Handshake",
  "BookOpen",
  "School",
  "Monitor",
  "FlaskConical",
  "Library",
  "Volleyball",
  "Cctv",
  "Bus",
  "Heart",
  "Sparkles",
  "Trophy",
  "Palette",
  "Music",
  "Apple",
  "Smile",
] as const;

export type IconName = (typeof ICON_NAMES)[number];

export const ICON_OPTIONS = ICON_NAMES.map((name) => ({
  value: name,
  label: name.replace(/([a-z])([A-Z])/g, "$1 $2"),
}));
