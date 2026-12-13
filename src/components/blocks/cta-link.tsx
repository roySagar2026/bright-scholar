import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Variant = "gold" | "primary" | "outline-light";

const STYLES: Record<Variant, string> = {
  gold: "bg-gold text-gold-foreground hover:bg-gold/90",
  primary: "bg-primary text-primary-foreground hover:bg-primary/90",
  "outline-light": "border-white/70 bg-transparent text-white hover:bg-white/10 hover:text-white",
};

interface CtaLinkProps {
  href: string;
  label: string;
  variant?: Variant;
  className?: string;
}

export function CtaLink({ href, label, variant = "primary", className }: CtaLinkProps) {
  if (!href || !label) return null;
  const external = /^https:\/\//i.test(href);

  return (
    <Button
      asChild
      size="lg"
      variant={variant === "outline-light" ? "outline" : "default"}
      className={cn("rounded-full px-7 font-semibold", STYLES[variant], className)}
    >
      {external ? (
        <a href={href} target="_blank" rel="noopener noreferrer">
          {label}
        </a>
      ) : (
        <Link href={href}>{label}</Link>
      )}
    </Button>
  );
}
