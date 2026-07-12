import Link from "next/link"
import { notFound } from "next/navigation"
import { getOrderByNumber } from "@/lib/orders"
import { OrderControls } from "./order-controls"

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>
}) {
  const { orderNumber } = await params
  const order = await getOrderByNumber(orderNumber)
  if (!order) notFound()

  const placed = new Date(order.placedAt).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })

  return (
    <div className="space-y-10">
      <div>
        <Link
          href="/admin/orders"
          className="text-xs tracking-[0.2em] uppercase text-muted-foreground hover:text-foreground transition-colors"
        >
          ← Back to orders
        </Link>
        <div className="mt-3 flex items-end justify-between flex-wrap gap-4">
          <div>
            <p className="font-mono text-xs tracking-wider text-muted-foreground">
              {order.orderNumber}
            </p>
            <h1 className="mt-1 font-serif text-3xl lg:text-4xl font-medium">
              {order.customerName}
            </h1>
            <p className="text-xs text-muted-foreground mt-1">Placed {placed}</p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_360px] gap-8 items-start">
        {/* Items */}
        <div className="bg-background border border-border">
          <div className="px-6 py-4 border-b border-border">
            <h2 className="font-serif text-lg font-medium">Items</h2>
          </div>
          <ul className="divide-y divide-border">
            {order.items.map((item) => (
              <li key={item.id} className="p-5 flex gap-4">
                {item.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.imageUrl}
                    alt=""
                    className="h-20 w-20 object-cover bg-secondary flex-shrink-0"
                  />
                ) : (
                  <div className="h-20 w-20 bg-secondary flex-shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground">
                    {item.departmentName}
                  </p>
                  <p className="font-serif">{item.productName}</p>
                  {item.productMeta && (
                    <p className="text-xs text-muted-foreground italic">
                      {item.productMeta}
                    </p>
                  )}
                  {item.fieldValues.length > 0 && (
                    <dl className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs">
                      {item.fieldValues.map((v) => (
                        <div key={v.id} className="flex gap-2">
                          <dt className="text-muted-foreground">{v.label}:</dt>
                          <dd className="text-foreground truncate">{v.value}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  <div className="mt-2 flex justify-between items-baseline text-sm">
                    <span className="text-muted-foreground">Qty {item.quantity}</span>
                    <span>
                      {order.currency} {Number(item.lineTotal).toLocaleString()}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="px-6 py-4 border-t border-border space-y-1.5 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>
                {order.currency} {Number(order.subtotal).toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Delivery</span>
              <span>
                {order.currency} {Number(order.deliveryFee).toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between font-medium border-t border-border pt-2 mt-2">
              <span>Total</span>
              <span>
                {order.currency} {Number(order.total).toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <OrderControls
            orderId={order.id}
            status={order.status}
            paymentStatus={order.paymentStatus}
            deliveryFee={Number(order.deliveryFee)}
            internalNotes={order.internalNotes ?? ""}
          />

          <section className="bg-background border border-border p-5 text-sm space-y-2">
            <p className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground">
              Customer
            </p>
            <p>{order.customerName}</p>
            <p>
              <a
                href={`mailto:${order.customerEmail}`}
                className="underline underline-offset-2 break-all"
              >
                {order.customerEmail}
              </a>
            </p>
            {order.customerPhone && (
              <p>
                <a
                  href={`tel:${order.customerPhone}`}
                  className="underline underline-offset-2"
                >
                  {order.customerPhone}
                </a>
              </p>
            )}
          </section>

          <section className="bg-background border border-border p-5 text-sm space-y-2">
            <p className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground">
              {order.fulfillment === "PICKUP" ? "Collection" : "Delivery"}
            </p>
            {order.fulfillment === "PICKUP" ? (
              <p>From the showroom — Beit Ikiko, Tariq el 3am</p>
            ) : (
              <>
                {order.deliveryAddress && <p>{order.deliveryAddress}</p>}
                {(order.deliveryCity || order.deliveryPostal) && (
                  <p>
                    {[order.deliveryCity, order.deliveryPostal]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                )}
                {order.deliveryCountry && <p>{order.deliveryCountry}</p>}
                {order.deliveryNotes && (
                  <p className="text-xs text-muted-foreground italic mt-2">
                    {order.deliveryNotes}
                  </p>
                )}
              </>
            )}
          </section>

          {order.customerNotes && (
            <section className="bg-background border border-border p-5 text-sm">
              <p className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground mb-2">
                Customer notes
              </p>
              <p className="leading-relaxed whitespace-pre-line">
                {order.customerNotes}
              </p>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
