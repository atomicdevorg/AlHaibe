import Link from "next/link"
import { prisma } from "@/lib/prisma"

export default async function AdminDashboard() {
  const [productCount, publishedCount, orderCount, pendingOrders, departments] =
    await Promise.all([
      prisma.product.count(),
      prisma.product.count({ where: { isPublished: true } }),
      prisma.order.count(),
      prisma.order.count({ where: { status: "PENDING" } }),
      prisma.department.findMany({
        orderBy: { sortOrder: "asc" },
        include: { _count: { select: { products: true } } },
      }),
    ])

  const recentOrders = await prisma.order.findMany({
    take: 5,
    orderBy: { placedAt: "desc" },
    select: {
      id: true,
      orderNumber: true,
      customerName: true,
      total: true,
      currency: true,
      status: true,
      placedAt: true,
    },
  })

  const stats = [
    {
      label: "Products",
      value: productCount,
      sub: `${publishedCount} published`,
      href: "/admin/products",
    },
    {
      label: "Orders",
      value: orderCount,
      sub: `${pendingOrders} pending`,
      href: "/admin/orders",
    },
    {
      label: "Departments",
      value: departments.length,
      sub: "active",
      href: "/admin/departments",
    },
  ]

  return (
    <div className="space-y-8 sm:space-y-10">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] tracking-[0.25em] uppercase text-muted-foreground mb-2">
            Overview
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-medium">Dashboard</h1>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex w-full sm:w-auto items-center justify-center bg-foreground text-background px-5 py-2.5 text-xs tracking-[0.2em] uppercase hover:bg-foreground/90 transition-colors"
        >
          + New product
        </Link>
      </header>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="bg-background border border-border p-4 sm:p-6 transition-colors hover:border-foreground/30"
          >
            <p className="text-[10px] tracking-[0.25em] uppercase text-muted-foreground">
              {s.label}
            </p>
            <p className="mt-2 font-serif text-3xl sm:text-4xl font-medium">{s.value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{s.sub}</p>
          </Link>
        ))}
      </div>

      <section className="bg-background border border-border overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-6 sm:py-4">
          <h2 className="font-serif text-base sm:text-lg font-medium">Departments</h2>
          <Link href="/admin/departments" className="shrink-0 text-xs underline underline-offset-2">
            Manage
          </Link>
        </div>
        <ul className="divide-y divide-border">
          {departments.map((d) => (
            <li
              key={d.id}
              className="flex flex-col gap-2 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
            >
              <div className="min-w-0">
                <p className="font-serif">{d.name}</p>
                <p className="text-xs text-muted-foreground truncate">/{d.slug}</p>
              </div>
              <Link
                href={`/admin/products?department=${d.slug}`}
                className="text-sm text-muted-foreground hover:text-foreground sm:shrink-0"
              >
                {d._count.products} {d._count.products === 1 ? "product" : "products"} →
              </Link>
            </li>
          ))}
          {departments.length === 0 && (
            <li className="px-4 py-8 text-center text-sm text-muted-foreground sm:px-6">
              No departments yet.{" "}
              <Link href="/admin/departments" className="underline">Create one</Link>.
            </li>
          )}
        </ul>
      </section>

      <section className="bg-background border border-border overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-6 sm:py-4">
          <h2 className="font-serif text-base sm:text-lg font-medium">Recent orders</h2>
          <Link href="/admin/orders" className="shrink-0 text-xs underline underline-offset-2">
            View all
          </Link>
        </div>
        {recentOrders.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-muted-foreground sm:px-6">
            No orders yet.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {recentOrders.map((o) => (
              <li key={o.id} className="px-4 py-4 sm:px-6">
                <Link
                  href={`/admin/orders/${o.orderNumber}`}
                  className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                >
                  <div className="min-w-0">
                    <p className="font-mono text-xs tracking-wider">{o.orderNumber}</p>
                    <p className="text-sm truncate">{o.customerName}</p>
                  </div>
                  <div className="flex items-center justify-between gap-3 sm:block sm:text-right sm:whitespace-nowrap">
                    <p className="text-sm">
                      {o.currency} {Number(o.total).toLocaleString()}
                    </p>
                    <p className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground">
                      {o.status.replace("_", " ")}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
