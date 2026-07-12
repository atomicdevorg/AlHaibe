"use client"

import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion"
import { useRef, type ReactNode } from "react"

export function BrandsHeading({
  eyebrow,
  headline,
  body,
}: {
  eyebrow: string
  headline: string
  body: string
}) {
  return (
    <motion.div
      className="text-center mb-16"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.8 }}
    >
      <p className="text-[11px] font-medium tracking-[0.25em] text-primary uppercase mb-4">
        {eyebrow}
      </p>
      <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-foreground text-balance">
        {headline}
      </h2>
      <p className="mt-5 text-muted-foreground max-w-2xl mx-auto leading-relaxed">
        {body}
      </p>
    </motion.div>
  )
}

export function BrandsCard({
  index,
  children,
}: {
  index: number
  children: ReactNode
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.7, delay: index * 0.1 }}
    >
      {children}
    </motion.div>
  )
}

export function BrandsScrollLine() {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  })
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [60, -60])

  return (
    <motion.div
      ref={ref}
      className="flex justify-center mt-16"
      style={{ y }}
      aria-hidden
    >
      <div className="w-px h-24 bg-gradient-to-b from-border to-transparent" />
    </motion.div>
  )
}
