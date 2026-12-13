import type { PageBlock } from "@/db/schema";
import { RenderBlocks } from "./render-blocks";

export function PageContent({ title, blocks }: { title: string; blocks: PageBlock[] }) {
  const visible = blocks.filter((block) => block.visible);
  const hasHero = visible.some((block) => block.type === "hero");

  return (
    <>
      {!hasHero && (
        <div className="border-b bg-secondary/60">
          <div className="container-page py-10 lg:py-14">
            <h1 className="font-display text-headline font-extrabold text-primary">{title}</h1>
          </div>
        </div>
      )}
      <RenderBlocks blocks={visible} />
      {visible.length === 0 && (
        <p className="container-page section-y text-muted-foreground">
          This page is being updated. Please check back soon.
        </p>
      )}
    </>
  );
}
