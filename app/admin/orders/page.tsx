import Link from "next/link"
import { prisma } from "@/lib/prisma"
import type { OrderStatus } from "@/lib/generated/prisma/client"

export const dynamic = "force-dynamic"

const STATUS_TONE: Record<OrderStatus, string> = {
  PENDING: "bg-amber-500/10 text-amber-700 border-amber-500/30",
  CONFIRMED: "bg-blue-500/10 text-blue-700 border-blue-500/30",
  IN_WORKSHOP: "bg-purple-500/10 text-purple-700 border-purple-500/30",
  READY: "bg-emerald-500/10 text-emerald-700 border-emerald-500/30",
  OUT_FOR_DELIVERY: "bg-emerald-500/10 text-emerald-700 border-emerald-500/30",
  DELIVERED: "bg-emerald-600/10 text-emerald-800 border-emerald-600/30",
  CANCELLED: "bg-zinc-500/10 text-zinc-700 border-zinc-500/30",
}

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>
}) {
  const { status } = await searchParams
  const allowed: OrderStatus[] = [
    "PENDING",
    "CONFIRMED",
    "IN_WORKSHOP",
    "READY",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "CANCELLED",
  ]
  const filterStatus = (allowed as string[]).includes(status ?? "")
    ? (status as OrderStatus)
    : null

  const orders = await prisma.order.findMany({
    where: filterStatus ? { status: filterStatus } : undefined,
    orderBy: { placedAt: "desc" },
    select: {
      id: true,
      orderNumber: true,
      customerName: true,
      customerEmail: true,
      total: true,
      currency: true,
      status: true,
      paymentStatus: true,
      fulfillment: true,
      placedAt: true,
      _count: { select: { items: true } },
    },
  })

  return (
    <div className="space-y-8">
      <header>
        <p className="text-[11px] tracking-[0.25em] uppercase text-muted-foreground mb-2">
          Sales
        </p>
        <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-medium">Orders</h1>
      </header>

      <div className="-mx-4 flex gap-1.5 overflow-x-auto border-b border-border px-4 pb-3 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
        <Link
          href="/admin/orders"
          className={`shrink-0 text-xs tracking-[0.15em] uppercase px-4 py-2 transition-colors ${
            !filterStatus
              ? "bg-foreground text-background"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          All
        </Link>
        {allowed.map((s) => (
          <Link
            key={s}
            href={`/admin/orders?status=${s}`}
            className={`shrink-0 text-xs tracking-[0.15em] uppercase px-4 py-2 transition-colors ${
              filterStatus === s
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {s.replace("_", " ")}
          </Link>
        ))}
      </div>

      <div className="bg-background border border-border">
        {orders.length === 0 ? (
          <p className="p-12 text-center text-sm text-muted-foreground">
            No orders{filterStatus ? ` in this status` : ""}.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {orders.map((o) => {
              const placed = new Date(o.placedAt).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })
              return (
                <li key={o.id}>
                  <Link
                    href={`/admin/orders/${o.orderNumber}`}
                    className="flex flex-col gap-3 p-3 sm:grid sm:grid-cols-[auto_1fr_auto_auto] sm:items-center sm:gap-4 sm:p-4 hover:bg-secondary/40 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-xs tracking-wider text-muted-foreground">
                        {o.orderNumber}
                      </p>
                      <p className="text-[10px] text-muted-foreground">{placed}</p>
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm truncate">{o.customerName}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {o.customerEmail} · {o._count.items}{" "}
                        {o._count.items === 1 ? "piece" : "pieces"}
                      </p>
                    </div>

                    <span
                      className={`inline-block w-fit text-[10px] tracking-[0.2em] uppercase border px-2.5 py-1 sm:justify-self-end ${
                        STATUS_TONE[o.status]
                      }`}
                    >
                      {o.status.replace("_", " ")}
                    </span>

                    <p className="text-sm sm:whitespace-nowrap sm:text-right">
                      {o.currency} {Number(o.total).toLocaleString()}
                    </p>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
