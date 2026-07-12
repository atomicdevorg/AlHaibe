// Seed Galerie Antoine El Haibe with departments, media, and a real starter
// catalogue. Idempotent — safe to run repeatedly.
//
// Run with: bunx prisma db seed   (configured via package.json "prisma.seed")
//        or: npx tsx prisma/seed.ts

import "dotenv/config"
import { randomBytes, scryptSync } from "node:crypto"
import { prisma } from "../lib/prisma"
import { seedSiteContent } from "./seed-content"

// Same format as lib/auth.ts (`salt:hash`, scrypt keylen 64). Duplicated here
// because lib/auth.ts is marked "server-only" and can't be imported in scripts.
function hashPassword(plain: string): string {
  const salt = randomBytes(16).toString("hex")
  const hash = scryptSync(plain, salt, 64).toString("hex")
  return `${salt}:${hash}`
}

type SeedDepartment = {
  slug: string
  name: string
  shortName: string
  tagline: string
  description: string
  blurb: string
  heroImage: string
  highlights: string[]
  sortOrder: number
}

const departments: SeedDepartment[] = [
  {
    slug: "furniture",
    name: "El Haibe Furniture",
    shortName: "Furniture",
    tagline: "Indoor · Outdoor · Antiques",
    blurb:
      "Indoor and outdoor furniture, hand-built in our workshop or carefully sourced — alongside antiques curated from across Europe and the Mediterranean.",
    description:
      "Since 1956 we have built furniture by hand in our own workshop. Today we also source select indoor and outdoor pieces, and bring back antiques from outside Lebanon for collectors and homes that value provenance.",
    heroImage:
      "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?q=80&w=2070&auto=format&fit=crop",
    highlights: [
      "Workshop-built indoor & outdoor furniture",
      "Sourced collections to complement custom work",
      "Antiques curated from outside Lebanon",
      "Custom orders to your measurements",
    ],
    sortOrder: 1,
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
    heroImage:
      "https://images.unsplash.com/photo-1601001435957-74f0958a93c5?q=80&w=2070&auto=format&fit=crop",
    highlights: [
      "Local firewood: oak, pine, citrus, olive",
      "Imported dry oak firewood",
      "Cut to 30 cm and packed in bags",
      "Iron firewood stands · chimney tools & accessories",
    ],
    sortOrder: 2,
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
    heroImage:
      "https://images.unsplash.com/photo-1604578762246-41134e37f9cc?q=80&w=2070&auto=format&fit=crop",
    highlights: [
      "Live edge oak & walnut slabs imported from France",
      "Large dining tables built to order",
      "Full upholstery & matching furnishings",
      "Custom dimensions to fit your space",
    ],
    sortOrder: 3,
  },
]

type SeedField = {
  label: string
  type:
    | "TEXT"
    | "TEXTAREA"
    | "NUMBER"
    | "SELECT"
    | "RADIO"
    | "CHECKBOX"
    | "CHECKBOX_GROUP"
    | "DATE"
    | "FILE"
  required?: boolean
  placeholder?: string
  helpText?: string
  options?: { label: string; value: string }[]
}

type SeedProduct = {
  slug: string
  name: string
  meta?: string
  shortDescription?: string
  description?: string
  price?: number
  priceLabel?: string
  badge?: string
  inStock?: boolean
  isFeatured?: boolean
  sortOrder?: number
  image: { url: string; alt: string; fileName: string }
  fields?: SeedField[]
}

type SeedCatalogue = Record<string, SeedProduct[]>

