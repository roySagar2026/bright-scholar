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

  return (
    <span className="flex min-w-0 items-center gap-2">
      {first ? (
        <>
          <Image
            src={first.url}
            alt=""
            width={first.width ?? 200}
            height={first.height ?? 56}
            priority={priority}
            className={cn("h-10 w-auto shrink-0 lg:h-12", second && "dark:hidden")}
          />
          {second && (
            <Image
              src={second.url}
              alt=""
              width={second.width ?? 200}
              height={second.height ?? 56}
              className="hidden h-10 w-auto shrink-0 lg:h-12 dark:block"
            />
          )}
        </>
      ) : (
        <Icon icon={GraduationCap} size="xl" className="shrink-0 text-gold" />
      )}
      <span className="max-w-48 font-display text-sm leading-tight font-extrabold text-primary sm:max-w-56 sm:text-base">
        {settings.schoolName}
      </span>
    </span>
  );
}
