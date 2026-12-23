import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { Button } from "@/components/ui/button";
import { getNavigation, getSiteSettings } from "@/lib/site/settings";
import { BrandLogo } from "./brand-logo";
import { MobileNav } from "./mobile-nav";
import { NavLink } from "./nav-link";
import { ThemeToggle } from "./theme-toggle";

const linkClass =
  "hover:text-primary flex min-h-11 items-center gap-1 rounded-md px-2 text-sm font-semibold whitespace-nowrap xl:px-3";

export async function SiteHeader() {
  const [settings, nav] = await Promise.all([getSiteSettings(), getNavigation()]);

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-4 lg:h-20">
        <Link href="/" aria-label={`${settings.schoolName} home`} className="min-w-0 rounded-md">
          <BrandLogo settings={settings} priority />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {nav.header.map((item) => (
              <li key={item.id} className="group relative">
                <NavLink
                  href={item.href}
                  opensInNewTab={item.opensInNewTab}
                  matchPrefix={
                    item.children.length > 0 ? `/${item.href.split("/")[1] ?? ""}` : undefined
                  }
                  className={linkClass}
                  activeClassName="text-primary underline decoration-gold decoration-2 underline-offset-8"
                >
                  {item.label}
                  {item.children.length > 0 && <Icon icon={ChevronDown} size="sm" />}
                </NavLink>
                {item.children.length > 0 && (
                  <ul className="invisible absolute top-full left-0 min-w-56 rounded-xl border bg-popover p-2 opacity-0 shadow-lift transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                    {item.children.map((child) => (
                      <li key={child.id}>
                        <NavLink
                          href={child.href}
                          opensInNewTab={child.opensInNewTab}
                          className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium hover:bg-accent"
                          activeClassName="text-primary bg-accent"
                        >
                          {child.label}
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          {settings.darkModeEnabled && <ThemeToggle />}
          <Button
            asChild
            className="hidden bg-gold text-gold-foreground hover:bg-gold/90 sm:inline-flex"
          >
            <Link href="/admissions">Apply Now</Link>
          </Button>
          <MobileNav items={nav.header} schoolName={settings.schoolName} />
        </div>
      </div>
    </header>
  );
}
