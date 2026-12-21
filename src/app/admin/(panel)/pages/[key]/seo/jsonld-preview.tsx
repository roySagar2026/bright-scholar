export function JsonLdPreview({ data }: { data: unknown }) {
  return (
    <section className="space-y-3 rounded-xl border bg-card p-4 shadow-soft sm:p-6">
      <h2 className="font-display text-xl font-bold">Structured data (JSON-LD)</h2>
      <p className="text-sm text-muted-foreground">
        This is the hidden code added to the live page so search engines and AI tools can read your
        school&apos;s name, address, contact details and page facts. It is built automatically from
        your admin data, and shows the live (published) version of this page.
      </p>
      <details>
        <summary className="min-h-11 cursor-pointer py-2 font-semibold">Show the code</summary>
        <pre className="mt-3 max-h-96 overflow-auto rounded-lg bg-muted p-4 text-xs">
          <code>{JSON.stringify(data, null, 2)}</code>
        </pre>
      </details>
      <p className="text-sm">
        After launch, check any live page with the{" "}
        <a
          href="https://validator.schema.org/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary underline"
        >
          Schema Markup Validator
        </a>{" "}
        or Google&apos;s{" "}
        <a
          href="https://search.google.com/test/rich-results"
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary underline"
        >
          Rich Results Test
        </a>
        .
      </p>
    </section>
  );
}
