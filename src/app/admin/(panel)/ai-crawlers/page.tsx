import { requireRole } from "@/lib/auth/guards";
import { getBlockedBots } from "@/lib/seo/queries";
import { AiCrawlersForm } from "./ai-crawlers-form";

export const metadata = { title: "AI crawlers" };

export default async function AiCrawlersPage() {
  await requireRole("admin");
  const blocked = await getBlockedBots();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-headline font-bold">AI crawlers</h1>
        <p className="text-muted-foreground">
          Choose which AI tools may read the public pages. Your choices are written to the
          site&apos;s{" "}
          <a
            href="/robots.txt"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline"
          >
            robots.txt
          </a>
          .
        </p>
      </header>

      <div className="space-y-2 rounded-xl border bg-secondary/60 p-4 text-sm">
        <p>
          <strong>Good to know.</strong> robots.txt is a polite request that well-behaved crawlers
          follow. It is not a lock, and some tools that fetch a page on a person&apos;s request may
          ignore it.
        </p>
        <p>
          The rules only apply on the live website. Test and staging sites always ask every crawler
          to stay away, so customers testing the site never end up in search results.
        </p>
      </div>

      <AiCrawlersForm initialBlocked={blocked} />
    </div>
  );
}
