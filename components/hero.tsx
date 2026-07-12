import { site } from "@/lib/site"
import { getContentBlock, getSiteSettings } from "@/lib/content"
import { listDepartments } from "@/lib/catalog"
import { HeroClient } from "@/components/hero-client"

export async function Hero() {
  const [block, settings, departments] = await Promise.all([
    getContentBlock("home.hero"),
    getSiteSettings(),
    listDepartments(),
  ])

  // Defaults preserve the existing copy if a block is missing or unpublished.
  const eyebrow =
    block?.eyebrow ??
    `${settings["address.line1"] ?? "Beit Ikiko, Tariq el 3am"} · Since ${
      settings["site.founded"] ?? site.founded
    }`

  // Headline can include a `|` to mark the italic accent half.
  const rawHeadline = block?.headline ?? "Furniture made by hand,|for three generations."
  const [head, accent] = rawHeadline.split("|").map((s) => s.trim())

  const body =
    block?.body ??
    `Founded in ${site.founded} by ${site.founder} and now run by his sons ${site.owners[0]} and ${site.owners[1]}.`

  const ctaLabel = block?.ctaLabel ?? "Browse the Gallery"
  const ctaHref = block?.ctaHref ?? "#shop"
  const ctaLabel2 = block?.ctaLabel2 ?? "Our Heritage"
  const ctaHref2 = block?.ctaHref2 ?? "#heritage"

  // Floating card uses the first item in the block, if present.
  const card = block?.items[0]
  const cardImageUrl =
    block?.imageUrl ??
    "https://images.unsplash.com/photo-1604578762246-41134e37f9cc?q=80&w=2070&auto=format&fit=crop"
  const cardImageAlt = block?.imageAlt ?? "Live edge wood dining table in a sunlit interior"

  return (
    <HeroClient
      eyebrow={eyebrow}
      headline={head ?? ""}
      headlineAccent={accent ?? ""}
      body={body}
      ctaLabel={ctaLabel}
      ctaHref={ctaHref}
      ctaLabel2={ctaLabel2}
      ctaHref2={ctaHref2}
      imageUrl={cardImageUrl}
      imageAlt={cardImageAlt}
      cardEyebrow={card?.eyebrow ?? "Live Edge"}
      cardLabel={card?.title ?? "French Oak & Walnut Slabs"}
      cardSubLabel={card?.body ?? "Made to your measurements"}
      cardContextLabel="Featured Department"
      stats={[
        { value: settings["site.founded"] ?? String(site.founded), label: "Founded" },
        { value: String(departments.length), label: "Departments" },
        { value: "2", label: "Generations" },
      ]}
      departments={departments.map((d) => ({
        slug: d.slug,
        href: d.href,
        shortName: d.shortName,
      }))}
    />
  )
}
