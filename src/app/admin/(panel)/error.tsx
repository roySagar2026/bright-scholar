"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function PanelError({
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
    <div role="alert" className="space-y-4 rounded-xl border bg-card p-6 shadow-soft">
      <h1 className="font-display text-2xl font-bold">Something went wrong</h1>
      <p className="text-muted-foreground">
        This page could not be loaded. It is usually temporary, so please try again.
        {error.digest && <span className="block text-xs">Reference: {error.digest}</span>}
      </p>
      <Button type="button" onClick={reset}>
        Try again
      </Button>
    </div>
  );
}
