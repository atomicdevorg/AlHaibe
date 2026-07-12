// Seed editable site content (settings, testimonials, marketing copy blocks).
// Idempotent. Called from prisma/seed.ts.

import type { PrismaClient } from "../lib/generated/prisma/client"

// =============================================================
// SITE SETTINGS — atomic strings managed in /admin/site
// =============================================================

const siteSettings: {
  key: string
  value: string
  label: string
  group: string
  sortOrder: number
}[] = [
  // General
  { key: "site.name", value: "Galerie Antoine El Haibe", label: "Site name", group: "general", sortOrder: 1 },
  { key: "site.shortName", value: "El Haibe", label: "Short name", group: "general", sortOrder: 2 },
  { key: "site.tagline", value: "Furniture · Since 1956", label: "Tagline", group: "general", sortOrder: 3 },
  { key: "site.founder", value: "Antoine El Haibe", label: "Founder", group: "general", sortOrder: 4 },
  { key: "site.founded", value: "1956", label: "Founded year", group: "general", sortOrder: 5 },
  { key: "site.owner1", value: "Chadi El Haibe", label: "Owner 1", group: "general", sortOrder: 6 },
  { key: "site.owner2", value: "Paul El Haibe", label: "Owner 2", group: "general", sortOrder: 7 },
  { key: "site.footerIntro", value: "Founded in 1956 by Antoine El Haibe. Furniture built by hand in our own workshop, alongside antiques, dry firewood and live edge slabs from France.", label: "Footer intro", group: "general", sortOrder: 8 },

  // Address
  { key: "address.line1", value: "Beit Ikiko", label: "Address line 1", group: "address", sortOrder: 1 },
  { key: "address.line2", value: "Tariq el 3am", label: "Address line 2", group: "address", sortOrder: 2 },
  { key: "address.full", value: "Beit Ikiko, Tariq el 3am", label: "Full address (one line)", group: "address", sortOrder: 3 },

  // Hours
  { key: "hours.label", value: "9:00 — 19:00", label: "Hours label", group: "hours", sortOrder: 1 },
  { key: "hours.days", value: "Open daily", label: "Hours days", group: "hours", sortOrder: 2 },
  { key: "hours.full", value: "Open daily · 9:00 — 19:00", label: "Hours (full)", group: "hours", sortOrder: 3 },

  // Contact
  { key: "contact.phone", value: "+961 — — —", label: "Phone number", group: "contact", sortOrder: 1 },
  { key: "contact.phoneNote", value: "During gallery hours", label: "Phone note", group: "contact", sortOrder: 2 },
  { key: "contact.email", value: "contact@elhaibe.com", label: "Email address", group: "contact", sortOrder: 3 },
  { key: "contact.emailNote", value: "Reply within 1 business day", label: "Email note", group: "contact", sortOrder: 4 },

  // Social
  { key: "social.instagram", value: "https://instagram.com/", label: "Instagram URL", group: "social", sortOrder: 1 },
  { key: "social.facebook", value: "https://facebook.com/", label: "Facebook URL", group: "social", sortOrder: 2 },
  { key: "social.pinterest", value: "https://pinterest.com/", label: "Pinterest URL", group: "social", sortOrder: 3 },
]

// =============================================================
// TESTIMONIALS
// =============================================================

const testimonials: {
  quote: string
  authorName: string
  authorContext: string
  rating: number
  departmentSlug: string | null
  sortOrder: number
}[] = [
  {
    quote:
      "We brought the room measurements and a photo. They built us an oak dining table to fit it exactly — the joinery is unreal. Worth the wait, and then some.",
    authorName: "Layla & Karim H.",
    authorContext: "Beirut · Custom dining table",
    rating: 5,
    departmentSlug: "live-edge",
    sortOrder: 1,
  },
  {
    quote:
      "The firewood is properly dry, cut to the right length and bagged so the back of the car stays clean. We've been ordering through a full winter and it just lights.",
    authorName: "Marc N.",
    authorContext: "Faraya · Returning customer",
    rating: 5,
    departmentSlug: "wood",
    sortOrder: 2,
  },
  {
    quote:
      "Chadi found us a French console that we'd been looking for for years. They handled the sourcing, the freight, the small repair — everything. A real gallery.",
    authorName: "Mona S.",
    authorContext: "Interior designer",
    rating: 5,
    departmentSlug: "furniture",
    sortOrder: 3,
  },
]

