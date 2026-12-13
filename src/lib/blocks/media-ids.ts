import type { PageBlock } from "@/db/schema";
import { blockDefinitions, isBlockType } from "./registry";

export function collectMediaIds(blocks: PageBlock[]): string[] {
  const ids = new Set<string>();
  for (const block of blocks) {
    if (!isBlockType(block.type)) continue;
    for (const field of blockDefinitions[block.type].fields) {
      if (field.kind !== "media") continue;
      const value = block.data[field.name];
      if (typeof value === "string" && value !== "") ids.add(value);
    }
  }
  return [...ids];
}
