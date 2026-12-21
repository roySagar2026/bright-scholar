"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function PublicError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="container-page section-y">
      <div role="alert" className="mx-auto max-w-2xl space-y-5 text-center">
        <h1 className="font-display text-headline font-extrabold text-primary">
          Sorry, something went wrong
        </h1>
        <p className="text-lg text-muted-foreground">
          We could not load this page. Please try again in a moment. If it keeps happening, contact
          the school office.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button type="button" size="lg" className="rounded-full px-7" onClick={reset}>
            Try again
          </Button>
          <Button asChild size="lg" variant="outline" className="rounded-full px-7">
            <Link href="/">Go to the home page</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