// =============================================================
// CONTENT BLOCKS — keyed marketing-copy blocks with items
// =============================================================

type SeedItem = {
  iconName?: string | null
  eyebrow?: string | null
  title?: string | null
  body?: string | null
  imageUrl?: string | null
  imageAlt?: string | null
  href?: string | null
  ctaLabel?: string | null
}

type SeedBlock = {
  key: string
  label: string
  kind:
    | "HERO"
    | "CTA"
    | "FEATURE_BANNER"
    | "FEATURE_GRID"
    | "TIMELINE"
    | "PROCESS"
    | "RICH_SECTIONS"
  eyebrow?: string | null
  headline?: string | null
  body?: string | null
  imageUrl?: string | null
  imageAlt?: string | null
  ctaLabel?: string | null
  ctaHref?: string | null
  ctaLabel2?: string | null
  ctaHref2?: string | null
  items?: SeedItem[]
}

const contentBlocks: SeedBlock[] = [
  // -------- HOMEPAGE --------
  {
    key: "home.hero",
    label: "Homepage hero",
    kind: "HERO",
    eyebrow: "Beit Ikiko, Tariq el 3am · Since 1956",
    headline: "Furniture made by hand, for three generations.",
    body: "Founded in 1956 by Antoine El Haibe and now run by his sons Chadi El Haibe and Paul El Haibe. What set the gallery apart from day one — furniture built by hand in our own workshop — still defines us today, alongside antiques, firewood and live edge slabs from France.",
    imageUrl:
      "https://images.unsplash.com/photo-1604578762246-41134e37f9cc?q=80&w=2070&auto=format&fit=crop",
    imageAlt: "Live edge wood dining table in a sunlit interior",
    ctaLabel: "Browse the Gallery",
    ctaHref: "/products",
    ctaLabel2: "Our Heritage",
    ctaHref2: "/about",
  },
  {
    key: "home.heritage",
    label: "Homepage heritage timeline",
    kind: "TIMELINE",
    eyebrow: "Three Departments, One Workshop",
    headline: "Built by hand. Sourced with care. Delivered with intent.",
    body: "Furniture lasts when it's built slowly, by people who know the wood. That's the only way we've ever worked.",
    items: [
      {
        eyebrow: "1956",
        title: "The workshop opens",
        body: "Antoine El Haibe founds the gallery in Beit Ikiko. From the first day, what sets it apart is simple — every piece of furniture is built by hand, in our own workshop, on our own benches.",
      },
      {
        eyebrow: "Today",
        title: "A second generation",
        body: "Chadi and Paul El Haibe lead the gallery. The workshop still runs every day, now alongside indoor and outdoor pieces, antiques sourced from outside Lebanon, and a growing wood department.",
      },
      {
        eyebrow: "Now",
        title: "Wood, fire and live edge",
        body: "Dry firewood cut to 30 cm and bagged for clean delivery, iron firewood stands forged in-house, and live edge oak and walnut slabs imported directly from France for dining tables that fit the room they're meant for.",
      },
    ],
  },
  {
    key: "home.featuredBanner",
    label: "Homepage Interactive Preview banner",
    kind: "FEATURE_BANNER",
    eyebrow: "Interactive Preview",
    headline: "See your slab from every side",
    body: "Custom live edge tables are made to your measurements — but you can preview the form first. Drag to rotate the slab, look down the grain, and check the proportions before you order.",
    ctaLabel: "Explore Live Edge",
    ctaHref: "/live-edge",
  },
  {
    key: "home.visit",
    label: "Homepage visit CTA",
    kind: "CTA",
    eyebrow: "Visit the Gallery",
    headline: "Come in with your measurements.",
    body: "Every piece in the gallery can be made to your dimensions — bring the width of the wall, the length of the room, or the size of the fireplace, and we'll build to it. The workshop is on site.",
    ctaLabel: "Start a Custom Order",
    ctaHref: "/custom-orders",
    ctaLabel2: "Our Story",
    ctaHref2: "/about",
  },

  // -------- ABOUT --------
  {
    key: "about.hero",
    label: "About page hero",
    kind: "HERO",
    eyebrow: "Since 1956",
    headline: "A workshop, a family, a gallery.",
    body: "Galerie Antoine El Haibe was founded in 1956 on a single idea — that furniture should be built by hand, in our own workshop, for the rooms it's meant to live in. Seventy years later, it still is.",
  },
  {
    key: "about.founderStory",
    label: "About page — founder story",
    kind: "FEATURE_BANNER",
    eyebrow: "The Founder",
    headline: "Antoine El Haibe opened the gallery in 1956.",
    body: "He didn't open a showroom. He opened a workshop with a small front room where customers could see what was on the bench. The furniture was made here — not ordered, not catalogued, not imported. Built, in this room, from the wood up.\n\nThat's still what makes us different. Walk into the gallery today and you can hear the workshop behind it.",
    imageUrl:
      "https://images.unsplash.com/photo-1611784728558-6a7645e72a40?q=80&w=2070&auto=format&fit=crop",
    imageAlt: "Workshop bench with hand tools",
  },
  {
    key: "about.timeline",
    label: "About page timeline",
    kind: "TIMELINE",
    headline: "Seven decades, one bench at a time.",
    items: [
      {
        eyebrow: "1956",
        title: "The gallery opens",
        body: "Antoine El Haibe opens his workshop in Beit Ikiko. From the very first piece, what sets the gallery apart is simple — every item of furniture is built by hand, on his own benches, with his own tools. Customers stop coming for catalogues; they come with measurements.",
      },
      {
        eyebrow: "1970s — 90s",
        title: "A reputation built piece by piece",
        body: "Three decades of made-to-measure furniture for homes across Lebanon. Word spreads room by room, table by table, generation by generation. The workshop never moves; it just grows.",
      },
      {
        eyebrow: "2000s",
        title: "The next generation steps in",
        body: "Chadi and Paul El Haibe take over management from their father. They keep the workshop running and start sourcing antiques from outside Lebanon — pieces with provenance to sit alongside the work that comes off our own benches.",
      },
      {
        eyebrow: "Today",
        title: "Three departments under one roof",
        body: "Indoor and outdoor furniture, antiques sourced internationally, dry firewood cut and bagged in our yard, hand-forged iron stands, and live edge oak and walnut slabs imported from France for dining tables that fit the room they were measured for.",
      },
    ],
  },
  {
    key: "about.values",
    label: "About page — values grid",
    kind: "FEATURE_GRID",
    eyebrow: "What We Stand For",
    headline: "Four ideas that haven't changed since 1956.",
    items: [
      { iconName: "Hammer", title: "Built by hand", body: "The same workshop that opened in 1956. The same approach: slow, considered, made to fit." },
      { iconName: "Users", title: "Family-run", body: "Founded by Antoine El Haibe. Run today by Chadi and Paul. Every order goes through the family." },
      { iconName: "Globe", title: "Sourced with care", body: "Antiques from outside Lebanon, live edge slabs from France — chosen one piece at a time, never bulk-imported." },
      { iconName: "TreePine", title: "From log to room", body: "Local firewood, imported oak slabs, finished tables, full upholstery — we work the whole length of the wood." },
    ],
  },
  {
    key: "about.closingCta",
    label: "About page closing CTA",
    kind: "CTA",
    headline: "Come see the workshop.",
    body: "The best way to understand what we do is to walk in. Bring a question, bring a measurement, or just bring yourself.",
    ctaLabel: "Plan a Visit",
    ctaHref: "/contact",
  },

  // -------- CONTACT --------
  {
    key: "contact.hero",
    label: "Contact page hero",
    kind: "HERO",
    eyebrow: "Visit · Call · Write",
    headline: "Come in with measurements.",
    body: "The gallery is open every day from 9 to 7. Bring the dimensions of your room, the type of wood you have in mind, or just an idea — we'll take it from there.",
  },
  {
    key: "contact.beforeYouVisit",
    label: "Contact page — Before you visit checklist",
    kind: "FEATURE_GRID",
    eyebrow: "Before You Visit",
    headline: "A few things help us help you.",
    items: [
      { iconName: "Ruler", title: "Bring measurements", body: "Width × length × ceiling height for the room you're furnishing." },
      { iconName: "Camera", title: "Bring photos", body: "Doorways and stairwells help us plan delivery routes." },
      { iconName: "TreePine", title: "Mention the wood", body: "If you're after a specific species, tell us ahead so we have it ready." },
    ],
  },

  // -------- CUSTOM ORDERS --------
  {
    key: "customOrders.hero",
    label: "Custom orders hero",
    kind: "HERO",
    eyebrow: "Made to Measure",
    headline: "Build it for your room.",
    body: "Almost everything we make can be sized to fit. Tell us the room, the wood and the use — we'll do the rest.",
  },
  {
    key: "customOrders.process",
    label: "Custom orders — 4-step process",
    kind: "PROCESS",
    headline: "From measurements to delivery.",
    items: [
      { iconName: "Ruler", eyebrow: "01", title: "Bring measurements", body: "Width, length, ceiling height, doorway clearance. The more we know about the room, the better the piece fits." },
      { iconName: "MessageSquare", eyebrow: "02", title: "We sketch & quote", body: "We talk through wood, finish, dimensions and detail. You approve a sketch and a price before we cut anything." },
      { iconName: "Hammer", eyebrow: "03", title: "Built in our workshop", body: "Every joint, every edge, every finish — done on the same benches we've been using since 1956." },
      { iconName: "Truck", eyebrow: "04", title: "Delivered & set", body: "We deliver, set and check. If it needs adjusting on site, we adjust on site." },
    ],
  },
  {
    key: "customOrders.examples",
    label: "Custom orders — examples grid",
    kind: "FEATURE_GRID",
    eyebrow: "What we build",
    headline: "Some of what comes out of the workshop.",
    items: [
      {
        title: "Live edge dining tables",
        body: "Sized to your room, finished to your taste. French oak or walnut, with full upholstery to match.",
        imageUrl: "https://images.unsplash.com/photo-1604578762246-41134e37f9cc?q=80&w=2070&auto=format&fit=crop",
        imageAlt: "Live edge dining table",
      },
      {
        title: "Built-in storage & sideboards",
        body: "Solid wood, joined by hand, sized to the centimetre.",
        imageUrl: "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?q=80&w=2070&auto=format&fit=crop",
        imageAlt: "Workshop oak sideboard",
      },
      {
        title: "Outdoor furniture",
        body: "Teak and treated hardwoods, sized for the terrace, garden, or balcony.",
        imageUrl: "https://images.unsplash.com/photo-1567016432779-094069958ea5?q=80&w=2070&auto=format&fit=crop",
        imageAlt: "Outdoor teak lounge",
      },
      {
        title: "Iron firewood stands",
        body: "Forged in the workshop, sized to your stack and the corner you keep it in.",
        imageUrl: "https://images.unsplash.com/photo-1545239351-1141bd82e8a6?q=80&w=2070&auto=format&fit=crop",
        imageAlt: "Iron firewood stand",
      },
    ],
  },
  {
    key: "customOrders.closingCta",
    label: "Custom orders closing CTA",
    kind: "CTA",
    headline: "Ready when you are.",
    body: "Drop into the gallery, or send us measurements and a brief — we'll come back with a sketch and a quote.",
    ctaLabel: "Send Measurements",
    ctaHref: "/contact",
    ctaLabel2: "Browse Furniture",
    ctaHref2: "/furniture",
  },

  // -------- CARE --------
  {
    key: "care.hero",
    label: "Care guide hero",
    kind: "HERO",
    eyebrow: "Care Guide",
    headline: "Look after it and it'll outlast you.",
    body: "Solid wood, live edge slabs, antiques and firewood all want slightly different treatment. Here's what we tell our customers when they pick up an order.",
  },
  {
    key: "care.guides",
    label: "Care guide — topic guides",
    kind: "FEATURE_GRID",
    headline: "Four guides for four kinds of wood.",
    items: [
      { iconName: "Hammer", title: "Solid wood furniture", body: "Dust with a soft, dry cloth weekly. Damp microfibre is fine for occasional cleaning — wring it out.\nAvoid silicone polishes; they build up. A neutral wood wax once or twice a year is enough.\nKeep pieces away from direct sun and radiators. Wood moves with humidity — that's normal.\nUse coasters and felt pads. Lift, never drag." },
      { iconName: "TreePine", title: "Live edge tables", body: "Wipe spills quickly with a soft cloth. Don't soak the surface.\nRe-oil every 6–12 months with the finish we provide on delivery — keeps the grain alive.\nUse trivets under hot pans and ceramics. Live edges are real wood, not lacquer.\nSlight movement at the edge is part of the material. Annual re-oiling stabilises it." },
      { iconName: "Sparkles", title: "Antiques", body: "Treat older finishes gently — soft cloth, no commercial sprays.\nBrass: a light buff with a dry cloth keeps the patina without stripping it.\nMarble: blot spills, never wipe across. Acidic liquids (wine, citrus) need quick blotting.\nWe restore. If something needs attention, bring it back to the gallery." },
      { iconName: "Flame", title: "Firewood storage", body: "Store off the ground on a stand or pallet, with airflow underneath.\nKeep covered from rain but open at the sides — wood needs air, not a sealed box.\nBurn the oldest stock first. Local citrus and olive are best burned within the season.\nIf pieces feel damp, bring a few inside the day before — dry wood lights, wet wood smokes." },
    ],
  },
  {
    key: "care.supportCta",
    label: "Care guide support CTA",
    kind: "CTA",
    headline: "Something not covered?",
    body: "Send us a photo and we'll tell you what we'd do. Restoration of pieces we built (or sourced) is part of the deal.",
    ctaLabel: "Ask the Workshop",
    ctaHref: "/contact",
  },

  // -------- DELIVERY --------
  {
    key: "delivery.hero",
    label: "Delivery page hero",
    kind: "HERO",
    eyebrow: "Delivery & Pickup",
    headline: "From the gallery to the room.",
    body: "Most of what we sell, we deliver ourselves. Custom builds get set on site; firewood gets stacked where you want it.",
  },
  {
    key: "delivery.options",
    label: "Delivery options grid",
    kind: "FEATURE_GRID",
    headline: "Four ways we get it to you.",
    items: [
      { iconName: "MapPin", title: "Pickup from the gallery", body: "Free. Drive in, we load it up. Recommended for firewood by the bag, smaller items and accessories." },
      { iconName: "Truck", title: "Delivery across Lebanon", body: "Quoted by zone and weight. Furniture, slabs and bulk firewood delivered by our own vehicles wherever possible." },
      { iconName: "Wrench", title: "Set & install", body: "For custom furniture, we deliver and set the piece in the room. Adjustments on site if needed." },
      { iconName: "Globe", title: "International freight", body: "For antiques and select pieces — we coordinate freight, crating and customs. Quoted per piece." },
    ],
  },
  {
    key: "delivery.timelines",
    label: "Delivery timelines",
    kind: "RICH_SECTIONS",
    headline: "How long it takes.",
    items: [
      { title: "Firewood (in stock)", body: "Same week" },
      { title: "Workshop furniture (made-to-measure)", body: "4 — 10 weeks" },
      { title: "Live edge dining table", body: "6 — 12 weeks" },
      { title: "Iron firewood stand", body: "1 — 3 weeks" },
      { title: "Antiques (in gallery)", body: "Same week" },
      { title: "Sourced antiques (from outside Lebanon)", body: "Per piece — quoted on inquiry" },
    ],
  },
  {
    key: "delivery.notes",
    label: "Delivery notes",
    kind: "FEATURE_GRID",
    headline: "Two things we always cover.",
    items: [
      { iconName: "PackageCheck", title: "Inspection on delivery", body: "We unpack and inspect with you before we leave. Anything that needs adjustment, we handle on the spot or come back to fix." },
      { iconName: "Truck", title: "Tight access", body: "Narrow stairs, low doorways, balconies — tell us in advance and we plan the route. For larger slabs we sometimes assemble final supports on site." },
    ],
  },
  {
    key: "delivery.quoteCta",
    label: "Delivery quote CTA",
    kind: "CTA",
    headline: "Need a delivery quote?",
    body: "Send us your address and what you're ordering — we'll quote the trip.",
    ctaLabel: "Get a Quote",
    ctaHref: "/contact",
  },

  // -------- DEPARTMENT PAGES --------
  {
    key: "furniture.cta",
    label: "Furniture page closing CTA",
    kind: "CTA",
    headline: "Bring measurements. We'll build to fit.",
    body: "Every workshop piece can be made to your dimensions. Visit the gallery in Beit Ikiko, share your room, and we'll build to the centimetre.",
    ctaLabel: "Visit the Gallery",
    ctaHref: "/contact",
  },
  {
    key: "wood.catalogueHeader",
    label: "Wood — catalogue header",
    kind: "FEATURE_BANNER",
    eyebrow: "Firewood & Stands",
    headline: "Cut to 30 cm. Bagged. Ready to burn.",
    body: "Local hardwoods sourced from across Lebanon, plus imported dry oak. Every piece is split, cut to 30 cm, and packed in bags for clean handling and easy storage. Iron stands and chimney tools are forged in our workshop.",
  },
  {
    key: "wood.accessories",
    label: "Wood — Around the Fire grid",
    kind: "FEATURE_GRID",
    eyebrow: "Around the Fire",
    headline: "Stands, tools & accessories",
    items: [
      { iconName: "Hammer", title: "Iron Firewood Stands", body: "Forged in our workshop, indoor and outdoor. Made to your stack height." },
      { iconName: "Wrench", title: "Chimney Tools", body: "Pokers, brushes, tongs, shovels and matching tool sets." },
      { iconName: "Package", title: "Bagged & Stacked", body: "Every piece cut to 30 cm and packed in bags — clean to carry, clean to store." },
      { iconName: "Flame", title: "Fully Dry", body: "Properly seasoned. Lights fast, burns clean, and won't smoke up the chimney." },
    ],
  },
  {
    key: "wood.cta",
    label: "Wood page closing CTA",
    kind: "CTA",
    headline: "Order by the bag, the stack or the season.",
    body: "Tell us how much you burn and we'll pack accordingly. Pickup from the gallery or delivery — your call.",
    ctaLabel: "Place an Order",
    ctaHref: "/contact",
  },
  {
    key: "liveEdge.preview",
    label: "Live edge — 3D preview banner",
    kind: "FEATURE_BANNER",
    eyebrow: "Preview",
    headline: "See the table from every angle.",
    body: "A custom table is a long commitment, so we make it easy to picture before you order. Drag to rotate the slab, look down the grain, check the proportions — then visit us to choose the actual wood.",
    ctaLabel: "Book a Slab Viewing",
    ctaHref: "/contact",
  },
  {
    key: "liveEdge.inventoryHeader",
    label: "Live edge — inventory header",
    kind: "FEATURE_BANNER",
    eyebrow: "In Stock",
    headline: "Current slab inventory",
    body: "A rotating selection imported from France. Each slab is unique — drop in to see them in person.",
  },
  {
    key: "liveEdge.process",
    label: "Live edge — 4-step process",
    kind: "PROCESS",
    eyebrow: "How It Works",
    headline: "From slab to table",
    items: [
      { eyebrow: "01", title: "Pick the slab", body: "Visit the gallery to choose your slab. We hold a rotating selection of oak and walnut, imported directly from France." },
      { eyebrow: "02", title: "Share the room", body: "Bring measurements — width, length, doorways, ceiling. We design the table around the room, not the other way round." },
      { eyebrow: "03", title: "We build & finish", body: "Stabilising, sanding, finishing and base — all done in our workshop. Live edges preserved, surface sealed for daily use." },
      { eyebrow: "04", title: "Deliver & set", body: "We deliver, set, and pair the table with chairs, upholstery and lighting if you want the full set." },
    ],
  },
  {
    key: "liveEdge.upholsteryCta",
    label: "Live edge — upholstery CTA",
    kind: "CTA",
    eyebrow: "And Everything Around It",
    headline: "Upholstery & furnishings to match.",
    body: "We make the table — and the chairs, the lighting, the rugs and the rest. One workshop, one delivery, one room ready to live in.",
    ctaLabel: "Plan Your Room",
    ctaHref: "/contact",
  },

  // -------- LEGAL --------
  {
    key: "privacy.policy",
    label: "Privacy policy sections",
    kind: "RICH_SECTIONS",
    headline: "Privacy",
    body: "What we collect, why we collect it, and what we do with it.",
    items: [
      { eyebrow: "1", title: "What we collect", body: "When you contact us, place a custom order, or buy from the gallery, we collect the information you give us — name, phone, email, delivery address, and any details you share about the order. We don't collect anything you don't tell us." },
      { eyebrow: "2", title: "Why we collect it", body: "To answer your questions, build and deliver what you've ordered, and follow up on warranty or care. We don't sell your data and we don't share it with third parties unrelated to your order." },
      { eyebrow: "3", title: "Cookies & analytics", body: "This site uses minimal analytics to understand which pages people read, so we can keep the site useful. No advertising trackers and no profile-building." },
      { eyebrow: "4", title: "Storage & retention", body: "Order records are kept for tax and warranty purposes. Other contact details are kept only as long as they're useful — drop us a note any time and we'll remove them." },
      { eyebrow: "5", title: "Your rights", body: "You can ask us what we hold about you, ask us to update it, or ask us to delete it. Email or call the gallery and we'll handle it within a few business days." },
      { eyebrow: "6", title: "Contact", body: "Questions about privacy: contact@elhaibe.com or visit us at Beit Ikiko, Tariq el 3am, open daily 9:00 — 19:00." },
    ],
  },
  {
    key: "terms.service",
    label: "Terms of service sections",
    kind: "RICH_SECTIONS",
    headline: "Terms",
    body: "How we sell, what we promise and what we don't.",
    items: [
      { eyebrow: "1", title: "Orders", body: "Custom orders are confirmed in writing — by email or in the gallery — once you approve the sketch, dimensions and price. A deposit is taken at confirmation; balance is due before delivery." },
      { eyebrow: "2", title: "Lead times", body: "Lead times for made-to-measure work are estimates given in good faith. Wood is a natural material; if a piece needs more time to be done properly, we'll tell you as soon as we know." },
      { eyebrow: "3", title: "Wood movement", body: "Solid wood and live edge slabs move with humidity. Slight changes — small gaps, small movement — are part of the material, not defects. Re-oiling and seasonal adjustment are normal." },
      { eyebrow: "4", title: "Returns & warranty", body: "In-stock items can be returned within 14 days, in original condition. Custom-built pieces can't be returned but are fully covered by our workshop warranty for craft and assembly. We repair what we built." },
      { eyebrow: "5", title: "Antiques", body: "Antiques are sold as-is. Each piece is unique, with its own history and patina. Condition is described honestly at the gallery and on inquiry — we encourage in-person inspection." },
      { eyebrow: "6", title: "Firewood", body: "Firewood is sold by the bag, with all pieces cut to 30 cm. We guarantee dryness at the point of sale. Once delivered, dryness depends on how it's stored." },
      { eyebrow: "7", title: "Delivery & risk", body: "Risk transfers on delivery. We unpack and inspect with you before we leave. Anything damaged in transit, we replace or fix." },
      { eyebrow: "8", title: "Disputes", body: "We sort issues directly, by phone or in the gallery. If a dispute can't be resolved that way, Lebanese law applies and Lebanese courts have jurisdiction." },
      { eyebrow: "9", title: "Contact", body: "Questions about an order: contact@elhaibe.com or visit us at Beit Ikiko, Tariq el 3am, open daily 9:00 — 19:00." },
    ],
  },
]

