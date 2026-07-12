import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { PageHero } from "@/components/page-hero"
import { site } from "@/lib/site"
import { Clock, MapPin, Phone, Mail, Ruler } from "lucide-react"
import { getContentBlocks, getSiteSettings } from "@/lib/content"
import { resolveIcon } from "@/lib/icons"
import { ContactForm } from "./contact-form"

export const dynamic = "force-dynamic"

export default async function ContactPage() {
  const [blocks, settings] = await Promise.all([
    getContentBlocks(["contact.hero", "contact.beforeYouVisit"]),
    getSiteSettings(),
  ])

  const hero = blocks["contact.hero"]
  const before = blocks["contact.beforeYouVisit"]

  const addressLine1 = settings["address.line1"] ?? site.address.line1
  const addressLine2 = settings["address.line2"] ?? site.address.line2
  const addressFull = settings["address.full"] ?? site.address.full
  const hoursLabel = settings["hours.label"] ?? site.hours.label
  const hoursDays = settings["hours.days"] ?? site.hours.days
  const phone = settings["contact.phone"] ?? "+961 — — —"
  const phoneNote = settings["contact.phoneNote"] ?? "During gallery hours"
  const email = settings["contact.email"] ?? "contact@elhaibe.com"
  const emailNote = settings["contact.emailNote"] ?? "Reply within 1 business day"

  return (
    <main className="min-h-screen bg-background">
      <Header />
      <PageHero
        eyebrow={hero?.eyebrow ?? "Visit · Call · Write"}
        title={hero?.headline ?? "Come in with measurements."}
        subtitle={
          hero?.body ??
          "The gallery is open every day from 9 to 7. Bring the dimensions of your room, the type of wood you have in mind, or just an idea — we'll take it from there."
        }
      />

      {/* Visit grid */}
      <section className="py-16 border-b border-border/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-background border border-border/40 p-6">
              <span className="inline-flex items-center justify-center w-10 h-10 bg-secondary text-foreground mb-4">
                <MapPin className="h-5 w-5" />
              </span>
              <p className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground">
                The Gallery
              </p>
              <p className="font-serif text-lg text-foreground mt-1">{addressLine1}</p>
              <p className="font-serif text-lg text-foreground">{addressLine2}</p>
            </div>

            <div className="bg-background border border-border/40 p-6">
              <span className="inline-flex items-center justify-center w-10 h-10 bg-secondary text-foreground mb-4">
                <Clock className="h-5 w-5" />
              </span>
              <p className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground">
                Hours
              </p>
              <p className="font-serif text-lg text-foreground mt-1">{hoursDays}</p>
              <p className="font-serif text-lg text-foreground">{hoursLabel}</p>
            </div>

            <div className="bg-background border border-border/40 p-6">
              <span className="inline-flex items-center justify-center w-10 h-10 bg-secondary text-foreground mb-4">
                <Phone className="h-5 w-5" />
              </span>
              <p className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground">
                Phone
              </p>
              <p className="font-serif text-lg text-foreground mt-1">{phone}</p>
              <p className="text-sm text-muted-foreground">{phoneNote}</p>
            </div>

            <div className="bg-background border border-border/40 p-6">
              <span className="inline-flex items-center justify-center w-10 h-10 bg-secondary text-foreground mb-4">
                <Mail className="h-5 w-5" />
              </span>
              <p className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground">
                Email
              </p>
              <p className="font-serif text-lg text-foreground mt-1 break-all">{email}</p>
              <p className="text-sm text-muted-foreground">{emailNote}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Map + form */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 lg:gap-16">
          {/* Map */}
          <div>
            <p className="text-[11px] font-medium tracking-[0.25em] text-primary uppercase mb-3">
              Find us
            </p>
            <h2 className="font-serif text-3xl font-medium text-foreground">
              {addressFull}
            </h2>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              The gallery and workshop share the same building. When you arrive, the
              workshop is behind the gallery — you'll usually hear it before you see it.
            </p>

            <div className="mt-6 aspect-[4/3] overflow-hidden bg-muted border border-border/40 relative">
              <iframe
                title="Map to Galerie Antoine El Haibe"
                src="https://www.openstreetmap.org/export/embed.html?bbox=35.85%2C34.30%2C36.05%2C34.45&layer=mapnik"
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            {before && before.isPublished && (
              <div className="mt-6 p-5 bg-secondary/40 border border-border/30">
                <p className="inline-flex items-center gap-2 font-medium text-foreground">
                  <Ruler className="h-4 w-4" />
                  {before.eyebrow ?? "Before you visit"}
                </p>
                {before.headline && (
                  <p className="mt-2 text-sm text-muted-foreground">{before.headline}</p>
                )}
                <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                  {before.items.map((it) => {
                    const Icon = resolveIcon(it.iconName)
                    return (
                      <li key={it.id} className="flex gap-2">
                        {Icon ? (
                          <Icon className="h-4 w-4 mt-0.5 shrink-0 text-primary" />
                        ) : (
                          <span className="text-primary">·</span>
                        )}
                        <span>
                          {it.title && <span className="font-medium text-foreground">{it.title}</span>}
                          {it.title && it.body && " — "}
                          {it.body}
                        </span>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}
          </div>

          {/* Form */}
          <ContactForm />
        </div>
      </section>

      <Footer />
    </main>
  )
}
