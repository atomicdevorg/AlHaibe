"use client"

import { ArrowRight } from "lucide-react"
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion"
import { useRef } from "react"
import Link from "next/link"
import { departmentLogos, LiveEdgeLogo } from "@/components/department-logos"
import type { DepartmentSlug } from "@/lib/site"

const KNOWN_SLUGS: DepartmentSlug[] = ["furniture", "wood", "live-edge"]
function isKnownSlug(s: string): s is DepartmentSlug {
  return (KNOWN_SLUGS as string[]).includes(s)
}

interface Props {
  eyebrow: string
  headline: string
  headlineAccent: string
  body: string
  ctaLabel: string
  ctaHref: string
  ctaLabel2: string
  ctaHref2: string
  imageUrl: string
  imageAlt: string
  cardEyebrow: string
  cardLabel: string
  cardSubLabel: string
  cardContextLabel: string
  stats: { value: string; label: string }[]
  departments: { slug: string; href: string; shortName: string }[]
}

export function HeroClient({
  eyebrow,
  headline,
  headlineAccent,
  body,
  ctaLabel,
  ctaHref,
  ctaLabel2,
  ctaHref2,
  imageUrl,
  imageAlt,
  cardEyebrow,
  cardLabel,
  cardSubLabel,
  cardContextLabel,
  stats,
  departments,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  })

  const imageY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [0, 120])
  const textY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [0, 40])
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0])

  return (
    <section
      ref={containerRef}
      className="relative min-h-screen flex items-center justify-center overflow-hidden pt-24"
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-40 pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-accent/20 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
      </div>

      <motion.div
        className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-24 lg:py-32"
        style={{ opacity }}
      >
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <motion.div
            className="text-center lg:text-left"
            style={{ y: textY }}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <motion.p
              className="text-[11px] font-medium tracking-[0.25em] text-primary uppercase mb-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.6 }}
            >
              {eyebrow}
            </motion.p>
            <motion.h1
              className="font-serif text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-medium leading-[1.1] text-foreground text-balance"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.8 }}
            >
              {headline}
              {headlineAccent && (
                <>
                  {" "}
                  <span className="italic text-primary">{headlineAccent}</span>
                </>
              )}
            </motion.h1>
            <motion.p
              className="mt-6 text-lg text-muted-foreground max-w-xl mx-auto lg:mx-0 leading-relaxed"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.6 }}
            >
              {body}
            </motion.p>

            <motion.div
              className="mt-8 flex flex-col sm:flex-row gap-3 justify-center lg:justify-start"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.6 }}
            >
              <Link
                href={ctaHref}
                className="inline-flex items-center justify-center gap-2 h-12 px-8 bg-foreground text-background text-sm font-medium hover:bg-foreground/90 transition-colors group"
              >
                {ctaLabel}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              {ctaLabel2 && ctaHref2 && (
                <Link
                  href={ctaHref2}
                  className="inline-flex items-center justify-center gap-2 h-12 px-8 border border-foreground/20 text-foreground text-sm font-medium hover:bg-foreground hover:text-background transition-all"
                >
                  {ctaLabel2}
                </Link>
              )}
            </motion.div>

            <motion.div
              className="mt-10 flex flex-wrap items-center gap-3 justify-center lg:justify-start"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.6 }}
            >
              <span className="text-[10px] text-muted-foreground uppercase tracking-[0.15em]">
                Departments:
              </span>
              {departments.map((dept, index) => {
                const Logo = isKnownSlug(dept.slug)
                  ? departmentLogos[dept.slug]
                  : null
                return (
                  <motion.span
                    key={dept.slug}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.9 + index * 0.1, duration: 0.4 }}
                  >
                    <Link
                      href={dept.href}
                      className="inline-flex items-center gap-2 px-3 py-1.5 bg-secondary/60 text-sm text-foreground hover:bg-secondary transition-colors"
                    >
                      {Logo ? (
                        <Logo className="h-3.5 w-3.5" />
                      ) : (
                        <span
                          aria-hidden
                          className="inline-block h-1.5 w-1.5 rounded-full bg-foreground/40"
                        />
                      )}
                      <span className="font-serif">{dept.shortName}</span>
                    </Link>
                  </motion.span>
                )
              })}
            </motion.div>

            <motion.div
              className="mt-10 flex items-center gap-8 justify-center lg:justify-start text-muted-foreground"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2, duration: 0.6 }}
            >
              {stats.map((s, i) => (
                <div key={s.label} className="flex items-center gap-8">
                  {i > 0 && <div className="h-8 w-px bg-border" />}
                  <div className="text-center">
                    <p className="text-2xl font-serif font-medium text-foreground">
                      {s.value}
                    </p>
                    <p className="text-[10px] tracking-[0.1em] uppercase">
                      {s.label}
                    </p>
                  </div>
                </div>
              ))}
            </motion.div>
          </motion.div>

          <motion.div
            className="relative"
            style={{ y: imageY }}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            <div className="relative aspect-[4/5] overflow-hidden bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imageUrl} alt={imageAlt} className="w-full h-full object-cover" />
              <motion.div
                className="absolute bottom-6 left-6 right-6 bg-background/95 backdrop-blur-sm p-5 border border-border/30"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1, duration: 0.6 }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="flex items-center gap-1.5 text-[10px] font-medium tracking-[0.15em] text-primary uppercase">
                    <LiveEdgeLogo className="h-3 w-3" />
                    {cardEyebrow}
                  </span>
                  <span className="text-xs text-muted-foreground">{cardContextLabel}</span>
                </div>
                <p className="font-serif text-lg font-medium text-foreground">
                  {cardLabel}
                </p>
                <p className="text-sm text-primary font-medium mt-1">{cardSubLabel}</p>
              </motion.div>
            </div>
            <div className="absolute -top-4 -right-4 w-24 h-24 border border-border -z-10" />
            <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-secondary -z-10" />
          </motion.div>
        </div>
      </motion.div>

      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 0.6 }}
        aria-hidden
      >
        <motion.div
          className="w-px h-16 bg-gradient-to-b from-foreground/40 to-transparent"
          animate={{ scaleY: [1, 0.5, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      </motion.div>
    </section>
  )
}
