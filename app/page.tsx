import { Header } from "@/components/header"
import { Hero } from "@/components/hero"
import { Brands } from "@/components/brands"
import { Categories } from "@/components/categories"
import { Products } from "@/components/products"
import { Testimonials } from "@/components/testimonials"
import { Newsletter } from "@/components/newsletter"
import { Footer } from "@/components/footer"

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background">
      <Header />
      <Hero />
      <Brands />
      <Categories />
      <Products />
      <Testimonials />
      <Newsletter />
      <Footer />
    </main>
  )
}