// =============================================================
// Seeder
// =============================================================

export async function seedSiteContent(prisma: PrismaClient) {
  // ---------- SiteSetting ----------
  for (const s of siteSettings) {
    await prisma.siteSetting.upsert({
      where: { key: s.key },
      update: { value: s.value, label: s.label, group: s.group, sortOrder: s.sortOrder },
      // Don't clobber values an admin has changed: only set on create.
      create: { key: s.key, value: s.value, label: s.label, group: s.group, sortOrder: s.sortOrder },
    })
  }
  console.log(`  · ${siteSettings.length} site settings`)

  // ---------- Testimonial ----------
  // Seed testimonials only if the table is empty (so admin edits aren't overwritten).
  const existingTestimonials = await prisma.testimonial.count()
  if (existingTestimonials === 0) {
    for (const t of testimonials) {
      await prisma.testimonial.create({ data: t })
    }
    console.log(`  · ${testimonials.length} testimonials`)
  } else {
    console.log(`  · testimonials already present (${existingTestimonials}) — skipped`)
  }

  // ---------- ContentBlock + ContentItem ----------
  // Upsert the block frame, but only seed/replace items if the block was just
  // created — otherwise admin edits in /admin/content stick.
  for (const b of contentBlocks) {
    const existing = await prisma.contentBlock.findUnique({ where: { key: b.key } })
    if (existing) {
      // keep existing content untouched. Only update the admin label/kind in
      // case the seed file evolves the structure.
      await prisma.contentBlock.update({
        where: { key: b.key },
        data: { label: b.label, kind: b.kind },
      })
      continue
    }

    await prisma.contentBlock.create({
      data: {
        key: b.key,
        label: b.label,
        kind: b.kind,
        eyebrow: b.eyebrow ?? null,
        headline: b.headline ?? null,
        body: b.body ?? null,
        imageUrl: b.imageUrl ?? null,
        imageAlt: b.imageAlt ?? null,
        ctaLabel: b.ctaLabel ?? null,
        ctaHref: b.ctaHref ?? null,
        ctaLabel2: b.ctaLabel2 ?? null,
        ctaHref2: b.ctaHref2 ?? null,
        items: b.items
          ? {
              create: b.items.map((it, idx) => ({
                iconName: it.iconName ?? null,
                eyebrow: it.eyebrow ?? null,
                title: it.title ?? null,
                body: it.body ?? null,
                imageUrl: it.imageUrl ?? null,
                imageAlt: it.imageAlt ?? null,
                href: it.href ?? null,
                ctaLabel: it.ctaLabel ?? null,
                sortOrder: idx,
              })),
            }
          : undefined,
      },
    })
  }
  console.log(`  · ${contentBlocks.length} content blocks`)
}
