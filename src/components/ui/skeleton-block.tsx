import { cn } from "@/lib/utils";

/** A grey placeholder shape. It pulses only for visitors who haven't asked for reduced motion. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("rounded-lg bg-muted motion-safe:animate-pulse", className)}
    />
  );
}
