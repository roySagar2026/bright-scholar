import { GraduationCap } from "lucide-react";
import Image from "next/image";
import { Icon } from "@/components/icon";
import type { SiteSettings } from "@/lib/site/types";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  settings: Pick<SiteSettings, "schoolName" | "logoLight" | "logoDark">;
  priority?: boolean;
}

export function BrandLogo({ settings, priority = false }: BrandLogoProps) {
  const first = settings.logoLight ?? settings.logoDark;
  const second = settings.logoLight && settings.logoDark ? settings.logoDark : null;

  if (!first) {
    return (
      <span className="flex items-center gap-2 font-display text-xl font-extrabold text-primary lg:text-2xl">
        <Icon icon={GraduationCap} size="xl" className="text-gold" />
        {settings.schoolName}
      </span>
    );
  }

  return (
    <span className="flex items-center">
      <Image
        src={first.url}
        alt={first.alt}
        width={first.width ?? 200}
        height={first.height ?? 56}
        priority={priority}
        className={cn("h-10 w-auto lg:h-12", second && "dark:hidden")}
      />
      {second && (
        <Image
          src={second.url}
          alt={second.alt}
          width={second.width ?? 200}
          height={second.height ?? 56}
          className="hidden h-10 w-auto lg:h-12 dark:block"
        />
      )}
    </span>
  );
}
