import Link from "next/link"
import { prisma } from "@/lib/prisma"

export const dynamic = "force-dynamic"

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ department?: string }>
}) {
  const { department } = await searchParams

  const departments = await prisma.department.findMany({
    orderBy: { sortOrder: "asc" },
  })

  const dept = department
    ? departments.find((d) => d.slug === department) ?? null
    : null

  const products = await prisma.product.findMany({
    where: dept ? { departmentId: dept.id } : undefined,
    orderBy: [{ updatedAt: "desc" }],
    include: {
      department: true,
      images: { take: 1, orderBy: { sortOrder: "asc" }, include: { asset: true } },
      _count: { select: { fields: true } },
    },
  })

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] tracking-[0.25em] uppercase text-muted-foreground mb-2">
            Catalogue
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-medium">Products</h1>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex w-full sm:w-auto items-center justify-center bg-foreground text-background px-5 py-2.5 text-xs tracking-[0.2em] uppercase hover:bg-foreground/90 transition-colors"
        >
          + New product
        </Link>
      </header>

      <div className="-mx-4 flex gap-1.5 overflow-x-auto border-b border-border px-4 pb-3 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
        <Link
          href="/admin/products"
          className={`shrink-0 text-xs tracking-[0.15em] uppercase px-4 py-2 transition-colors ${
            !dept
              ? "bg-foreground text-background"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          All
        </Link>
        {departments.map((d) => (
          <Link
            key={d.id}
            href={`/admin/products?department=${d.slug}`}
            className={`shrink-0 text-xs tracking-[0.15em] uppercase px-4 py-2 transition-colors ${
              dept?.id === d.id
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {d.name}
          </Link>
        ))}
      </div>

      {/* Table */}
      <div className="bg-background border border-border">
        {products.length === 0 ? (
          <div className="p-12 text-center text-sm text-muted-foreground">
            <p className="mb-4">
              No products{dept ? ` in ${dept.name}` : ""} yet.
            </p>
            <Link
              href="/admin/products/new"
              className="inline-block border border-foreground px-5 py-2.5 text-xs tracking-[0.2em] uppercase hover:bg-foreground hover:text-background transition-colors"
            >
              Create the first one
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {products.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/admin/products/${p.id}`}
                  className="flex items-center gap-3 p-3 sm:gap-4 sm:p-4 hover:bg-secondary/40 transition-colors"
                >
                  {p.images[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.images[0].asset.url}
                      alt=""
                      className="h-14 w-14 object-cover bg-secondary flex-shrink-0"
                    />
                  ) : (
                    <div className="h-14 w-14 bg-secondary flex-shrink-0" />
                  )}

                  <div className="flex-1 min-w-0">
                    <p className="font-serif text-base truncate">{p.name}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {p.department.name} · /{p.slug} · {p._count.fields}{" "}
                      {p._count.fields === 1 ? "field" : "fields"}
                    </p>
                  </div>

                  <div className="text-right text-sm whitespace-nowrap">
                    <p>
                      {p.price !== null
                        ? `${p.currency} ${Number(p.price).toLocaleString()}`
                        : "On request"}
                    </p>
                    <p className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground">
                      {p.isPublished ? "Published" : "Draft"}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
