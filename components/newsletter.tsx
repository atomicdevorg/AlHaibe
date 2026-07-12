import Link from "next/link"
import { Clock, MapPin, Ruler, ArrowRight } from "lucide-react"
import { site } from "@/lib/site"
import { getContentBlock, getSiteSettings } from "@/lib/content"
import { NewsletterCard } from "@/components/newsletter-client"

export async function Newsletter() {
  const [block, s] = await Promise.all([
    getContentBlock("home.visit"),
    getSiteSettings(),
  ])

  const eyebrow = block?.eyebrow ?? "Visit the Gallery"
  const headline = block?.headline ?? "Come in with your measurements."
  const body =
    block?.body ??
    "Every piece in the gallery can be made to your dimensions — bring the width of the wall, the length of the room, or the size of the fireplace, and we'll build to it. The workshop is on site."

  const ctaLabel = block?.ctaLabel ?? "Start a Custom Order"
  const ctaHref = block?.ctaHref ?? "/furniture"
  const ctaLabel2 = block?.ctaLabel2 ?? "Our Story"
  const ctaHref2 = block?.ctaHref2 ?? "/#heritage"
  const bgImage =
    block?.imageUrl ??
    "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?q=80&w=2564&auto=format&fit=crop"

  const line1 = s["address.line1"] ?? site.address.line1
  const line2 = s["address.line2"] ?? site.address.line2
  const days = s["hours.days"] ?? site.hours.days
  const hoursLabel = s["hours.label"] ?? site.hours.label
  const founded = s["site.founded"] ?? String(site.founded)
  const founder = s["site.founder"] ?? site.founder
  const owner1 = s["site.owner1"] ?? site.owners[0]
  const owner2 = s["site.owner2"] ?? site.owners[1]

  return (
    <section className="py-24" id="visit">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <NewsletterCard bgImage={bgImage}>
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
            <div>
              <p className="text-[11px] font-medium tracking-[0.25em] text-background/60 uppercase mb-4">
                {eyebrow}
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-background leading-tight">
                {headline}
              </h2>
              <p className="mt-6 text-background/70 leading-relaxed max-w-md">
                {body}
              </p>

              <div className="mt-10 flex flex-col sm:flex-row gap-3">
                <Link
                  href={ctaHref}
                  className="inline-flex items-center justify-center gap-2 h-12 px-8 bg-background text-foreground text-sm font-medium hover:bg-background/90 transition-colors"
                >
                  <Ruler className="h-4 w-4" />
                  {ctaLabel}
                </Link>
                {ctaLabel2 && ctaHref2 && (
                  <Link
                    href={ctaHref2}
                    className="inline-flex items-center justify-center gap-2 h-12 px-8 border border-background/30 text-background text-sm font-medium hover:bg-background hover:text-foreground transition-all"
                  >
                    {ctaLabel2}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-6 lg:pl-12 lg:border-l lg:border-background/15">
              <div>
                <span className="inline-flex items-center justify-center h-10 w-10 border border-background/30 text-background mb-4">
                  <MapPin className="h-4 w-4" />
                </span>
                <p className="text-[10px] tracking-[0.2em] uppercase text-background/60 mb-2">
                  The Gallery
                </p>
                <p className="text-background font-serif text-lg leading-tight">{line1}</p>
                <p className="text-background font-serif text-lg leading-tight">{line2}</p>
              </div>
              <div>
                <span className="inline-flex items-center justify-center h-10 w-10 border border-background/30 text-background mb-4">
                  <Clock className="h-4 w-4" />
                </span>
                <p className="text-[10px] tracking-[0.2em] uppercase text-background/60 mb-2">
                  Hours
                </p>
                <p className="text-background font-serif text-lg leading-tight">{days}</p>
                <p className="text-background font-serif text-lg leading-tight">{hoursLabel}</p>
              </div>
              <div className="sm:col-span-2 pt-6 mt-2 border-t border-background/15">
                <p className="text-[10px] tracking-[0.2em] uppercase text-background/60 mb-2">
                  Established
                </p>
                <p className="text-background font-serif text-2xl leading-tight">
                  {founded} · By {founder}
                </p>
                <p className="text-background/60 text-sm mt-1">
                  Now run by {owner1} & {owner2} El Haibe
                </p>
              </div>
            </div>
          </div>
        </NewsletterCard>
      </div>
    </section>
  )
}
