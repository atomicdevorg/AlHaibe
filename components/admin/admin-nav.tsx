"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { Menu } from "lucide-react"
import { logoutAction } from "@/app/(auth)/actions"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

export type AdminNavItem = {
  href: string
  label: string
}

function isActive(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin"
  return pathname === href || pathname.startsWith(`${href}/`)
}

function navLinkClass(active: boolean, variant: "sidebar" | "sheet") {
  if (variant === "sidebar") {
    return active
      ? "block px-4 py-2.5 text-sm text-background bg-background/10"
      : "block px-4 py-2.5 text-sm text-background/80 hover:text-background hover:bg-background/5 transition-colors"
  }
  return active
    ? "block rounded-sm px-3 py-2.5 text-sm font-medium text-foreground bg-secondary"
    : "block rounded-sm px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-secondary/60 hover:text-foreground"
}

function AdminNavLinks({
  nav,
  variant,
  onNavigate,
}: {
  nav: AdminNavItem[]
  variant: "sidebar" | "sheet"
  onNavigate?: () => void
}) {
  const pathname = usePathname()

  return (
    <>
      {nav.map((item) => {
        const active = isActive(pathname, item.href)
        return (
          <Link
            key={item.href}
            href={item.href}
            className={navLinkClass(active, variant)}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
          >
            {item.label}
          </Link>
        )
      })}
    </>
  )
}

export function AdminSidebar({
  nav,
  user,
}: {
  nav: AdminNavItem[]
  user: { name: string; email: string }
}) {
  return (
    <aside className="hidden lg:flex w-64 flex-col bg-foreground text-background fixed inset-y-0 left-0">
      <div className="px-6 py-7 border-b border-background/10">
        <Link href="/admin" className="block">
          <p className="font-serif text-lg font-medium leading-tight">
            Galerie Antoine
          </p>
          <p className="text-[10px] tracking-[0.25em] uppercase text-background/60 mt-0.5">
            Administration
          </p>
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-6 space-y-0.5">
        <AdminNavLinks nav={nav} variant="sidebar" />
      </nav>

      <div className="px-6 py-5 border-t border-background/10 text-xs">
        <p className="text-background/80 truncate">{user.name}</p>
        <p className="text-background/50 truncate">{user.email}</p>
        <div className="mt-3 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="text-background/60 hover:text-background underline underline-offset-2"
          >
            View site
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              className="text-background/60 hover:text-background underline underline-offset-2"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>
    </aside>
  )
}

export function AdminMobileHeader({
  nav,
  user,
}: {
  nav: AdminNavItem[]
  user: { name: string }
}) {
  const [open, setOpen] = useState(false)

  return (
    <header className="lg:hidden fixed top-0 inset-x-0 z-40 border-b border-background/10 bg-foreground text-background pt-[env(safe-area-inset-top)]">
      <div className="flex h-14 items-center justify-between gap-3 px-4">
        <Link
          href="/admin"
          className="min-w-0 truncate font-serif text-base font-medium"
        >
          Galerie · Admin
        </Link>

        <div className="flex shrink-0 items-center gap-1">
          <Link
            href="/"
            className="hidden min-[380px]:inline text-xs text-background/70 hover:text-background px-2 py-1"
          >
            View site
          </Link>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                className="flex size-10 items-center justify-center rounded-sm text-background/90 transition-colors hover:bg-background/10"
                aria-label="Open admin menu"
              >
                <Menu className="size-5" />
              </button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="flex h-full w-full max-w-xs flex-col gap-0 border-l p-0 sm:max-w-sm [&>button]:top-5 [&>button]:right-5"
            >
              <SheetHeader className="sr-only">
                <SheetTitle>Admin navigation</SheetTitle>
                <SheetDescription>Admin section links and account actions</SheetDescription>
              </SheetHeader>

              <div className="shrink-0 border-b border-border/40 px-5 pb-4 pt-5 pr-12">
                <p className="font-serif text-lg font-medium">Administration</p>
                <p className="mt-1 truncate text-xs text-muted-foreground">{user.name}</p>
              </div>

              <nav className="min-h-0 flex-1 space-y-0.5 overflow-y-auto overscroll-contain px-3 py-4">
                <AdminNavLinks
                  nav={nav}
                  variant="sheet"
                  onNavigate={() => setOpen(false)}
                />
              </nav>

              <div className="shrink-0 space-y-2 border-t border-border/40 px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                <Link
                  href="/"
                  className="block text-sm text-foreground hover:text-primary"
                  onClick={() => setOpen(false)}
                >
                  View site
                </Link>
                <form action={logoutAction}>
                  <button
                    type="submit"
                    className="block text-sm text-muted-foreground hover:text-foreground"
                  >
                    Sign out
                  </button>
                </form>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
