import { Info, Mail, MapPin, Phone } from "lucide-react";
import { Icon } from "@/components/icon";
import { SocialIcon } from "@/components/social-icon";
import { SOCIAL_LABELS, type SocialPlatform } from "@/lib/site/social";
import { resolveTopBarHref } from "@/lib/site/format";
import { getSiteSettings } from "@/lib/site/settings";
import { cn } from "@/lib/utils";

const ICONS = { address: MapPin, phone: Phone, email: Mail, custom: Info } as const;

export async function TopBar() {
  const settings = await getSiteSettings();
  if (settings.topBarItems.length === 0 && settings.socialLinks.length === 0) return null;

  return (
    <div className="bg-primary text-xs text-primary-foreground">
      <div className="container-page flex items-center justify-between gap-4">
        <ul className="flex flex-wrap items-center gap-x-5">
          {settings.topBarItems.map((item, index) => {
            const href = resolveTopBarHref(item);
            return (
              <li
                key={`${item.type}-${index}`}
                className={cn(
                  "flex min-h-11 items-center gap-1.5",
                  item.type === "address" && "hidden md:flex",
                )}
              >
                <Icon icon={ICONS[item.type]} size="sm" className="text-gold" />
                {href ? (
                  <a href={href} className="hover:underline">
                    {item.label}
                  </a>
                ) : (
                  <span>{item.label}</span>
                )}
              </li>
            );
          })}
        </ul>
        {settings.socialLinks.length > 0 && (
          <ul className="flex items-center">
            {settings.socialLinks.map((link) => (
              <li key={link.platform}>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={SOCIAL_LABELS[link.platform as SocialPlatform] ?? link.platform}
                  className="inline-flex size-11 items-center justify-center hover:text-gold"
                >
                  <SocialIcon platform={link.platform} size={15} />
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
