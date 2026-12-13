import type { ReactNode } from "react";
import type { PageBlock } from "@/db/schema";
import { blockDefinitions, isBlockType } from "@/lib/blocks/registry";
import { QuickContactRowBlock } from "./quick-contact-row-block";
import { RichTextBlock } from "./rich-text-block";

function renderBlock(block: PageBlock): ReactNode {
  if (!isBlockType(block.type)) return null;

  switch (block.type) {
    case "richText": {
      const parsed = blockDefinitions.richText.schema.safeParse(block.data);
      return parsed.success ? <RichTextBlock key={block.id} data={parsed.data} /> : null;
    }
    case "quickContactRow": {
      const parsed = blockDefinitions.quickContactRow.schema.safeParse(block.data);
      return parsed.success ? <QuickContactRowBlock key={block.id} data={parsed.data} /> : null;
    }
  }
}

export function RenderBlocks({ blocks }: { blocks: PageBlock[] }) {
  return (
    <>
      {blocks
        .filter((block) => block.visible)
        .map((block) => {
          const element = renderBlock(block);
          if (element === null)
            console.warn(`Skipped section ${block.id} (${block.type}): invalid or unknown`);
          return element;
        })}
    </>
  );
}
