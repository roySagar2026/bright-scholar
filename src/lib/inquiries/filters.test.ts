import { describe, expect, it } from "vitest";
import { filtersToQuery, parseFilters } from "./filters";

describe("parseFilters", () => {
  it("defaults to no filters and page 1", () => {
    expect(parseFilters({})).toEqual({ status: undefined, type: undefined, q: undefined, page: 1 });
  });

  it("accepts valid values and trims the search", () => {
    expect(parseFilters({ status: "new", type: "admission", q: "  Anita ", page: "3" })).toEqual({
      status: "new",
      type: "admission",
      q: "Anita",
      page: 3,
    });
  });

  it("ignores invalid values instead of failing", () => {
    const result = parseFilters({ status: "hacked", type: "x", page: "-5" });
    expect(result.status).toBeUndefined();
    expect(result.type).toBeUndefined();
    expect(result.page).toBe(1);
  });

  it("turns an empty search into no search and uses the first of repeated params", () => {
    expect(parseFilters({ q: "   " }).q).toBeUndefined();
    expect(parseFilters({ status: ["resolved", "new"] }).status).toBe("resolved");
  });
});

describe("filtersToQuery", () => {
  const filters = parseFilters({ status: "contacted", q: "Demo", page: "2" });

  it("builds a query string and leaves out page 1", () => {
    expect(filtersToQuery(filters)).toBe("status=contacted&q=Demo&page=2");
    expect(filtersToQuery(filters, { page: 1 })).toBe("status=contacted&q=Demo");
  });

  it("applies overrides, including removing a filter", () => {
    expect(filtersToQuery(filters, { status: undefined, page: 1 })).toBe("q=Demo");
  });
});