const catalogue: SeedCatalogue = {
  furniture: [
    {
      slug: "workshop-oak-sideboard",
      name: "Workshop Oak Sideboard",
      meta: "Solid oak · custom dimensions",
      shortDescription:
        "Built in our Beit Ikiko workshop in solid European oak, dovetailed drawers and hand-finished surfaces.",
      description:
        "A sideboard cut to your room. Frame and panels in kiln-dried European oak, drawers dovetailed by hand, brass or oak knobs to choose. Tell us the wall — we'll build to the centimetre.",
      price: 2400,
      badge: "Made to Order",
      isFeatured: true,
      sortOrder: 1,
      image: {
        url: "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?q=80&w=2070&auto=format&fit=crop",
        alt: "Workshop oak sideboard with brass handles",
        fileName: "workshop-oak-sideboard.jpg",
      },
      fields: [
        {
          label: "Length (cm)",
          type: "NUMBER",
          required: true,
          placeholder: "e.g. 180",
          helpText: "Standard runs from 140 to 240 cm.",
        },
        {
          label: "Depth (cm)",
          type: "NUMBER",
          required: true,
          placeholder: "e.g. 45",
        },
        {
          label: "Handle finish",
          type: "SELECT",
          required: true,
          options: [
            { label: "Brushed brass", value: "brass" },
            { label: "Solid oak knob", value: "oak" },
            { label: "Blackened iron", value: "iron" },
          ],
        },
        {
          label: "Notes for the workshop",
          type: "TEXTAREA",
          placeholder: "Anything we should know about the room or finish.",
        },
      ],
    },
    {
      slug: "linen-lounge-sofa",
      name: "Linen Lounge Sofa",
      meta: "Workshop frame · upholstery to spec",
      shortDescription:
        "A workshop-built hardwood frame with deep cushions, dressed in heavy linen of your choice.",
      description:
        "Frame built in solid beech, traditional webbing and feather-down cushions. Choose from our linen swatches at the gallery — neutrals, ochre, oxblood and more.",
      price: 3200,
      isFeatured: true,
      sortOrder: 2,
      image: {
        url: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?q=80&w=2070&auto=format&fit=crop",
        alt: "Linen lounge sofa in a calm living room",
        fileName: "linen-lounge-sofa.jpg",
      },
      fields: [
        {
          label: "Configuration",
          type: "RADIO",
          required: true,
          options: [
            { label: "Two seater (180 cm)", value: "2-seat" },
            { label: "Three seater (220 cm)", value: "3-seat" },
            { label: "Corner (L-shape)", value: "corner" },
          ],
        },
        {
          label: "Linen colour",
          type: "TEXT",
          placeholder: "Visit the gallery to choose, or note a colour family",
        },
      ],
    },
    {
      slug: "walnut-bed-frame",
      name: "Walnut Bed Frame",
      meta: "Solid walnut · queen or king",
      shortDescription:
        "A low platform bed in solid walnut with a soft, hand-rubbed oil finish.",
      description:
        "Solid walnut frame with mortise-and-tenon joinery. Slats included; mattress not. Available in queen or king, custom on request.",
      price: 2100,
      sortOrder: 3,
      image: {
        url: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?q=80&w=2070&auto=format&fit=crop",
        alt: "Walnut platform bed in a quiet bedroom",
        fileName: "walnut-bed-frame.jpg",
      },
      fields: [
        {
          label: "Size",
          type: "SELECT",
          required: true,
          options: [
            { label: "Queen (160 × 200 cm)", value: "queen" },
            { label: "King (180 × 200 cm)", value: "king" },
            { label: "Super King (200 × 200 cm)", value: "super-king" },
          ],
        },
      ],
    },
    {
      slug: "teak-lounge-set",
      name: "Outdoor Teak Lounge Set",
      meta: "Weather-treated · 4 pieces",
      shortDescription:
        "Solid teak frame, weather-treated and ready for the terrace. Cushions in outdoor-grade fabric.",
      description:
        "A four-piece outdoor lounge set: two armchairs, a two-seater and a low table. Built in solid teak, oiled and weather-finished. Cushions in outdoor-grade fabric — we hold a small swatch library at the gallery.",
      price: 4200,
      sortOrder: 4,
      image: {
        url: "https://images.unsplash.com/photo-1567016432779-094069958ea5?q=80&w=2070&auto=format&fit=crop",
        alt: "Outdoor teak lounge set on a stone terrace",
        fileName: "teak-lounge-set.jpg",
      },
    },
    {
      slug: "european-antique-console",
      name: "European Antique Console",
      meta: "Walnut · marble top · c. 1890",
      shortDescription:
        "A 19th century European console, sourced and lightly restored. One of one.",
      description:
        "Late-19th-century European console in walnut with a veined marble top. Lightly restored — original patina preserved. One piece only.",
      priceLabel: "Quoted on viewing",
      badge: "One of One",
      isFeatured: true,
      sortOrder: 5,
      image: {
        url: "https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?q=80&w=2070&auto=format&fit=crop",
        alt: "Antique European walnut console with marble top",
        fileName: "european-antique-console.jpg",
      },
    },
  ],
  wood: [
    {
      slug: "local-oak-firewood",
      name: "Local Oak Firewood",
      meta: "Lebanon · long burn · high heat",
      shortDescription:
        "Lebanese oak, properly seasoned. Long, hot burns with very little smoke.",
      description:
        "Local oak from across Lebanon, split, cut to 30 cm and packed in bags. Long burn, high heat, almost no smoke. Sold by the bag.",
      price: 18,
      badge: "In Stock",
      inStock: true,
      isFeatured: true,
      sortOrder: 1,
      image: {
        url: "https://images.unsplash.com/photo-1601001435957-74f0958a93c5?q=80&w=2070&auto=format&fit=crop",
        alt: "Bagged local oak firewood ready to burn",
        fileName: "local-oak-firewood.jpg",
      },
      fields: [
        {
          label: "Number of bags",
          type: "NUMBER",
          required: true,
          placeholder: "e.g. 10",
          helpText: "Most homes burn 8–15 bags per winter month.",
        },
      ],
    },
    {
      slug: "imported-dry-oak",
      name: "Imported Dry Oak",
      meta: "Europe · dense · clean burn",
      shortDescription:
        "European oak, kiln-dried for clean ignition and very high heat output.",
      description:
        "Imported European oak, kiln-dried under 18% moisture. Lights fast, burns dense and clean — ideal for closed inserts and stoves.",
      price: 26,
      badge: "In Stock",
      inStock: true,
      sortOrder: 2,
      image: {
        url: "https://images.unsplash.com/photo-1542315192-1f61a1792f33?q=80&w=2070&auto=format&fit=crop",
        alt: "Stacked dry oak firewood",
        fileName: "imported-dry-oak.jpg",
      },
      fields: [
        {
          label: "Number of bags",
          type: "NUMBER",
          required: true,
          placeholder: "e.g. 10",
        },
      ],
    },
    {
      slug: "citrus-olive-mix",
      name: "Citrus & Olive Mix",
      meta: "Lebanon · aromatic · steady heat",
      shortDescription:
        "An aromatic mix of citrus and olive — slow, fragrant burns, perfect for evenings.",
      price: 22,
      inStock: true,
      sortOrder: 3,
      image: {
        url: "https://images.unsplash.com/photo-1604335398480-1c3204b3a01c?q=80&w=2070&auto=format&fit=crop",
        alt: "Aromatic citrus and olive firewood",
        fileName: "citrus-olive-mix.jpg",
      },
      fields: [
        {
          label: "Number of bags",
          type: "NUMBER",
          required: true,
        },
      ],
    },
    {
      slug: "iron-firewood-stand",
      name: "Hand-Forged Iron Firewood Stand",
      meta: "Workshop-forged · indoor & outdoor",
      shortDescription:
        "Forged in our workshop. Built to your stack height — small for the hearth, tall for the terrace.",
      description:
        "Forged iron firewood stand in matte black or natural finish. Made to your stack height. Indoor or outdoor — clear-coated against the weather on request.",
      price: 320,
      isFeatured: true,
      sortOrder: 4,
      image: {
        url: "https://images.unsplash.com/photo-1545239351-1141bd82e8a6?q=80&w=2070&auto=format&fit=crop",
        alt: "Hand-forged iron firewood stand by the fireplace",
        fileName: "iron-firewood-stand.jpg",
      },
      fields: [
        {
          label: "Stand height (cm)",
          type: "NUMBER",
          required: true,
          placeholder: "e.g. 70",
        },
        {
          label: "Finish",
          type: "RADIO",
          required: true,
          options: [
            { label: "Matte black", value: "matte-black" },
            { label: "Natural iron", value: "natural" },
            { label: "Outdoor clear coat", value: "outdoor" },
          ],
        },
      ],
    },
  ],
  "live-edge": [
    {
      slug: "french-oak-slab-table",
      name: "French Oak Live Edge Table",
      meta: "Imported French oak · made to measure",
      shortDescription:
        "A dining table built around a single French oak slab. Live edges preserved, surface sealed for daily use.",
      description:
        "Imported French oak slab, finished in our workshop into a dining table to your measurements. Live edges preserved, hand-sanded and oiled. Choose a steel or oak base.",
      priceLabel: "From $4,800",
      badge: "Made to Order",
      isFeatured: true,
      sortOrder: 1,
      image: {
        url: "https://images.unsplash.com/photo-1604578762246-41134e37f9cc?q=80&w=2070&auto=format&fit=crop",
        alt: "French oak live edge dining table",
        fileName: "french-oak-slab-table.jpg",
      },
      fields: [
        {
          label: "Table length (cm)",
          type: "NUMBER",
          required: true,
          placeholder: "e.g. 240",
        },
        {
          label: "Table width (cm)",
          type: "NUMBER",
          required: true,
          placeholder: "e.g. 95",
        },
        {
          label: "Base",
          type: "RADIO",
          required: true,
          options: [
            { label: "Blackened steel — modern", value: "steel" },
            { label: "Solid oak — classic", value: "oak" },
            { label: "I'll decide at the gallery", value: "tbd" },
          ],
        },
        {
          label: "Notes",
          type: "TEXTAREA",
          placeholder: "Room, ceiling height, anything else we should know.",
        },
      ],
    },
    {
      slug: "french-walnut-slab-table",
      name: "French Walnut Live Edge Table",
      meta: "Imported French walnut · made to measure",
      shortDescription:
        "Deep, chocolate-toned walnut with dramatic figure — built into the dining table of your room.",
      description:
        "Imported French walnut slab. Stabilising, sanding, oil finish — all done in our workshop. Choose your base and we'll deliver and set.",
      priceLabel: "From $5,400",
      badge: "Made to Order",
      isFeatured: true,
      sortOrder: 2,
      image: {
        url: "https://images.unsplash.com/photo-1631679706909-1844bbd07221?q=80&w=2070&auto=format&fit=crop",
        alt: "French walnut live edge table with deep grain",
        fileName: "french-walnut-slab-table.jpg",
      },
      fields: [
        {
          label: "Table length (cm)",
          type: "NUMBER",
          required: true,
        },
        {
          label: "Table width (cm)",
          type: "NUMBER",
          required: true,
        },
        {
          label: "Finish",
          type: "RADIO",
          required: true,
          options: [
            { label: "Hard-wax oil — natural", value: "oil" },
            { label: "Matte lacquer — sealed", value: "lacquer" },
          ],
        },
      ],
    },
    {
      slug: "bookmatched-oak-pair",
      name: "Bookmatched Oak Pair",
      meta: "300 × 110 × 5 cm (×2) · mirror-matched",
      shortDescription:
        "Two slabs cut from the same log, mirror-matched. Long banquet tables, joined down the centre.",
      description:
        "Bookmatched French oak slabs — same log, mirror grain. Joined into long banquet tables (up to 6 m). Visit the gallery to see this set in person.",
      priceLabel: "Quoted on viewing",
      badge: "One of One",
      sortOrder: 3,
      image: {
        url: "https://images.unsplash.com/photo-1530603907829-659ab6f23449?q=80&w=2070&auto=format&fit=crop",
        alt: "Bookmatched oak slabs in the workshop",
        fileName: "bookmatched-oak-pair.jpg",
      },
    },
    {
      slug: "walnut-river-void",
      name: "Walnut Slab with River Void",
      meta: "220 × 80 × 7 cm · natural void",
      shortDescription:
        "A walnut slab with a natural void running its length. Leave open, fill in resin, or set with a brass strip.",
      priceLabel: "Quoted on viewing",
      badge: "One of One",
      sortOrder: 4,
      image: {
        url: "https://images.unsplash.com/photo-1581338834647-b0fb40704e21?q=80&w=2070&auto=format&fit=crop",
        alt: "Walnut slab with a natural river void",
        fileName: "walnut-river-void.jpg",
      },
    },
  ],
}

