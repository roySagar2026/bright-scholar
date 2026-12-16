import { describe, expect, it } from "vitest";
import { CSV_HEADERS, escapeCsvCell, type InquiryExportRow, inquiryToCsvRow, toCsv } from "./csv";

describe("escapeCsvCell", () => {
  it("leaves plain text alone", () => {
    expect(escapeCsvCell("Demo Student")).toBe("Demo Student");
  });

  it("quotes cells with commas, quotes and line breaks", () => {
    expect(escapeCsvCell("Road 1, Cooch Behar")).toBe('"Road 1, Cooch Behar"');
    expect(escapeCsvCell('He said "hi"')).toBe('"He said ""hi"""');
    expect(escapeCsvCell("line 1\nline 2")).toBe('"line 1\nline 2"');
  });

  it("defuses spreadsheet formulas", () => {
    expect(escapeCsvCell('=HYPERLINK("http://evil.test")')).toBe(
      `"'=HYPERLINK(""http://evil.test"")"`,
    );
    expect(escapeCsvCell("+91 98765")).toBe("'+91 98765");
    expect(escapeCsvCell("-1+1")).toBe("'-1+1");
    expect(escapeCsvCell("@SUM(A1)")).toBe("'@SUM(A1)");
  });

  it("does not touch numbers and dates that merely contain a dash", () => {
    expect(escapeCsvCell("2022-01-15")).toBe("2022-01-15");
  });
});

describe("toCsv", () => {
  it("starts with a byte order mark and uses Windows line endings", () => {
    const csv = toCsv([
      ["a", "b"],
      ["c", "d"],
    ]);
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toBe("\uFEFFa,b\r\nc,d\r\n");
  });
});

describe("inquiryToCsvRow", () => {
  const row: InquiryExportRow = {
    id: "3f9a1c22-0000-4000-8000-000000000000",
    createdAt: new Date("2026-12-16T08:30:00Z"),
    type: "admission",
    status: "new",
    name: "Demo Parent",
    email: "parent@example.com",
    phone: "9876543210",
    classApplying: "Nursery",
    message: null,
    notes: "Called once",
    payload: {
      student: { name: "Demo Student", dateOfBirth: "2022-01-15", gender: "female" },
      guardian: {
        name: "Demo Parent",
        relationship: "mother",
        phone: "9876543210",
        address: "Demo Road",
      },
      education: { classApplying: "Nursery", session: "2027-28", heardFrom: "friends_family" },
    },
  };

  it("has one value for every header", () => {
    expect(inquiryToCsvRow(row)).toHaveLength(CSV_HEADERS.length);
  });

  it("fills the fields with readable labels", () => {
    const values = inquiryToCsvRow(row);
    expect(values[0]).toBe("BS-3F9A1C");
    expect(values).toContain("Demo Student");
    expect(values).toContain("Female");
    expect(values).toContain("Mother");
    expect(values).toContain("Friends or family");
    expect(values).toContain("Called once");
    expect(values[1]).toBe("2026-12-16 14:00:00");
  });

  it("handles rows without an admission payload", () => {
    const values = inquiryToCsvRow({ ...row, type: "contact", payload: {} });
    expect(values).toHaveLength(CSV_HEADERS.length);
    expect(values[4]).toBe("");
  });
});
