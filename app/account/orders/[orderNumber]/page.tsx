import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/auth"
import { getOrderByNumber } from "@/lib/orders"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>
}) {
  const { orderNumber } = await params
  const user = await getCurrentUser()
  if (!user) redirect("/login")

  const order = await getOrderByNumber(orderNumber)
  if (!order) notFound()
  if (order.userId !== user.id && user.role !== "ADMIN") notFound()

  const placed = new Date(order.placedAt).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })

  return (
    <>
      <Header />
      <main className="pt-32 pb-20 lg:pt-40">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/account"
            className="text-xs tracking-[0.2em] uppercase text-muted-foreground hover:text-foreground transition-colors"
          >
            ← Back to account
          </Link>

          <div className="mt-6 mb-10 pb-8 border-b border-border">
            <p className="font-mono text-xs tracking-wider text-muted-foreground">{order.orderNumber}</p>
            <h1 className="mt-2 font-serif text-4xl font-medium">Your order</h1>
            <p className="mt-3 text-sm text-muted-foreground">Placed {placed}</p>
          </div>

          {/* Items */}
          <ul className="divide-y divide-border border-y border-border mb-10">
            {order.items.map((item) => (
              <li key={item.id} className="py-6 flex gap-5">
                {item.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.imageUrl}
                    alt=""
                    className="h-24 w-24 object-cover bg-secondary flex-shrink-0"
                  />
                ) : (
                  <div className="h-24 w-24 bg-secondary flex-shrink-0" />
                )}

                <div className="flex-1 min-w-0">
                  <p className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground">
                    {item.departmentName}
                  </p>
                  <p className="font-serif text-lg mt-0.5">{item.productName}</p>
                  {item.productMeta && (
                    <p className="text-xs text-muted-foreground italic">{item.productMeta}</p>
                  )}

                  {item.fieldValues.length > 0 && (
                    <dl className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                      {item.fieldValues.map((v) => (
                        <div key={v.id} className="flex gap-2">
                          <dt className="text-muted-foreground">{v.label}:</dt>
                          <dd className="text-foreground truncate">{v.value}</dd>
                        </div>
                      ))}
                    </dl>
                  )}

                  <div className="mt-3 flex items-baseline justify-between gap-3 text-sm">
                    <span className="text-muted-foreground">Qty {item.quantity}</span>
                    <span className="font-medium">
                      {order.currency} {Number(item.lineTotal).toLocaleString()}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          {/* Totals */}
          <dl className="space-y-2 text-sm border-b border-border pb-6">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd>{order.currency} {Number(order.subtotal).toLocaleString()}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Delivery</dt>
              <dd>
                {Number(order.deliveryFee) === 0
                  ? "Free / collection"
                  : `${order.currency} ${Number(order.deliveryFee).toLocaleString()}`}
              </dd>
            </div>
            <div className="flex justify-between text-base font-medium pt-2 border-t border-border/40">
              <dt>Total</dt>
              <dd>{order.currency} {Number(order.total).toLocaleString()}</dd>
            </div>
          </dl>

          {/* Customer + delivery */}
          <div className="grid sm:grid-cols-2 gap-8 mt-8 text-sm">
            <div>
              <p className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground mb-2">Customer</p>
              <p>{order.customerName}</p>
              <p className="text-muted-foreground">{order.customerEmail}</p>
              {order.customerPhone && <p className="text-muted-foreground">{order.customerPhone}</p>}
            </div>
            <div>
              <p className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground mb-2">
                {order.fulfillment === "PICKUP" ? "Collection" : "Delivery"}
              </p>
              {order.fulfillment === "PICKUP" ? (
                <p>From the showroom — Beit Ikiko, Tariq el 3am</p>
              ) : (
                <>
                  {order.deliveryAddress && <p>{order.deliveryAddress}</p>}
                  {(order.deliveryCity || order.deliveryPostal) && (
                    <p>{[order.deliveryCity, order.deliveryPostal].filter(Boolean).join(", ")}</p>
                  )}
                  {order.deliveryCountry && <p>{order.deliveryCountry}</p>}
                </>
              )}
            </div>
          </div>

          {order.customerNotes && (
            <div className="mt-8 p-5 border border-border bg-secondary/30 text-sm">
              <p className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground mb-2">
                Notes you left us
              </p>
              <p className="leading-relaxed whitespace-pre-line">{order.customerNotes}</p>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}
