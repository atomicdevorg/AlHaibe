"use client"

import { motion } from "framer-motion"
import type { ReactNode } from "react"

export function TestimonialHeading({
  eyebrow,
  headline,
}: {
  eyebrow: string
  headline: string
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
      <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-foreground">
        {headline}
      </h2>
    </motion.div>
  )
}

export function TestimonialCard({
  children,
  index,
}: {
  children: ReactNode
  index: number
}) {
  return (
    <motion.div
      className="bg-background p-8 border border-border/30 relative"
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.7, delay: index * 0.1 }}
    >
      {children}
    </motion.div>
  )
}
