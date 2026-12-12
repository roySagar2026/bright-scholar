"use client";

import { ChevronDown, Menu } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/icon";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import type { NavNode } from "@/lib/site/types";
import { NavLink } from "./nav-link";

const itemClass = "hover:bg-accent flex min-h-11 items-center rounded-lg px-3 font-semibold";

export function MobileNav({ items, schoolName }: { items: NavNode[]; schoolName: string }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon" className="size-11 lg:hidden" aria-label="Open menu">
          <Icon icon={Menu} />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-80 overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="font-display">{schoolName}</SheetTitle>
        </SheetHeader>
        <nav aria-label="Mobile" className="px-4 pb-6">
          <ul className="space-y-1">
            {items.map((item) =>
              item.children.length > 0 ? (
                <li key={item.id}>
                  <details className="group">
                    <summary className={`${itemClass} cursor-pointer list-none justify-between`}>
                      {item.label}
                      <Icon
                        icon={ChevronDown}
                        size="sm"
                        className="transition group-open:rotate-180"
                      />
                    </summary>
                    <ul className="mt-1 ml-3 space-y-1 border-l pl-2">
                      {item.children.map((child) => (
                        <li key={child.id}>
                          <NavLink
                            href={child.href}
                            opensInNewTab={child.opensInNewTab}
                            onClick={close}
                            className={itemClass}
                            activeClassName="text-primary bg-accent"
                          >
                            {child.label}
                          </NavLink>
                        </li>
                      ))}
                    </ul>
                  </details>
                </li>
              ) : (
                <li key={item.id}>
                  <NavLink
                    href={item.href}
                    opensInNewTab={item.opensInNewTab}
                    onClick={close}
                    className={itemClass}
                    activeClassName="text-primary bg-accent"
                  >
                    {item.label}
                  </NavLink>
                </li>
              ),
            )}
          </ul>
          <Button asChild className="mt-6 w-full bg-gold text-gold-foreground hover:bg-gold/90">
            <Link href="/admissions" onClick={close}>
              Apply Now
            </Link>
          </Button>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
