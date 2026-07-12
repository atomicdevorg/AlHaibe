import Link from "next/link"
import { notFound } from "next/navigation"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { getOrderByNumber } from "@/lib/orders"

export default async function ConfirmationPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>
}) {
  const { orderNumber } = await params
  const order = await getOrderByNumber(orderNumber)
  if (!order) notFound()

  return (
    <>
      <Header />
      <main className="pt-32 pb-20 lg:pt-40">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-[11px] tracking-[0.25em] uppercase text-primary mb-3">
            Thank you
          </p>
          <h1 className="font-serif text-4xl lg:text-5xl font-medium leading-tight">
            Your order is with us.
          </h1>
          <p className="mt-5 text-muted-foreground leading-relaxed">
            We've received your request, {order.customerName.split(" ")[0]}. Our team will be in
            touch shortly to confirm pricing, delivery and payment.
          </p>

          <div className="mt-10 inline-block border border-border px-8 py-6">
            <p className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground mb-2">
              Order reference
            </p>
            <p className="font-mono text-lg tracking-wider">{order.orderNumber}</p>
          </div>

          <div className="mt-12 flex flex-wrap justify-center gap-3">
            {order.userId ? (
              <Link
                href={`/account/orders/${order.orderNumber}`}
                className="bg-foreground text-background px-6 py-3 text-xs tracking-[0.2em] uppercase hover:bg-foreground/90 transition-colors"
              >
                View order details
              </Link>
            ) : (
              <Link
                href="/register"
                className="bg-foreground text-background px-6 py-3 text-xs tracking-[0.2em] uppercase hover:bg-foreground/90 transition-colors"
              >
                Create an account to track it
              </Link>
            )}
            <Link
              href="/"
              className="border border-foreground px-6 py-3 text-xs tracking-[0.2em] uppercase hover:bg-foreground hover:text-background transition-colors"
            >
              Return home
            </Link>
          </div>

          <p className="mt-12 text-xs text-muted-foreground">
            A copy was sent to {order.customerEmail}.
          </p>
        </div>
      </main>
      <Footer />
    </>
  )
}
