import { prisma } from "@/lib/prisma"
import Link from "next/link"
import { SettingsForm } from "./settings-form"
import { CreateSettingForm } from "./create-form"

export const dynamic = "force-dynamic"

const GROUP_LABELS: Record<string, string> = {
  general: "General",
  address: "Address",
  hours: "Hours",
  contact: "Contact",
  social: "Social",
  other: "Other",
}

export default async function AdminSitePage() {
  const rows = await prisma.siteSetting.findMany({
    orderBy: [{ group: "asc" }, { sortOrder: "asc" }, { key: "asc" }],
  })

  // Group rows by `group`
  const groups = new Map<string, typeof rows>()
  for (const r of rows) {
    const g = r.group ?? "other"
    if (!groups.has(g)) groups.set(g, [])
    groups.get(g)!.push(r)
  }

  return (
    <div className="space-y-10">
      <header className="flex items-start justify-between">
        <div>
          <p className="text-[11px] tracking-[0.25em] uppercase text-muted-foreground mb-2">
            Configuration
          </p>
          <h1 className="font-serif text-3xl lg:text-4xl font-medium">
            Site settings
          </h1>
          <p className="mt-2 text-sm text-muted-foreground max-w-xl">
            Key/value pairs used across the site — name, address, hours, contact
            details, social handles. Changes appear within a few seconds.
          </p>
        </div>
        <Link
          href="/admin/site/docs"
          className="bg-foreground text-background px-4 py-2 text-xs tracking-[0.1em] uppercase inline-block"
        >
          View Docs
        </Link>
      </header>

      <div className="grid lg:grid-cols-[1fr_360px] gap-8 items-start">
        <div className="space-y-8">
          {[...groups.entries()].map(([groupKey, items]) => (
            <section
              key={groupKey}
              className="bg-background border border-border"
            >
              <h2 className="px-5 py-4 border-b border-border font-serif text-lg">
                {GROUP_LABELS[groupKey] ?? groupKey}
              </h2>
              <SettingsForm
                rows={items.map((i) => ({
                  key: i.key,
                  value: i.value,
                  label: i.label,
                }))}
              />
            </section>
          ))}
        </div>

        <CreateSettingForm />
      </div>
    </div>
  )
}
