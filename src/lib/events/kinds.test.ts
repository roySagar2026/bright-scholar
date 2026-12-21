import { describe, expect, it } from "vitest";
import { eventKind } from "@/db/schema/enums";
import { EVENT_KIND_LABELS, EVENT_KINDS } from "./kinds";

describe("event kinds", () => {
  it("match the database enum", () => {
    expect([...eventKind.enumValues]).toEqual([...EVENT_KINDS]);
  });

  it("have a label for every kind", () => {
    for (const kind of EVENT_KINDS) expect(EVENT_KIND_LABELS[kind]).toBeTruthy();
  });
});
