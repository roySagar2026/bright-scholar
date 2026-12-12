"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface NavLinkProps {
  href: string;
  children: ReactNode;
  className?: string;
  activeClassName?: string;
  matchPrefix?: string;
  opensInNewTab?: boolean;
  onClick?: () => void;
}

export function NavLink({
  href,
  children,
  className,
  activeClassName,
  matchPrefix,
  opensInNewTab,
  onClick,
}: NavLinkProps) {
  const pathname = usePathname();
  const prefix = matchPrefix ?? href;
  const active =
    prefix === "/" ? pathname === "/" : pathname === prefix || pathname.startsWith(`${prefix}/`);
  const classes = cn(className, active && activeClassName);

  if (opensInNewTab || /^https?:\/\//i.test(href)) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={classes}
        onClick={onClick}
      >
        {children}
      </a>
    );
  }

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={classes}
      onClick={onClick}
    >
      {children}
    </Link>
  );
}
