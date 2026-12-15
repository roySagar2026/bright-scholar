import { describe, expect, it } from "vitest";
import { type FeeLine, formatInr, headlineFee, summarizeFees } from "./fees";

const line = (patch: Partial<FeeLine>): FeeLine => ({
  category: "other",
  label: "Item",
  amountInr: 0,
  frequency: "one_time",
  isOptional: false,
  note: null,
  ...patch,
});

const lines: FeeLine[] = [
  line({ category: "admission", label: "Admission fee", amountInr: 5000 }),
  line({ category: "tuition", label: "Tuition fee", amountInr: 2000, frequency: "monthly" }),
  line({ category: "activity", label: "Annual charges", amountInr: 3000, frequency: "annual" }),
  line({ category: "uniform", label: "Uniform set", amountInr: 2500 }),
  line({ category: "lab", label: "Lab fee", amountInr: 300, frequency: "quarterly" }),
  line({
    category: "transport",
    label: "School bus",
    amountInr: 1200,
    frequency: "monthly",
    isOptional: true,
  }),
];

describe("summarizeFees", () => {
  it("totals required fees by how often they are paid", () => {
    const summary = summarizeFees(lines);
    expect(summary.oneTime).toBe(7500);
    expect(summary.monthly).toBe(2000);
    expect(summary.quarterly).toBe(300);
    expect(summary.annual).toBe(3000);
  });

  it("estimates the first year without optional items", () => {
    expect(summarizeFees(lines).firstYear).toBe(7500 + 3000 + 2000 * 12 + 300 * 4);
  });

  it("keeps optional items out of the totals", () => {
    const summary = summarizeFees(lines);
    expect(summary.optional.map((item) => item.label)).toEqual(["School bus"]);
    expect(summary.required.some((item) => item.isOptional)).toBe(false);
  });

  it("handles no fees", () => {
    expect(summarizeFees([]).firstYear).toBe(0);
  });
});

describe("headlineFee", () => {
  it("finds the monthly tuition line", () => {
    expect(headlineFee(lines)?.amountInr).toBe(2000);
  });

  it("returns null when there is no monthly tuition", () => {
    expect(headlineFee([line({ category: "admission", amountInr: 5000 })])).toBeNull();
  });
});

describe("formatInr", () => {
  it("formats rupees with Indian digit grouping", () => {
    expect(formatInr(5000)).toContain("5,000");
    expect(formatInr(5000)).toContain("₹");
    expect(formatInr(125000)).toContain("1,25,000");
  });
});
