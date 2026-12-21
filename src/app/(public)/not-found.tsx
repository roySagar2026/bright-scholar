import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Page not found", robots: { index: false, follow: false } };

export default function NotFound() {
  return (
    <section className="container-page section-y">
      <div className="mx-auto max-w-2xl space-y-6 text-center">
        <p className="font-display text-7xl font-extrabold text-primary">404</p>
        <h1 className="font-display text-headline font-extrabold text-primary">
          We can&apos;t find that page
        </h1>
        <p className="text-lg text-muted-foreground">
          The page may have moved, or the link may be mistyped. Here are some places to start:
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" className="rounded-full px-7">
            <Link href="/">Go to the home page</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="rounded-full px-7">
            <Link href="/admissions">Admissions</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="rounded-full px-7">
            <Link href="/contact">Contact us</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
