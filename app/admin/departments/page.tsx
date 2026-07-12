import { prisma } from "@/lib/prisma"
import { DepartmentCreateForm } from "./create-form"
import { DepartmentRow } from "./department-row"

export const dynamic = "force-dynamic"

export default async function AdminDepartmentsPage() {
  const departments = await prisma.department.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { products: true } } },
  })

  return (
    <div className="space-y-10">
      <header>
        <p className="text-[11px] tracking-[0.25em] uppercase text-muted-foreground mb-2">
          Catalogue
        </p>
        <h1 className="font-serif text-3xl lg:text-4xl font-medium">Departments</h1>
        <p className="mt-2 text-sm text-muted-foreground max-w-xl">
          Top-level groupings used to organise products on the site. Products belong
          to exactly one department.
        </p>
      </header>

      <div className="grid lg:grid-cols-[1fr_360px] gap-8 items-start">
        <div className="bg-background border border-border">
          {departments.length === 0 ? (
            <p className="p-12 text-center text-sm text-muted-foreground">
              No departments yet.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {departments.map((d) => (
                <DepartmentRow
                  key={d.id}
                  id={d.id}
                  slug={d.slug}
                  name={d.name}
                  tagline={d.tagline ?? ""}
                  description={d.description ?? ""}
                  productCount={d._count.products}
                />
              ))}
            </ul>
          )}
        </div>

        <DepartmentCreateForm />
      </div>
    </div>
  )
}
