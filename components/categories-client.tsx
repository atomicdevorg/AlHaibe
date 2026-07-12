"use client"

import { motion } from "framer-motion"

export function CategoriesHeading({
  eyebrow,
  headline,
}: {
  eyebrow: string
  headline: string
}) {
  // Allow a `\n` in the headline to render as a soft break on desktop.
  const parts = headline.split("\n")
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
        {parts.map((p, i) => (
          <span key={i}>
            {i > 0 && <br className="hidden sm:block" />}
            {p}
          </span>
        ))}
      </h2>
    </motion.div>
  )
}

export function CategoriesItem({
  index,
  year,
  title,
  body,
}: {
  index: number
  year: string
  title: string
  body: string
}) {
  return (
    <motion.div
      className="relative"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.7, delay: index * 0.12 }}
    >
      <div className="border-t border-foreground/20 pt-6">
        <p className="font-serif text-5xl lg:text-6xl text-primary/80 leading-none">
          {year}
        </p>
        <h3 className="font-serif text-xl font-medium text-foreground mt-4">
          {title}
        </h3>
        <p className="text-muted-foreground leading-relaxed mt-3">{body}</p>
      </div>
    </motion.div>
  )
}

export function CategoriesQuote({
  quote,
  attribution,
}: {
  quote: string
  attribution: string
}) {
  return (
    <motion.blockquote
      className="mt-20 max-w-3xl mx-auto text-center"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8 }}
    >
      <p className="font-serif text-xl sm:text-2xl italic text-foreground leading-relaxed">
        &ldquo;{quote}&rdquo;
      </p>
      <cite className="block mt-4 text-[11px] font-medium text-muted-foreground not-italic tracking-[0.2em] uppercase">
        {attribution}
      </cite>
    </motion.blockquote>
  )
}
