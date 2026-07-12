import Link from "next/link"
import { redirect } from "next/navigation"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { readCart } from "@/lib/cart"
import { getCurrentUser } from "@/lib/auth"
import { CheckoutForm } from "./checkout-form"

export const metadata = {
  title: "Checkout — Galerie Antoine El Haibe",
}

export const dynamic = "force-dynamic"

export default async function CheckoutPage() {
  const cart = await readCart()
  if (!cart || cart.lines.length === 0) {
    redirect("/cart")
  }

  const user = await getCurrentUser()

  return (
    <>
      <Header />
      <main className="pt-32 pb-20 lg:pt-40">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 pb-8 border-b border-border">
            <p className="text-[11px] tracking-[0.25em] uppercase text-primary mb-2">Checkout</p>
            <h1 className="font-serif text-4xl lg:text-5xl font-medium">Confirm your order</h1>
            <p className="mt-3 text-sm text-muted-foreground max-w-2xl">
              Place your request below. Our team will confirm pricing — including any delivery
              charges within Lebanon — and arrange payment with you directly.
            </p>
          </div>

          <div className="grid lg:grid-cols-[1fr_360px] gap-12">
            <CheckoutForm
              defaultName={user?.name ?? ""}
              defaultEmail={user?.email ?? ""}
              defaultPhone={user?.phone ?? ""}
            />

            {/* Summary */}
            <aside className="lg:sticky lg:top-32 lg:self-start border border-border p-6 bg-secondary/20">
              <h2 className="font-serif text-xl font-medium mb-5 pb-4 border-b border-border">
                Your order
              </h2>

              <ul className="space-y-4 mb-6 max-h-80 overflow-y-auto pr-1">
                {cart.lines.map((line) => (
                  <li key={line.id} className="flex gap-3 text-sm">
                    {line.product.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={line.product.image}
                        alt=""
                        className="h-14 w-14 object-cover bg-secondary flex-shrink-0"
                      />
                    ) : (
                      <div className="h-14 w-14 bg-secondary flex-shrink-0" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-serif truncate">{line.product.name}</p>
                      <p className="text-xs text-muted-foreground">Qty {line.quantity}</p>
                    </div>
                    <p className="text-sm whitespace-nowrap">
                      {line.unitPrice
                        ? `${cart.currency} ${(line.unitPrice * line.quantity).toLocaleString()}`
                        : "—"}
                    </p>
                  </li>
                ))}
              </ul>

              <dl className="space-y-2 text-sm border-t border-border pt-4">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Subtotal</dt>
                  <dd>
                    {cart.currency} {cart.subtotal.toLocaleString()}
                  </dd>
                </div>
                <div className="flex justify-between text-xs">
                  <dt className="text-muted-foreground">Delivery</dt>
                  <dd className="text-muted-foreground italic">Confirmed by our team</dd>
                </div>
              </dl>

              <p className="mt-5 text-[11px] text-muted-foreground leading-relaxed">
                By placing this order you authorise us to contact you to finalise pricing,
                delivery and payment.{" "}
                <Link href="/terms" className="underline underline-offset-2">
                  Terms
                </Link>
                .
              </p>
            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
