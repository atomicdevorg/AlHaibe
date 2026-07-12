"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import {
  ShoppingBag,
  Search,
  Menu,
  User,
  ChevronDown,
  Phone,
  Clock,
  LogOut,
  LayoutDashboard,
  PackageSearch,
} from "lucide-react"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Dialog, DialogContent, DialogTitle, DialogHeader, DialogDescription } from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { site } from "@/lib/site"
import type { DepartmentSlug } from "@/lib/site"
import { departmentLogos } from "@/components/department-logos"
import { logoutAction } from "@/app/(auth)/actions"

const KNOWN_SLUGS: DepartmentSlug[] = ["furniture", "wood", "live-edge"]
function isKnownSlug(s: string): s is DepartmentSlug {
  return (KNOWN_SLUGS as string[]).includes(s)
}

interface HeaderDepartment {
  slug: string
  name: string
  shortName: string
  href: string
  tagline: string
}

// Non-department links shown to the right of the dynamic department list.
const ancillaryNav = [
  { name: "Heritage", href: "/about" },
  { name: "Visit", href: "/contact" },
]

interface HeaderUser {
  name: string
  email: string
  role: "USER" | "ADMIN"
}

export function HeaderClient({
  user,
  cartCount,
  departments,
}: {
  user: HeaderUser | null
  cartCount: number
  departments: HeaderDepartment[]
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const router = useRouter()

  // Listen for cmd+k or ctrl+k
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setSearchOpen((open) => !open)
      }
    }
    document.addEventListener("keydown", down)
    return () => document.removeEventListener("keydown", down)
  }, [])

  function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const q = new FormData(e.currentTarget).get("q")
    if (q && typeof q === "string") {
      router.push(`/products?q=${encodeURIComponent(q)}`)
    }
    setSearchOpen(false)
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      {/* Top Bar */}
      <div className="bg-foreground text-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-9 items-center justify-between text-xs">
            <span className="tracking-[0.2em] uppercase font-medium">
              Galerie Antoine El Haibe · Est. {site.founded}
            </span>
            <div className="hidden sm:flex items-center gap-6 opacity-80">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3 w-3" />
                {site.hours.full}
              </span>
              <span className="opacity-50">|</span>
              <span>{site.address.full}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="bg-background/95 backdrop-blur-md border-b border-border/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Logo & Department Selector */}
            <div className="flex items-center gap-8">
              <Link href="/" className="flex flex-col leading-tight">
                <span className="font-serif text-xl sm:text-2xl font-medium tracking-tight text-foreground">
                  Galerie Antoine El Haibe
                </span>
                <span className="text-[9px] tracking-[0.25em] uppercase text-muted-foreground -mt-0.5">
                  {site.tagline}
                </span>
              </Link>

              {/* Department Selector */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="hidden lg:flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground py-1.5 px-3 transition-colors">
                    Departments
                    <ChevronDown className="h-3.5 w-3.5 opacity-60" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-72 p-2">
                  <DropdownMenuLabel className="text-[10px] uppercase tracking-[0.15em] text-muted-foreground font-normal px-2">
                    Three Departments
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {departments.map((dept) => {
                    const Logo = isKnownSlug(dept.slug)
                      ? departmentLogos[dept.slug]
                      : null
                    return (
                      <DropdownMenuItem key={dept.slug} asChild>
                        <Link
                          href={dept.href}
                          className="flex items-center gap-3 cursor-pointer py-3 px-2"
                        >
                          <span className="flex items-center justify-center w-9 h-9 rounded-full bg-secondary">
                            {Logo ? (
                              <Logo className="h-4 w-4 text-foreground" />
                            ) : (
                              <span
                                aria-hidden
                                className="inline-block h-2 w-2 rounded-full bg-foreground/40"
                              />
                            )}
                          </span>
                          <div className="flex flex-col">
                            <span className="font-serif font-medium">{dept.name}</span>
                            <span className="text-xs text-muted-foreground">{dept.tagline}</span>
                          </div>
                        </Link>
                      </DropdownMenuItem>
                    )
                  })}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex md:items-center md:gap-1">
              {[
                ...departments.map((d) => ({ name: d.shortName ?? d.name, href: d.href })),
                ...ancillaryNav,
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="px-4 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground relative group"
                >
                  {item.name}
                  <span className="absolute bottom-0.5 left-4 right-4 h-px bg-foreground scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
                </Link>
              ))}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setSearchOpen(true)}
                className="flex items-center justify-center h-10 w-10 text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Search"
              >
                <Search className="h-[18px] w-[18px]" />
                <span className="sr-only">Search</span>
              </button>
              <Link
                href="/contact"
                className="hidden sm:flex items-center justify-center h-10 w-10 text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Visit us"
              >
                <Phone className="h-[18px] w-[18px]" />
              </Link>

              {/* Account */}
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      className="hidden sm:flex items-center justify-center h-10 w-10 text-muted-foreground hover:text-foreground transition-colors"
                      aria-label="Account"
                    >
                      <User className="h-[18px] w-[18px]" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-60">
                    <DropdownMenuLabel className="font-normal">
                      <p className="text-sm font-medium truncate">{user.name}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {user.email}
                      </p>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/account" className="cursor-pointer">
                        <PackageSearch className="h-4 w-4 mr-2" />
                        Your account
                      </Link>
                    </DropdownMenuItem>
                    {user.role === "ADMIN" && (
                      <DropdownMenuItem asChild>
                        <Link href="/admin" className="cursor-pointer">
                          <LayoutDashboard className="h-4 w-4 mr-2" />
                          Admin dashboard
                        </Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <form action={logoutAction} className="w-full">
                        <button
                          type="submit"
                          className="w-full flex items-center text-left text-sm py-1.5"
                        >
                          <LogOut className="h-4 w-4 mr-2" />
                          Sign out
                        </button>
                      </form>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Link
                  href="/login"
                  className="hidden sm:flex items-center justify-center h-10 w-10 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label="Sign in"
                >
                  <User className="h-[18px] w-[18px]" />
                </Link>
              )}

              {/* Cart */}
              <Link
                href="/cart"
                className="relative flex items-center justify-center h-10 w-10 text-muted-foreground hover:text-foreground transition-colors"
                aria-label={`Cart, ${cartCount} ${cartCount === 1 ? "item" : "items"}`}
              >
                <ShoppingBag className="h-[18px] w-[18px]" />
                {cartCount > 0 && (
                  <span className="absolute top-1 right-1 h-4 min-w-4 px-1 rounded-full bg-foreground text-[10px] font-medium text-background flex items-center justify-center">
                    {cartCount > 99 ? "99+" : cartCount}
                  </span>
                )}
              </Link>

              {/* Mobile Menu */}
              <Sheet open={isOpen} onOpenChange={setIsOpen}>
                <SheetTrigger asChild className="md:hidden">
                  <button className="flex items-center justify-center h-10 w-10 text-muted-foreground hover:text-foreground transition-colors">
                    <Menu className="h-5 w-5" />
                    <span className="sr-only">Open menu</span>
                  </button>
                </SheetTrigger>
                <SheetContent
                  side="right"
                  className="flex h-full w-full max-w-sm flex-col gap-0 border-l p-0 sm:max-w-md [&>button]:top-5 [&>button]:right-5 [&>button]:size-9 [&>button]:flex [&>button]:items-center [&>button]:justify-center"
                >
                  <SheetHeader className="sr-only">
                    <SheetTitle>Menu</SheetTitle>
                    <SheetDescription>
                      Site navigation, departments, and account links
                    </SheetDescription>
                  </SheetHeader>
                  <div className="shrink-0 border-b border-border/40 px-5 pb-4 pt-5 pr-14">
                    <Link
                      href="/"
                      className="flex flex-col"
                      onClick={() => setIsOpen(false)}
                    >
                      <span className="font-serif text-lg font-medium leading-snug">
                        Galerie Antoine El Haibe
                      </span>
                      <span className="mt-1 text-[10px] tracking-[0.2em] uppercase text-muted-foreground">
                        {site.tagline}
                      </span>
                    </Link>
                  </div>

                  <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
                    <div className="flex flex-col gap-6 px-5 py-6">
                      <div>
                        <p className="mb-3 text-[10px] uppercase tracking-[0.15em] text-muted-foreground">
                          Departments
                        </p>
                        <div className="grid gap-2">
                        {departments.map((dept) => {
                          const Logo = isKnownSlug(dept.slug)
                            ? departmentLogos[dept.slug]
                            : null
                          return (
                            <Link
                              key={dept.slug}
                              href={dept.href}
                              className="flex items-center gap-3 rounded-sm border border-border/50 p-3 transition-colors hover:border-foreground/20 hover:bg-secondary/50"
                              onClick={() => setIsOpen(false)}
                            >
                              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary">
                                {Logo ? (
                                  <Logo className="size-4 text-foreground" />
                                ) : (
                                  <span
                                    aria-hidden
                                    className="inline-block size-2 rounded-full bg-foreground/40"
                                  />
                                )}
                              </span>
                              <div className="min-w-0">
                                <span className="block font-serif text-sm font-medium">
                                  {dept.name}
                                </span>
                                <span className="block text-[10px] leading-snug text-muted-foreground">
                                  {dept.tagline}
                                </span>
                              </div>
                            </Link>
                          )
                        })}
                        </div>
                      </div>

                      <nav className="flex flex-col border-y border-border/30">
                        {ancillaryNav.map((item) => (
                          <Link
                            key={item.href}
                            href={item.href}
                            className="border-b border-border/30 py-3.5 text-base text-foreground transition-colors last:border-b-0 hover:text-primary"
                            onClick={() => setIsOpen(false)}
                          >
                            {item.name}
                          </Link>
                        ))}
                      </nav>

                      <div>
                        <p className="mb-2 text-[10px] uppercase tracking-[0.15em] text-muted-foreground">
                          Account
                        </p>
                        <div className="space-y-1">
                          {user ? (
                        <>
                          <Link
                            href="/account"
                            className="block py-2 text-sm text-foreground hover:text-primary"
                            onClick={() => setIsOpen(false)}
                          >
                            Your account
                          </Link>
                          {user.role === "ADMIN" && (
                            <Link
                              href="/admin"
                              className="block py-2 text-sm text-foreground hover:text-primary"
                              onClick={() => setIsOpen(false)}
                            >
                              Admin dashboard
                            </Link>
                          )}
                          <form action={logoutAction}>
                            <button
                              type="submit"
                              className="block py-2 text-sm text-muted-foreground hover:text-foreground"
                            >
                              Sign out
                            </button>
                          </form>
                        </>
                      ) : (
                        <>
                          <Link
                            href="/login"
                            className="block py-2 text-sm text-foreground hover:text-primary"
                            onClick={() => setIsOpen(false)}
                          >
                            Sign in
                          </Link>
                          <Link
                            href="/register"
                            className="block py-2 text-sm text-muted-foreground hover:text-foreground"
                            onClick={() => setIsOpen(false)}
                          >
                            Create an account
                          </Link>
                        </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 space-y-2 border-t border-border/40 bg-background px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] text-sm text-muted-foreground">
                    <p className="inline-flex items-center gap-2">
                      <Clock className="size-4 shrink-0" />
                      {site.hours.full}
                    </p>
                    <p className="leading-snug">{site.address.full}</p>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </nav>

      {/* Search Dialog */}
      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent className="sm:max-w-xl p-0 overflow-hidden border-border bg-background" showCloseButton={false}>
          <DialogHeader className="sr-only">
            <DialogTitle>Search</DialogTitle>
            <DialogDescription>Search for products</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSearch} className="flex flex-col relative w-full overflow-hidden shrink-0">
            <div className="flex items-center px-4 border-b border-border/40">
              <Search className="h-5 w-5 text-muted-foreground mr-2 shrink-0" />
              <input
                name="q"
                type="search"
                placeholder="Search pieces, firewood, furniture..."
                className="flex-1 h-14 w-full bg-transparent outline-none placeholder:text-muted-foreground text-sm"
                autoFocus
              />
            </div>
            <div className="px-4 py-3 text-xs text-muted-foreground bg-muted/20">
              <p>Press <kbd className="font-mono bg-muted/40 border border-border/40 px-1 py-0.5 rounded ml-1">Enter</kbd> to search products</p>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </header>
  )
}
