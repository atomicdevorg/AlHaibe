import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { departments } from "@/lib/site"
import { departmentLogos } from "@/components/department-logos"
import { ArrowRight } from "lucide-react"

export default function NotFound() {
  return (
    <main className="min-h-screen bg-background flex flex-col">
      <Header />
      <section className="flex-1 flex items-center justify-center pt-32 pb-20">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 text-center">
          <p className="font-serif text-7xl sm:text-8xl text-primary/30 leading-none">
            404
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-foreground mt-6">
            Nothing on the bench at this address.
          </h1>
          <p className="mt-4 text-muted-foreground leading-relaxed">
            The page you're looking for doesn't exist — or it's been moved. Try one of
            the departments, or head back to the gallery.
          </p>

          <div className="mt-10 grid sm:grid-cols-3 gap-3">
            {departments.map((dept) => {
              const Logo = departmentLogos[dept.slug]
              return (
                <Link
                  key={dept.slug}
                  href={dept.href}
                  className="flex items-center gap-3 p-4 border border-border/40 hover:border-foreground/30 hover:bg-secondary/40 transition-all text-left"
                >
                  <span className="flex items-center justify-center w-9 h-9 rounded-full bg-secondary shrink-0">
                    <Logo className="h-4 w-4 text-foreground" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-serif font-medium text-foreground">
                      {dept.shortName}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {dept.tagline}
                    </p>
                  </div>
                </Link>
              )
            })}
          </div>

          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 h-12 px-8 mt-8 bg-foreground text-background text-sm font-medium hover:bg-foreground/90 transition-colors group"
          >
            Back to the Gallery
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </section>
      <Footer />
    </main>
  )
}
