import { QuickContact } from "@/components/quick-contact/quick-contact";
import { getSiteSettings } from "@/lib/site/settings";
import { QuickContactFromSettings } from "@/components/quick-contact/quick-contact-from-settings";

export default async function HomePage() {
  const settings = await getSiteSettings();

  return (
    <section className="container-page space-y-8 section-y">
      <div>
        <h1 className="font-display text-display font-extrabold text-primary">
          {settings.schoolName}
        </h1>
        {settings.tagline && (
          <p className="mt-4 text-xl text-muted-foreground">{settings.tagline}</p>
        )}
      </div>
      <p className="max-w-xl text-muted-foreground">
        The home page sections are built in Step 13. Below is the inline Quick Contact row, which
        will also be available as a section block.
      </p>
      <QuickContactFromSettings variant="inline" />
    </section>
  );
}
