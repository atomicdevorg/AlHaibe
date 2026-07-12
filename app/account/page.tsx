import Link from "next/link"
import { redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/auth"
import { getOrdersForUser } from "@/lib/orders"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { logoutAction } from "../(auth)/actions"

export const metadata = {
  title: "Your account — Galerie Antoine El Haibe",
}

const STATUS_LABEL: Record<string, string> = {
  PENDING: "Pending review",
  CONFIRMED: "Confirmed",
  IN_WORKSHOP: "In our workshop",
  READY: "Ready",
  OUT_FOR_DELIVERY: "Out for delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
}

export default async function AccountPage() {
  const user = await getCurrentUser()
  if (!user) redirect("/login")

  const orders = await getOrdersForUser(user.id)

  return (
    <>
      <Header />
      <main className="pt-32 pb-20 lg:pt-40">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          {/* Header row */}
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-12 pb-8 border-b border-border">
            <div>
              <p className="text-[11px] tracking-[0.25em] uppercase text-primary mb-2">
                Your account
              </p>
              <h1 className="font-serif text-4xl lg:text-5xl font-medium text-foreground">
                {user.name ? `Welcome, ${user.name.split(" ")[0]}` : "Welcome back"}
              </h1>
              <p className="mt-3 text-sm text-muted-foreground">
                Signed in as {user.email}
              </p>
            </div>

            <form action={logoutAction}>
              <button
                type="submit"
                className="text-sm text-muted-foreground hover:text-foreground underline underline-offset-4 transition-colors"
              >
                Sign out
              </button>
            </form>
          </div>

          {/* Quick links */}
          <div className="grid sm:grid-cols-3 gap-3 mb-14">
            <Link href="/cart" className="border border-border hover:border-foreground/30 p-5 transition-colors">
              <p className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground mb-1">Your cart</p>
              <p className="font-serif text-lg">Continue shopping</p>
            </Link>
            <Link href="/contact" className="border border-border hover:border-foreground/30 p-5 transition-colors">
              <p className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground mb-1">Visit us</p>
              <p className="font-serif text-lg">Beit Ikiko showroom</p>
            </Link>
            <Link href="/custom-orders" className="border border-border hover:border-foreground/30 p-5 transition-colors">
              <p className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground mb-1">Bespoke</p>
              <p className="font-serif text-lg">Commission a piece</p>
            </Link>
          </div>

          {/* Orders */}
          <div>
            <h2 className="font-serif text-2xl font-medium mb-6">Your orders</h2>

            {orders.length === 0 ? (
              <div className="border border-dashed border-border py-16 text-center">
                <p className="text-muted-foreground mb-5">You haven't placed an order yet.</p>
                <Link
                  href="/furniture"
                  className="inline-block border border-foreground px-6 py-2.5 text-xs tracking-[0.2em] uppercase hover:bg-foreground hover:text-background transition-colors"
                >
                  Browse the gallery
                </Link>
              </div>
            ) : (
              <ul className="divide-y divide-border border-y border-border">
                {orders.map((order) => {
                  const placed = new Date(order.placedAt).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })
                  const items = order.items.length
                  return (
                    <li key={order.id} className="py-6 sm:py-7">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                          <p className="font-mono text-xs tracking-wider text-muted-foreground">
                            {order.orderNumber}
                          </p>
                          <p className="mt-1 font-serif text-lg">
                            {items} {items === 1 ? "piece" : "pieces"} · {order.currency}{" "}
                            {Number(order.total).toLocaleString()}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">Placed {placed}</p>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-[10px] tracking-[0.2em] uppercase border border-border px-3 py-1.5">
                            {STATUS_LABEL[order.status] ?? order.status}
                          </span>
                          <Link
                            href={`/account/orders/${order.orderNumber}`}
                            className="text-xs tracking-[0.2em] uppercase underline underline-offset-4 hover:text-primary"
                          >
                            View
                          </Link>
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
