import type { PageBlock } from "@/db/schema";
import { formatDateIst } from "@/lib/format";
import { RenderBlocks } from "./render-blocks";

interface PageContentProps {
  title: string;
  blocks: PageBlock[];
  updatedAt?: Date | null;
}

export function PageContent({ title, blocks, updatedAt }: PageContentProps) {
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
      {updatedAt && visible.length > 0 && (
        <div className="border-t">
          <p className="container-page py-6 text-sm text-muted-foreground">
            Last updated: <time dateTime={updatedAt.toISOString()}>{formatDateIst(updatedAt)}</time>
          </p>
        </div>
      )}
    </>
  );
}
