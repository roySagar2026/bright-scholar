"use client";

import { LogOut, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useState } from "react";
import { logoutAction } from "@/app/admin/(panel)/actions";
import { Icon } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { adminNav } from "./nav-config";

interface AdminShellProps {
  user: { name: string; email: string; role: "admin" | "editor" };
  badges?: Record<string, number>;
  children: ReactNode;
}

function NavLinks({
  role,
  badges,
  onNavigate,
}: {
  role: "admin" | "editor";
  badges?: Record<string, number>;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const items = adminNav.filter((item) => !item.adminOnly || role === "admin");
  const base = "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium";

  return (
    <nav aria-label="Admin" className="flex flex-col gap-1">
      {items.map((item) => {
        const active =
          item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
        const count = badges?.[item.href] ?? 0;

        if (!item.ready) {
          return (
            <span
              key={item.href}
              aria-disabled="true"
              className={cn(base, "cursor-not-allowed text-muted-foreground")}
            >
              <Icon icon={item.icon} />
              {item.label}
              <Badge variant="outline" className="ml-auto text-[10px]">
                Soon
              </Badge>
            </span>
          );
        }

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(base, active ? "bg-primary text-primary-foreground" : "hover:bg-accent")}
          >
            <Icon icon={item.icon} />
            {item.label}
            {count > 0 && (
              <span
                className="ml-auto rounded-full bg-gold px-2 py-0.5 text-xs font-bold text-gold-foreground"
                aria-label={`${count} new`}
              >
                {count}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

function UserBox({ user }: { user: AdminShellProps["user"] }) {
  return (
    <div className="space-y-3 border-t p-4">
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold">{user.name}</p>
        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        <Badge variant="secondary" className="mt-2 capitalize">
          {user.role}
        </Badge>
      </div>
      <form action={logoutAction}>
        <Button type="submit" variant="outline" className="w-full">
          <Icon icon={LogOut} size="sm" />
          Sign out
        </Button>
      </form>
    </div>
  );
}

export function AdminShell({ user, badges, children }: AdminShellProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-muted/40">
      <a
        href="#admin-main"
        className="sr-only z-50 rounded-md bg-background p-3 focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>

      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r bg-background lg:flex">
        <div className="border-b p-5">
          <p className="font-display text-xl font-bold">AGM INTL SCHOOL</p>
          <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            Admin
          </p>
        </div>
        <div className="flex-1 overflow-y-auto p-3">
          <NavLinks role={user.role} badges={badges} />
        </div>
        <UserBox user={user} />
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b bg-background px-4 lg:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="size-11" aria-label="Open menu">
                <Icon icon={Menu} />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="flex w-72 flex-col p-0">
              <SheetHeader className="border-b p-5">
                <SheetTitle className="font-display">AGM INTL SCHOOL Admin</SheetTitle>
              </SheetHeader>
              <div className="flex-1 overflow-y-auto p-3">
                <NavLinks role={user.role} badges={badges} onNavigate={() => setOpen(false)} />
              </div>
              <UserBox user={user} />
            </SheetContent>
          </Sheet>
          <p className="font-display font-bold">AGM INTL SCHOOL Admin</p>
        </header>

        <main id="admin-main" className="container-page py-6 lg:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}
