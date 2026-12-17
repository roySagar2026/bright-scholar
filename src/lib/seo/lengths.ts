export type LengthState = "empty" | "short" | "good" | "long";

export const TITLE_LIMITS = { min: 30, max: 60 } as const;
export const DESCRIPTION_LIMITS = { min: 70, max: 160 } as const;

export function lengthState(length: number, limits: { min: number; max: number }): LengthState {
  if (length === 0) return "empty";
  if (length < limits.min) return "short";
  if (length > limits.max) return "long";
  return "good";
}