async function main() {
  console.log("Seeding Galerie Antoine El Haibe…")

  // ---------- Admin user ----------
  // Registration always creates USER-role accounts, so the first admin has to
  // come from the seed. Credentials from env; password only set on create so
  // a changed password never gets clobbered by re-seeding.
  const adminEmail = (process.env.ADMIN_EMAIL ?? "admin@elhaibe.com").toLowerCase()
  const adminPassword = process.env.ADMIN_PASSWORD

  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } })
  if (existingAdmin) {
    if (existingAdmin.role !== "ADMIN") {
      await prisma.user.update({ where: { id: existingAdmin.id }, data: { role: "ADMIN" } })
      console.log(`  · promoted ${adminEmail} to ADMIN`)
    } else {
      console.log(`  · admin ${adminEmail} already present`)
    }
  } else if (adminPassword) {
    if (adminPassword.length < 8) {
      throw new Error("ADMIN_PASSWORD must be at least 8 characters.")
    }
    await prisma.user.create({
      data: {
        email: adminEmail,
        name: "Gallery Admin",
        role: "ADMIN",
        passwordHash: hashPassword(adminPassword),
      },
    })
    console.log(`  · admin ${adminEmail} created`)
  } else {
    console.warn(
      "  ! No admin user exists and ADMIN_PASSWORD is not set — skipping admin creation.\n" +
        "    Set ADMIN_EMAIL / ADMIN_PASSWORD in .env and re-run the seed to create one.",
    )
  }

  // ---------- Departments ----------
  for (const d of departments) {
    await prisma.department.upsert({
      where: { slug: d.slug },
      update: {
        name: d.name,
        shortName: d.shortName,
        tagline: d.tagline,
        description: d.description,
        blurb: d.blurb,
        heroImage: d.heroImage,
        highlights: d.highlights,
        sortOrder: d.sortOrder,
        isActive: true,
      },
      create: {
        slug: d.slug,
        name: d.name,
        shortName: d.shortName,
        tagline: d.tagline,
        description: d.description,
        blurb: d.blurb,
        heroImage: d.heroImage,
        highlights: d.highlights,
        sortOrder: d.sortOrder,
        isActive: true,
      },
    })
    console.log(`  · department ${d.slug}`)
  }

  const deptRows = await prisma.department.findMany()
  const deptIdBySlug = new Map(deptRows.map((d) => [d.slug, d.id]))

  // ---------- Products ----------
  for (const [slug, products] of Object.entries(catalogue)) {
    const departmentId = deptIdBySlug.get(slug)
    if (!departmentId) continue

    for (const p of products) {
      // Upsert media asset for the product image (idempotent by URL).
      let asset = await prisma.mediaAsset.findFirst({
        where: { url: p.image.url },
      })
      if (!asset) {
        asset = await prisma.mediaAsset.create({
          data: {
            kind: "IMAGE",
            url: p.image.url,
            fileName: p.image.fileName,
          },
        })
      }

      // Upsert product.
      const product = await prisma.product.upsert({
        where: { slug: p.slug },
        update: {
          departmentId,
          name: p.name,
          meta: p.meta ?? null,
          shortDescription: p.shortDescription ?? null,
          description: p.description ?? null,
          price: p.price ?? null,
          priceLabel: p.priceLabel ?? null,
          badge: p.badge ?? null,
          inStock: p.inStock ?? true,
          isPublished: true,
          isFeatured: p.isFeatured ?? false,
          sortOrder: p.sortOrder ?? 0,
        },
        create: {
          departmentId,
          slug: p.slug,
          name: p.name,
          meta: p.meta ?? null,
          shortDescription: p.shortDescription ?? null,
          description: p.description ?? null,
          price: p.price ?? null,
          priceLabel: p.priceLabel ?? null,
          badge: p.badge ?? null,
          inStock: p.inStock ?? true,
          isPublished: true,
          isFeatured: p.isFeatured ?? false,
          sortOrder: p.sortOrder ?? 0,
        },
      })

      // Replace product images with this one primary image.
      await prisma.productImage.deleteMany({ where: { productId: product.id } })
      await prisma.productImage.create({
        data: {
          productId: product.id,
          assetId: asset.id,
          alt: p.image.alt,
          sortOrder: 0,
          isPrimary: true,
        },
      })

      // Replace product fields with the seed-defined set.
      const existingFields = await prisma.productField.findMany({
        where: { productId: product.id },
        select: { id: true },
      })
      if (existingFields.length > 0) {
        await prisma.productField.deleteMany({
          where: { productId: product.id },
        })
      }

      if (p.fields && p.fields.length > 0) {
        for (let i = 0; i < p.fields.length; i++) {
          const f = p.fields[i]
          await prisma.productField.create({
            data: {
              productId: product.id,
              label: f.label,
              type: f.type,
              required: f.required ?? false,
              placeholder: f.placeholder ?? null,
              helpText: f.helpText ?? null,
              sortOrder: i,
              options: f.options
                ? {
                    create: f.options.map((o, idx) => ({
                      label: o.label,
                      value: o.value,
                      sortOrder: idx,
                    })),
                  }
                : undefined,
            },
          })
        }
      }

      console.log(`  · product ${p.slug}`)
    }
  }

  // ---------- Editable site content ----------
  console.log("Seeding site content…")
  await seedSiteContent(prisma)

  console.log("Done.")
}

main()
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
