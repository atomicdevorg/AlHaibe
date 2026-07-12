import { prisma } from "@/lib/prisma"
import { TestimonialRow } from "./testimonial-row"
import { TestimonialCreateForm } from "./create-form"

export const dynamic = "force-dynamic"

export default async function AdminTestimonialsPage() {
  const [testimonials, departments] = await Promise.all([
    prisma.testimonial.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
    prisma.department.findMany({
      orderBy: { sortOrder: "asc" },
      select: { slug: true, name: true },
    }),
  ])

  return (
    <div className="space-y-10">
      <header>
        <p className="text-[11px] tracking-[0.25em] uppercase text-muted-foreground mb-2">
          Social proof
        </p>
        <h1 className="font-serif text-3xl lg:text-4xl font-medium">
          Testimonials
        </h1>
        <p className="mt-2 text-sm text-muted-foreground max-w-xl">
          Quotes shown on the home page and (optionally) the relevant
          department page. Unpublished items stay drafted but invisible.
        </p>
      </header>

      <div className="grid lg:grid-cols-[1fr_360px] gap-8 items-start">
        <div className="bg-background border border-border">
          {testimonials.length === 0 ? (
            <p className="p-12 text-center text-sm text-muted-foreground">
              No testimonials yet.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {testimonials.map((t) => (
                <TestimonialRow
                  key={t.id}
                  id={t.id}
                  quote={t.quote}
                  authorName={t.authorName}
                  authorContext={t.authorContext ?? ""}
                  rating={t.rating}
                  departmentSlug={t.departmentSlug ?? ""}
                  isPublished={t.isPublished}
                  departments={departments}
                />
              ))}
            </ul>
          )}
        </div>

        <TestimonialCreateForm departments={departments} />
      </div>
    </div>
  )
}
