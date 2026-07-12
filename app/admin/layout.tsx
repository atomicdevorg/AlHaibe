import { redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/auth"
import { AdminMobileHeader, AdminSidebar } from "@/components/admin/admin-nav"

export const metadata = {
  title: "Admin — Galerie Antoine El Haibe",
}

const nav = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/departments", label: "Departments" },
  { href: "/admin/media", label: "Media" },
  { href: "/admin/content", label: "Content" },
  { href: "/admin/testimonials", label: "Testimonials" },
  { href: "/admin/site", label: "Site settings" },
]

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getCurrentUser()
  if (!user) redirect("/login?next=/admin")
  if (user.role !== "ADMIN") redirect("/account")

  return (
    <div className="min-h-screen bg-secondary/30 flex">
      <AdminSidebar nav={nav} user={{ name: user.name ?? user.email, email: user.email }} />
      <AdminMobileHeader nav={nav} user={{ name: user.name ?? user.email }} />

      <main className="flex-1 min-w-0 w-full lg:ml-64 pt-[calc(3.5rem+env(safe-area-inset-top))] lg:pt-0">
        <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
          {children}
        </div>
      </main>
    </div>
  )
}
