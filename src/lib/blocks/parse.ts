import { z } from "zod";
import type { PageBlock } from "@/db/schema";
import { blockDefinitions, isBlockType } from "./registry";

const MAX_BLOCKS = 40;

const wrapperSchema = z
  .array(
    z.object({
      id: z.uuid(),
      type: z.string(),
      visible: z.boolean(),
      data: z.record(z.string(), z.unknown()),
    }),
  )
  .max(MAX_BLOCKS, `A page can have at most ${MAX_BLOCKS} sections`);

export type ParseBlocksResult = { ok: true; blocks: PageBlock[] } | { ok: false; error: string };

export function parseBlocks(input: unknown): ParseBlocksResult {
  const wrapper = wrapperSchema.safeParse(input);
  if (!wrapper.success) {
    return {
      ok: false,
      error:
        wrapper.error.issues[0]?.message ?? "The page content is invalid. Reload and try again.",
    };
  }

  const blocks: PageBlock[] = [];
  for (const [index, block] of wrapper.data.entries()) {
    if (!isBlockType(block.type)) {
      return { ok: false, error: `Section ${index + 1} has an unknown type.` };
    }
    const definition = blockDefinitions[block.type];
    const parsed = definition.schema.safeParse(block.data);
    if (!parsed.success) {
      return {
        ok: false,
        error: `Section ${index + 1} (${definition.label}): ${parsed.error.issues[0]?.message ?? "invalid content"}`,
      };
    }
    blocks.push({
      id: block.id,
      type: block.type,
      visible: block.visible,
      data: parsed.data as Record<string, unknown>,
    });
  }
  return { ok: true, blocks };
}
