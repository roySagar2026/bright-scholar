import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  heading: string;
  intro?: string;
  align?: "left" | "center";
}

export function SectionHeading({ eyebrow, heading, intro, align = "center" }: SectionHeadingProps) {
  return (
    <header
      className={cn("mb-10 max-w-2xl space-y-3", align === "center" && "mx-auto text-center")}
    >
      {eyebrow && (
        <p
          className={cn(
            "flex items-center gap-3 text-sm font-semibold tracking-wide text-teal uppercase",
            align === "center" && "justify-center",
          )}
        >
          <span aria-hidden="true" className="h-0.5 w-8 bg-teal" />
          {eyebrow}
          {align === "center" && <span aria-hidden="true" className="h-0.5 w-8 bg-teal" />}
        </p>
      )}
      <h2 className="font-display text-headline font-extrabold text-primary">{heading}</h2>
      {intro && <p className="text-lg text-muted-foreground">{intro}</p>}
    </header>
  );
}
