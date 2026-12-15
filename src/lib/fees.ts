export type FeeFrequency = "one_time" | "monthly" | "quarterly" | "annual";
export type FeeCategory =
  "admission" | "tuition" | "uniform" | "lab" | "transport" | "activity" | "other";

export interface FeeLine {
  category: FeeCategory;
  label: string;
  amountInr: number;
  frequency: FeeFrequency;
  isOptional: boolean;
  note: string | null;
}

export const FEE_FREQUENCIES: FeeFrequency[] = ["one_time", "monthly", "quarterly", "annual"];
export const FEE_CATEGORIES: FeeCategory[] = [
  "admission",
  "tuition",
  "uniform",
  "lab",
  "transport",
  "activity",
  "other",
];

export const FREQUENCY_LABELS: Record<FeeFrequency, string> = {
  one_time: "One time",
  monthly: "Per month",
  quarterly: "Per quarter",
  annual: "Per year",
};

export const CATEGORY_LABELS: Record<FeeCategory, string> = {
  admission: "Admission",
  tuition: "Tuition",
  uniform: "Uniform",
  lab: "Lab",
  transport: "Transport (bus)",
  activity: "Activities",
  other: "Other",
};

export function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export interface FeeSummary {
  oneTime: number;
  monthly: number;
  quarterly: number;
  annual: number;
  firstYear: number;
  required: FeeLine[];
  optional: FeeLine[];
}

const sumBy = (lines: FeeLine[], frequency: FeeFrequency) =>
  lines
    .filter((line) => line.frequency === frequency)
    .reduce((total, line) => total + line.amountInr, 0);

/** Optional items (such as the bus) are listed separately and never counted in totals. */
export function summarizeFees(lines: FeeLine[]): FeeSummary {
  const required = lines.filter((line) => !line.isOptional);
  const optional = lines.filter((line) => line.isOptional);
  const oneTime = sumBy(required, "one_time");
  const monthly = sumBy(required, "monthly");
  const quarterly = sumBy(required, "quarterly");
  const annual = sumBy(required, "annual");
  return {
    oneTime,
    monthly,
    quarterly,
    annual,
    firstYear: oneTime + annual + monthly * 12 + quarterly * 4,
    required,
    optional,
  };
}

export function headlineFee(lines: FeeLine[]): FeeLine | null {
  return (
    lines.find(
      (line) => !line.isOptional && line.category === "tuition" && line.frequency === "monthly",
    ) ?? null
  );
}
