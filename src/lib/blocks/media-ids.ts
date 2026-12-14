import type { PageBlock } from "@/db/schema";
import { blockDefinitions, isBlockType } from "./registry";

export function collectMediaIds(blocks: PageBlock[]): string[] {
  const ids = new Set<string>();
  for (const block of blocks) {
    if (!isBlockType(block.type)) continue;
    for (const field of blockDefinitions[block.type].fields) {
      const value = block.data[field.name];
      if (field.kind === "media" && typeof value === "string" && value !== "") {
        ids.add(value);
      }
      if (field.kind === "mediaList" && Array.isArray(value)) {
        for (const id of value) {
          if (typeof id === "string" && id !== "") ids.add(id);
        }
      }
    }
  }
  return [...ids];
}
