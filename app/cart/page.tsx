import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { readCart } from "@/lib/cart"
import { CartLines } from "./cart-lines"

export const metadata = {
  title: "Your cart — Galerie Antoine El Haibe",
}

export const dynamic = "force-dynamic"

export default async function CartPage() {
  const cart = await readCart()
  const lines = cart?.lines ?? []
  const empty = lines.length === 0

  return (
    <>
      <Header />
      <main className="pt-32 pb-20 lg:pt-40">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 pb-8 border-b border-border">
            <p className="text-[11px] tracking-[0.25em] uppercase text-primary mb-2">Your cart</p>
            <h1 className="font-serif text-4xl lg:text-5xl font-medium">
              {empty ? "Your cart is empty" : `${cart!.itemCount} ${cart!.itemCount === 1 ? "piece" : "pieces"}`}
            </h1>
          </div>

          {empty ? (
            <div className="py-16 text-center">
              <p className="text-muted-foreground mb-6">
                Browse the gallery to start your selection.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <Link
                  href="/furniture"
                  className="border border-foreground px-6 py-2.5 text-xs tracking-[0.2em] uppercase hover:bg-foreground hover:text-background transition-colors"
                >
                  Furniture
                </Link>
                <Link
                  href="/wood"
                  className="border border-foreground px-6 py-2.5 text-xs tracking-[0.2em] uppercase hover:bg-foreground hover:text-background transition-colors"
                >
                  Wood
                </Link>
                <Link
                  href="/live-edge"
                  className="border border-foreground px-6 py-2.5 text-xs tracking-[0.2em] uppercase hover:bg-foreground hover:text-background transition-colors"
                >
                  Live Edge
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid lg:grid-cols-[1fr_360px] gap-12">
              <CartLines lines={lines} currency={cart!.currency} />

              {/* Summary */}
              <aside className="lg:sticky lg:top-32 lg:self-start border border-border p-6 bg-secondary/20">
                <h2 className="font-serif text-xl font-medium mb-5 pb-4 border-b border-border">
                  Order summary
                </h2>

                <dl className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Subtotal</dt>
                    <dd>
                      {cart!.currency} {cart!.subtotal.toLocaleString()}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Delivery</dt>
                    <dd className="text-muted-foreground italic text-xs">Calculated at checkout</dd>
                  </div>
                </dl>

                <Link
                  href="/checkout"
                  className="mt-6 block bg-foreground text-background py-3.5 text-center text-xs tracking-[0.2em] uppercase hover:bg-foreground/90 transition-colors"
                >
                  Continue to checkout
                </Link>

                <p className="mt-4 text-[11px] text-muted-foreground leading-relaxed text-center">
                  Final pricing — including delivery within Lebanon — is confirmed by our team
                  before any payment.
                </p>
              </aside>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}
