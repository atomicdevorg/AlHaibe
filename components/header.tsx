import { getCurrentUser } from "@/lib/auth"
import { readCart } from "@/lib/cart"
import { listDepartments } from "@/lib/catalog"
import { HeaderClient } from "./header-client"

export async function Header() {
  const [user, cart, departments] = await Promise.all([
    getCurrentUser(),
    readCart(),
    listDepartments(),
  ])

  return (
    <HeaderClient
      user={
        user
          ? {
              name: user.name ?? user.email,
              email: user.email,
              role: user.role,
            }
          : null
      }
      cartCount={cart?.itemCount ?? 0}
      departments={departments.map((d) => ({
        slug: d.slug,
        name: d.name,
        shortName: d.shortName,
        href: d.href,
        tagline: d.tagline,
      }))}
    />
  )
}
