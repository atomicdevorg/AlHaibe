"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { ArrowRight, Check } from "lucide-react"
import type { Department, DepartmentSlug } from "@/lib/site"
import { departmentLogos } from "@/components/department-logos"

const KNOWN_SLUGS: DepartmentSlug[] = ["furniture", "wood", "live-edge"]
function isKnownSlug(s: string): s is DepartmentSlug {
  return (KNOWN_SLUGS as string[]).includes(s)
}

// Accepts either the legacy hardcoded Department from lib/site (for the
// static furniture/wood/live-edge routes) or a DB-backed shape used by the
// dynamic /[departmentSlug] route. The intersection of fields is what gets
// rendered; missing fields are gracefully omitted.
type DepartmentHeroData = Pick<Department, "name" | "shortName" | "tagline" | "description" | "image"> & {
  // Departments can be created in the admin with any slug, so this is wider
  // than the built-in DepartmentSlug union; unknown slugs just skip the logo.
  slug: string
  highlights?: readonly string[]
}

interface DepartmentHeroProps {
  department: DepartmentHeroData
}

export function DepartmentHero({ department }: DepartmentHeroProps) {
  const Logo = isKnownSlug(department.slug)
    ? departmentLogos[department.slug]
    : null

  return (
    <section className="pt-32 pb-16 lg:pt-40 lg:pb-20 border-b border-border/40 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <div className="flex items-center gap-3 mb-5 text-primary">
              <span className="inline-flex items-center justify-center h-10 w-10 border border-primary/30 rounded-full">
                {Logo ? (
                  <Logo className="h-5 w-5" />
                ) : (
                  <span
                    aria-hidden
                    className="inline-block h-2 w-2 rounded-full bg-primary/60"
                  />
                )}
              </span>
              <span className="text-[11px] font-medium tracking-[0.25em] uppercase">
                Department · {department.shortName}
              </span>
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium leading-[1.1] text-foreground text-balance">
              {department.name}
            </h1>
            <p className="mt-4 text-base text-primary font-medium tracking-wide">
              {department.tagline}
            </p>
            <p className="mt-6 text-lg text-muted-foreground leading-relaxed max-w-xl">
              {department.description}
            </p>

            {department.highlights && department.highlights.length > 0 && (
              <ul className="mt-8 space-y-2.5">
                {department.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-3 text-foreground">
                    <Check className="h-4 w-4 mt-1 text-primary shrink-0" aria-hidden />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-10 flex flex-col sm:flex-row gap-3">
              <Link
                href="/#visit"
                className="inline-flex items-center justify-center gap-2 h-12 px-8 bg-foreground text-background text-sm font-medium hover:bg-foreground/90 transition-colors group"
              >
                Order to Measurements
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="/"
                className="inline-flex items-center justify-center h-12 px-8 border border-foreground/20 text-foreground text-sm font-medium hover:bg-foreground hover:text-background transition-all"
              >
                Back to Gallery
              </Link>
            </div>
          </motion.div>

          <motion.div
            className="relative"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.15 }}
          >
            <div className="relative aspect-[4/5] overflow-hidden bg-muted">
              <img
                src={department.image}
                alt={department.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute -top-4 -right-4 w-24 h-24 border border-border -z-10" />
            <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-secondary -z-10" />
          </motion.div>
        </div>
      </div>
    </section>
  )
}
