import { getSiteSettings } from "@/lib/site/settings";

export default async function HomePage() {
  const settings = await getSiteSettings();

  return (
    <section className="container-page section-y">
      <h1 className="font-display text-display font-extrabold text-primary">
        {settings.schoolName}
      </h1>
      {settings.tagline && <p className="mt-4 text-xl text-muted-foreground">{settings.tagline}</p>}
      <p className="mt-8 max-w-xl text-muted-foreground">
        The home page sections are built in Step 13. The top bar, header and footer on this page are
        already driven by Site Settings in the admin.
      </p>
    </section>
  );
}
