import { notFound } from "next/navigation";
import { PageContent } from "@/components/blocks/page-content";
import { requireUser } from "@/lib/auth/guards";
import { getPageByKey } from "@/lib/pages/queries";

export const dynamic = "force-dynamic";
export const metadata = { title: "Draft preview", robots: { index: false, follow: false } };

export default async function PreviewPage({ params }: { params: Promise<{ key: string }> }) {
  await requireUser();
  const { key } = await params;
  if (!/^[a-z0-9-]+$/.test(key)) notFound();

  const page = await getPageByKey(key);
  if (!page) notFound();

  return (
    <>
      <div
        role="status"
        className="bg-gold px-4 py-2 text-center text-sm font-semibold text-gold-foreground"
      >
        Draft preview of &quot;{page.title}&quot;. Only signed-in staff can see this page.
      </div>
      <PageContent title={page.title} blocks={page.draftBlocks} />
    </>
  );
}
