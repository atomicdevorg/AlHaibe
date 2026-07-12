import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { listDepartments } from "@/lib/catalog"
import { getContentBlock } from "@/lib/content"
import { departmentLogos } from "@/components/department-logos"
import type { DepartmentSlug } from "@/lib/site"
import {
  BrandsHeading,
  BrandsCard,
  BrandsScrollLine,
} from "@/components/brands-client"

const KNOWN_SLUGS: DepartmentSlug[] = ["furniture", "wood", "live-edge"]
function isKnownSlug(s: string): s is DepartmentSlug {
  return (KNOWN_SLUGS as string[]).includes(s)
}

export async function Brands() {
  const [departments, block] = await Promise.all([
    listDepartments(),
    getContentBlock("home.brands"),
  ])

  if (departments.length === 0) return null

  const eyebrow = block?.eyebrow ?? "The Gallery"
  const headline = block?.headline ?? "Three Departments, One Workshop"
  const body =
    block?.body ??
    "Furniture built and curated, dry firewood cut and bagged, and live edge slabs imported from France — all from the same hands and the same gallery in Beit Ikiko."

  return (
    <section className="py-24 bg-background overflow-hidden" id="departments">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <BrandsHeading eyebrow={eyebrow} headline={headline} body={body} />

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {departments.map((dept, index) => {
            const Logo = isKnownSlug(dept.slug) ? departmentLogos[dept.slug] : null
            const image =
              dept.heroImage ??
              "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?q=80&w=2070&auto=format&fit=crop"

            return (
              <BrandsCard key={dept.slug} index={index}>
                <Link href={dept.href} className="group block overflow-hidden">
                  <div className="aspect-[3/4] overflow-hidden bg-muted relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={image}
                      alt={dept.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-foreground/75 via-foreground/20 to-transparent" />

                    <div className="absolute top-4 left-4 flex items-center justify-center w-10 h-10 bg-background/90 backdrop-blur-sm rounded-full">
                      {Logo ? (
                        <Logo className="h-5 w-5 text-foreground" />
                      ) : (
                        <span
                          aria-hidden
                          className="inline-block h-2.5 w-2.5 rounded-full bg-foreground/60"
                        />
                      )}
                    </div>

                    <div className="absolute bottom-0 left-0 right-0 p-6 text-background">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-serif text-2xl font-medium leading-tight">
                            {dept.name}
                          </h3>
                          <p className="text-[11px] uppercase tracking-[0.15em] opacity-80 mt-1">
                            {dept.tagline}
                          </p>
                        </div>
                        <ArrowUpRight className="h-5 w-5 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                      </div>
                      {dept.blurb && (
                        <p className="text-sm opacity-0 max-h-0 group-hover:opacity-90 group-hover:max-h-24 transition-all duration-500 mt-3 leading-relaxed overflow-hidden">
                          {dept.blurb}
                        </p>
                      )}
                    </div>
                  </div>
                </Link>
              </BrandsCard>
            )
          })}
        </div>

        <BrandsScrollLine />
      </div>
    </section>
  )
}
