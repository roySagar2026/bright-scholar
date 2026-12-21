import Link from "next/link";
import type { ReactNode } from "react";
import { requireUser } from "@/lib/auth/guards";
import { getSchoolFacts } from "@/lib/jsonld/page-graph";

export const metadata = { title: "Local listings guide" };

const external = { target: "_blank", rel: "noopener noreferrer" } as const;

function Step({ number, title, children }: { number: number; title: string; children: ReactNode }) {
  return (
    <li className="flex gap-4 rounded-xl border bg-card p-4 shadow-soft sm:p-6">
      <span
        aria-hidden="true"
        className="grid size-10 shrink-0 place-items-center rounded-full bg-gold font-display text-lg font-extrabold text-gold-foreground"
      >
        {number}
      </span>
      <div className="min-w-0 flex-1 space-y-2">
        <h2 className="font-display text-xl font-bold">{title}</h2>
        <div className="space-y-2 text-sm leading-relaxed [&_a]:text-primary [&_a]:underline [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5">
          {children}
        </div>
      </div>
    </li>
  );
}

export default async function LocalSeoPage() {
  await requireUser();
  const facts = await getSchoolFacts();
  const address = [facts.streetAddress, facts.locality, facts.region, facts.postalCode]
    .filter(Boolean)
    .join(", ");

  const nap = [
    ["Name", facts.schoolName],
    ["Address", address ? `${address}, India` : "Not set yet (add it in Site settings)"],
    ["Phone", facts.telephone ?? "Not set yet (set the Call number in Site settings)"],
    ["Email", facts.email ?? "Not set yet (add it in Site settings)"],
    ["Website", facts.siteUrl.replace(/\/$/, "")],
  ] as const;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-headline font-bold">Local listings guide</h1>
        <p className="text-muted-foreground">
          Most parents find a school by searching &quot;school near me&quot; or by looking at Google
          Maps. These steps put the school there. Website screens change from time to time, so the
          buttons may look a little different.
        </p>
      </header>

      <section
        className="space-y-3 rounded-xl border bg-secondary/60 p-4 sm:p-6"
        aria-labelledby="nap"
      >
        <h2 id="nap" className="font-display text-xl font-bold">
          Your details, exactly as the website shows them
        </h2>
        <p className="text-sm">
          Use these <strong>exact</strong> words and numbers on every listing. Search engines
          compare them, and small differences (such as &quot;Rd&quot; and &quot;Road&quot;) weaken
          trust. Click a block to select it, then copy.
        </p>
        <dl className="grid gap-3 sm:grid-cols-2">
          {nap.map(([label, value]) => (
            <div key={label} className="rounded-lg border bg-card p-3">
              <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                {label}
              </dt>
              <dd className="mt-0.5 break-words select-all">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="text-sm">
          To change any of these, edit{" "}
          <Link href="/admin/settings" className="text-primary underline">
            Site settings
          </Link>
          . The website, the Key facts page and the search-engine data all update together.
        </p>
      </section>

      <ol className="space-y-4">
        <Step number={1} title="Create and verify your Google Business Profile">
          <ul>
            <li>
              Go to{" "}
              <a href="https://business.google.com/" {...external}>
                business.google.com
              </a>
              , sign in with a Google account the school will keep long-term, and add the school.
            </li>
            <li>
              Enter the name, address, phone and website exactly as shown above. Pin the right spot
              on the map.
            </li>
            <li>
              Choose the closest category, such as a primary school, nursery school or preschool.
            </li>
            <li>
              Add opening hours, then follow Google&apos;s verification (this can be a video, a
              phone call or a postcard, and may take a few days).
            </li>
            <li>
              When your profile is live, copy its link and paste it into{" "}
              <Link href="/admin/settings">Site settings</Link> under &quot;Google Business Profile
              link&quot;. The website then tells search engines it is the same school.
            </li>
          </ul>
        </Step>

        <Step number={2} title="Make the profile look alive">
          <ul>
            <li>
              Upload the logo, a cover photo and 10 or more real photos of classrooms, the
              playground and events (from your <Link href="/admin/media">Media library</Link>).
            </li>
            <li>Post a short update whenever you publish a notice or an admission date.</li>
            <li>
              Add your admission link ({facts.siteUrl.replace(/\/$/, "")}/admissions) as the
              appointment or enquiry link, if offered.
            </li>
          </ul>
        </Step>

        <Step number={3} title="Collect honest reviews">
          <ul>
            <li>
              Ask parents who are happy to leave a Google review, in person or by sharing your
              profile&apos;s review link.
            </li>
            <li>Reply politely to every review, good or bad.</li>
            <li>
              Never pay for reviews, write your own, or offer rewards. Google removes them, and the
              profile can be penalised.
            </li>
            <li>
              This website does not add review stars to search results, because Google ignores a
              business&apos;s own review markup. Real reviews on Google Maps are what count.
            </li>
          </ul>
        </Step>

        <Step number={4} title="Add the school to other listings (citations)">
          <p>Use the same name, address and phone on each. Free places to start:</p>
          <ul>
            <li>
              <a href="https://www.bingplaces.com/" {...external}>
                Bing Places for Business
              </a>
              , which also feeds some AI assistants
            </li>
            <li>
              <a href="https://businessconnect.apple.com/" {...external}>
                Apple Business Connect
              </a>
              , for Apple Maps and Siri
            </li>
            <li>
              A Facebook page and an Instagram profile, linked from{" "}
              <Link href="/admin/settings">Site settings</Link>
            </li>
            <li>
              Indian local directories such as{" "}
              <a href="https://www.justdial.com/" {...external}>
                Justdial
              </a>{" "}
              and{" "}
              <a href="https://www.sulekha.com/" {...external}>
                Sulekha
              </a>
            </li>
          </ul>
          <p>
            Keep a simple list of where the school is listed, so you can update everything together
            if the phone number ever changes.
          </p>
        </Step>

        <Step number={5} title="After the website goes live">
          <ul>
            <li>
              Add the site to Google Search Console and Bing Webmaster Tools, and submit{" "}
              <code>{facts.siteUrl.replace(/\/$/, "")}/sitemap.xml</code>.
            </li>
            <li>
              Check the <Link href="/admin/seo">SEO overview</Link> for gaps in business details.
            </li>
            <li>
              Review <Link href="/admin/ai-crawlers">AI crawlers</Link> once, so you are happy with
              who may read the site.
            </li>
          </ul>
        </Step>
      </ol>
    </div>
  );
}
