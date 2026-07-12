// Centralized site data for Galerie Antoine El Haibe.

export const site = {
  name: "Galerie Antoine El Haibe",
  shortName: "El Haibe",
  tagline: "Furniture · Since 1956",
  founder: "Antoine El Haibe",
  founded: 1956,
  owners: ["Chadi El Haibe", "Paul El Haibe"],
  address: {
    line1: "Beit Ikiko",
    line2: "Tariq el 3am",
    full: "Beit Ikiko, Tariq el 3am",
  },
  hours: {
    label: "9:00 — 19:00",
    days: "Open daily",
    full: "Open daily · 9:00 — 19:00",
  },
} as const

export type DepartmentSlug = "furniture" | "wood" | "live-edge"

export interface Department {
  slug: DepartmentSlug
  name: string
  shortName: string
  tagline: string
  blurb: string
  description: string
  highlights: string[]
  href: string
  image: string
}

export const departments: Department[] = [
  {
    slug: "furniture",
    name: "El Haibe Furniture",
    shortName: "Furniture",
    tagline: "Indoor · Outdoor · Antiques",
    blurb:
      "Indoor and outdoor furniture, hand-built in our workshop or carefully sourced — alongside antiques curated from across Europe and the Mediterranean.",
    description:
      "Since 1956 we have built furniture by hand in our own workshop. Today we also source select indoor and outdoor pieces, and bring back antiques from outside Lebanon for collectors and homes that value provenance.",
    highlights: [
      "Workshop-built indoor & outdoor furniture",
      "Sourced collections to complement custom work",
      "Antiques curated from outside Lebanon",
      "Custom orders to your measurements",
    ],
    href: "/furniture",
    image:
      "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?q=80&w=2070&auto=format&fit=crop",
  },
  {
    slug: "wood",
    name: "El Haibe Wood",
    shortName: "Wood",
    tagline: "Firewood · Stands · Chimney Tools",
    blurb:
      "Dry local and imported firewood — cut to 30 cm, bagged, ready to burn. Iron firewood stands and a full range of chimney tools and accessories.",
    description:
      "Dry local firewood — oak, pine, citrus and olive — alongside dry imported oak. Every piece is cut to 30 cm and packed in bags for clean storage and easy handling. We also forge iron firewood stands and stock the tools and accessories that go around a working chimney.",
    highlights: [
      "Local firewood: oak, pine, citrus, olive",
      "Imported dry oak firewood",
      "Cut to 30 cm and packed in bags",
      "Iron firewood stands · chimney tools & accessories",
    ],
    href: "/wood",
    image:
      "https://images.unsplash.com/photo-1601001435957-74f0958a93c5?q=80&w=2070&auto=format&fit=crop",
  },
  {
    slug: "live-edge",
    name: "El Haibe Live Edge",
    shortName: "Live Edge",
    tagline: "French Oak · Walnut Slabs",
    blurb:
      "Live edge wood slabs imported from France — oak and walnut — finished into large dining tables, with full upholstery and furnishings to match.",
    description:
      "We import live edge oak and walnut slabs directly from France and finish them into large dining tables in our workshop. Each piece is paired with full upholstery and furnishings, made to order to the measurements of your room.",
    highlights: [
      "Live edge oak & walnut slabs imported from France",
      "Large dining tables built to order",
      "Full upholstery & matching furnishings",
      "Custom dimensions to fit your space",
    ],
    href: "/live-edge",
    image:
      "https://images.unsplash.com/photo-1604578762246-41134e37f9cc?q=80&w=2070&auto=format&fit=crop",
  },
]

export const departmentBySlug = (slug: DepartmentSlug) =>
  departments.find((d) => d.slug === slug)!
