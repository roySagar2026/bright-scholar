import { describe, expect, it } from "vitest";
import { type NavRow, rowsToTree } from "./tree";

const row = (patch: Partial<NavRow> & Pick<NavRow, "id" | "label">): NavRow => ({
  parentId: null,
  href: "/",
  position: 0,
  isVisible: true,
  opensInNewTab: false,
  ...patch,
});

describe("rowsToTree", () => {
  it("orders items by position and nests children under their parent", () => {
    const tree = rowsToTree([
      row({ id: "c2", label: "Syllabus", parentId: "a", position: 1 }),
      row({ id: "b", label: "Admissions", position: 2 }),
      row({ id: "c1", label: "Course", parentId: "a", position: 0 }),
      row({ id: "a", label: "Academics", position: 1 }),
      row({ id: "h", label: "Home", position: 0 }),
    ]);

    expect(tree.map((item) => item.label)).toEqual(["Home", "Academics", "Admissions"]);
    expect(tree[1]?.children.map((child) => child.label)).toEqual(["Course", "Syllabus"]);
    expect(tree[0]?.children).toEqual([]);
  });

  it("drops children whose parent is missing", () => {
    const tree = rowsToTree([row({ id: "x", label: "Orphan", parentId: "gone" })]);
    expect(tree).toEqual([]);
  });
});
