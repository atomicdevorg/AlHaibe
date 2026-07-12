import Link from "next/link"
import { Instagram, Facebook, MapPin, Clock } from "lucide-react"
import { site } from "@/lib/site"
import type { DepartmentSlug } from "@/lib/site"
import { departmentLogos } from "@/components/department-logos"
import { getSiteSettings } from "@/lib/content"
import { listDepartments } from "@/lib/catalog"
import { FooterWordmark } from "@/components/footer-client"

const KNOWN_SLUGS: DepartmentSlug[] = ["furniture", "wood", "live-edge"]
function isKnownSlug(s: string): s is DepartmentSlug {
  return (KNOWN_SLUGS as string[]).includes(s)
}

function PinterestIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0a12 12 0 0 0-4.37 23.17c-.1-.94-.2-2.4.04-3.44l1.4-5.93s-.36-.72-.36-1.78c0-1.67.96-2.92 2.16-2.92 1.02 0 1.51.77 1.51 1.69 0 1.03-.66 2.57-.99 3.99-.28 1.18.59 2.14 1.76 2.14 2.11 0 3.73-2.22 3.73-5.44 0-2.84-2.04-4.83-4.96-4.83-3.38 0-5.37 2.54-5.37 5.16 0 1.02.39 2.12.88 2.72.1.12.11.22.08.34-.09.37-.29 1.18-.33 1.35-.05.22-.18.27-.41.16-1.54-.71-2.5-2.96-2.5-4.77 0-3.88 2.82-7.45 8.14-7.45 4.27 0 7.59 3.04 7.59 7.12 0 4.25-2.68 7.67-6.4 7.67-1.25 0-2.43-.65-2.83-1.42l-.77 2.94c-.28 1.08-1.04 2.43-1.55 3.26A12 12 0 1 0 12 0z" />
    </svg>
  )
}

const footerLinks = {
  shop: [
    { name: "Indoor Furniture", href: "/furniture#indoor" },
    { name: "Outdoor Furniture", href: "/furniture#outdoor" },
    { name: "Antiques", href: "/furniture#antiques" },
    { name: "Custom Orders", href: "/custom-orders" },
  ],
  gallery: [
    { name: "Heritage", href: "/about" },
    { name: "Visit Us", href: "/contact" },
    { name: "Custom Orders", href: "/custom-orders" },
  ],
  support: [
    { name: "Delivery & Pickup", href: "/delivery" },
    { name: "Care Guide", href: "/care" },
    { name: "Contact", href: "/contact" },
    { name: "Privacy", href: "/privacy" },
    { name: "Terms", href: "/terms" },
  ],
}

export async function Footer() {
  const [s, departments] = await Promise.all([
    getSiteSettings(),
    listDepartments(),
  ])

  const name = s["site.name"] ?? "Galerie Antoine El Haibe"
  const tagline = s["site.tagline"] ?? site.tagline
  const founder = s["site.founder"] ?? site.founder
  const founded = s["site.founded"] ?? String(site.founded)
  const addressFull = s["address.full"] ?? site.address.full
  const hoursFull = s["hours.full"] ?? site.hours.full
  const intro =
    s["site.footerIntro"] ??
    `Founded in ${founded} by ${founder}. Furniture built by hand in our own workshop, alongside antiques, dry firewood and live edge slabs from France.`

  const socialLinks = [
    { name: "Instagram", Icon: Instagram, href: s["social.instagram"] || "#" },
    { name: "Facebook", Icon: Facebook, href: s["social.facebook"] || "#" },
    { name: "Pinterest", Icon: PinterestIcon, href: s["social.pinterest"] || "#" },
  ].filter((sl) => sl.href !== "#" || true) // keep all; the href is a graceful no-op

  // Allow either "Galerie Antoine\nEl Haibe" via newline, or just print one line.
  const nameParts = name.split(/\s*\n\s*|\s* — \s*/)

  return (
    <footer className="bg-secondary/30 border-t border-border">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="py-16 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 lg:gap-12">
          <div className="col-span-2 lg:col-span-1">
            <Link href="/" className="inline-block">
              <span className="font-serif text-xl font-medium text-foreground leading-tight block">
                {nameParts.length === 1 ? (
                  name
                ) : (
                  <>
                    {nameParts[0]}
                    <br />
                    {nameParts.slice(1).join(" ")}
                  </>
                )}
              </span>
              <span className="block text-[10px] tracking-[0.15em] uppercase text-muted-foreground mt-1">
                {tagline}
              </span>
            </Link>
            <p className="mt-4 text-sm text-muted-foreground leading-relaxed max-w-xs">
              {intro}
            </p>

            <div className="mt-6 space-y-2 text-sm text-muted-foreground">
              <p className="inline-flex items-start gap-2">
                <MapPin className="h-4 w-4 mt-0.5 shrink-0" aria-hidden />
                <span>{addressFull}</span>
              </p>
              <p className="inline-flex items-center gap-2">
                <Clock className="h-4 w-4 shrink-0" aria-hidden />
                <span>{hoursFull}</span>
              </p>
            </div>

            <div className="flex gap-3 mt-6">
              {socialLinks.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="flex items-center justify-center w-9 h-9 bg-background border border-border text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-colors"
                  aria-label={item.name}
                >
                  <item.Icon className="h-4 w-4" />
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-[11px] font-medium tracking-[0.2em] uppercase text-foreground mb-4">
              Departments
            </h3>
            <ul className="space-y-3">
              {departments.map((dept) => {
                const Logo = isKnownSlug(dept.slug)
                  ? departmentLogos[dept.slug]
                  : null
                return (
                  <li key={dept.slug}>
                    <Link
                      href={dept.href}
                      className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {Logo ? (
                        <Logo className="h-3.5 w-3.5" />
                      ) : (
                        <span
                          aria-hidden
                          className="inline-block h-1.5 w-1.5 rounded-full bg-foreground/40"
                        />
                      )}
                      {dept.shortName}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-medium tracking-[0.2em] uppercase text-foreground mb-4">
              Shop
            </h3>
            <ul className="space-y-3">
              {footerLinks.shop.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-medium tracking-[0.2em] uppercase text-foreground mb-4">
              Gallery
            </h3>
            <ul className="space-y-3">
              {footerLinks.gallery.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-medium tracking-[0.2em] uppercase text-foreground mb-4">
              Support
            </h3>
            <ul className="space-y-3">
              {footerLinks.support.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="py-6 border-t border-border flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <p>
            © {new Date().getFullYear()} {name}. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link href="/privacy" className="hover:text-foreground transition-colors">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-foreground transition-colors">
              Terms
            </Link>
          </div>
        </div>

        <FooterWordmark text={`${s["site.shortName"] ?? "El Haibe"} · ${founded}`} />
      </div>
    </footer>
  )
}
