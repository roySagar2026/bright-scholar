import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { SocialIcon } from "@/components/social-icon";
import { toTelDigits } from "@/lib/site/format";
import { getNavigation, getSiteSettings } from "@/lib/site/settings";
import { SOCIAL_LABELS, type SocialPlatform } from "@/lib/site/social";
import { BrandLogo } from "./brand-logo";

export async function SiteFooter() {
  const [settings, nav] = await Promise.all([getSiteSettings(), getNavigation()]);
  const year = new Date().getFullYear();

  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container-page grid gap-10 section-y md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1.5fr]">
        <div className="space-y-4">
          <div className="inline-block rounded-xl bg-white p-3">
            <BrandLogo settings={settings} />
          </div>
          {settings.tagline && (
            <p className="font-display text-lg font-bold text-gold">{settings.tagline}</p>
          )}
          {settings.footerText && (
            <p className="max-w-sm text-sm opacity-90">{settings.footerText}</p>
          )}
        </div>

        {nav.footer.length > 0 && (
          <nav aria-label="Footer">
            <h2 className="mb-3 font-display text-lg font-bold">Quick links</h2>
            <ul>
              {nav.footer.map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-11 items-center text-sm hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <div className="space-y-3 text-sm">
          <h2 className="font-display text-lg font-bold">Contact us</h2>
          {settings.address && (
            <p className="flex gap-2">
              <Icon icon={MapPin} className="mt-0.5 text-gold" />
              <span>{settings.address}</span>
            </p>
          )}
          {settings.phones.map((phone) => (
            <p key={phone} className="flex gap-2">
              <Icon icon={Phone} className="mt-0.5 text-gold" />
              <a
                href={`tel:${toTelDigits(phone)}`}
                className="inline-flex min-h-11 items-center hover:underline"
              >
                {phone}
              </a>
            </p>
          ))}
          {settings.emails.map((email) => (
            <p key={email} className="flex gap-2">
              <Icon icon={Mail} className="mt-0.5 text-gold" />
              <a
                href={`mailto:${email}`}
                className="inline-flex min-h-11 items-center break-all hover:underline"
              >
                {email}
              </a>
            </p>
          ))}
          {settings.socialLinks.length > 0 && (
            <ul className="flex pt-2">
              {settings.socialLinks.map((link) => (
                <li key={link.platform}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={SOCIAL_LABELS[link.platform as SocialPlatform] ?? link.platform}
                    className="inline-flex size-11 items-center justify-center hover:text-gold"
                  >
                    <SocialIcon platform={link.platform} />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="border-t border-white/15">
        <p className="container-page py-4 text-xs opacity-80">
          &copy; {year} {settings.schoolName}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
