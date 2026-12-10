import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const SIZES = { sm: 16, md: 20, lg: 24, xl: 32 } as const;

export type IconSize = keyof typeof SIZES;

interface IconProps {
  icon: LucideIcon;
  size?: IconSize;
  className?: string;
}

/** Decorative icon: always aria-hidden, one stroke width everywhere. */
export function Icon({ icon: Glyph, size = "md", className }: IconProps) {
  return (
    <Glyph
      aria-hidden="true"
      size={SIZES[size]}
      strokeWidth={1.75}
      className={cn("shrink-0", className)}
    />
  );
}
