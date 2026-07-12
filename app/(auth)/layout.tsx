import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { site } from "@/lib/site"

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <Header />
      <main className="pt-32 pb-16 lg:pt-40 lg:pb-24 min-h-screen">
        <div className="mx-auto max-w-md px-4 sm:px-6">
          <div className="text-center mb-10">
            <Link href="/" className="inline-flex flex-col leading-tight">
              <span className="font-serif text-2xl font-medium tracking-tight text-foreground">
                Galerie Antoine El Haibe
              </span>
              <span className="text-[10px] tracking-[0.25em] uppercase text-muted-foreground mt-0.5">
                Est. {site.founded}
              </span>
            </Link>
          </div>
          {children}
        </div>
      </main>
      <Footer />
    </>
  )
}
