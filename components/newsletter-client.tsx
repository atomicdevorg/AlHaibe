"use client"

import { motion } from "framer-motion"
import type { ReactNode } from "react"

export function NewsletterCard({
  bgImage,
  children,
}: {
  bgImage: string
  children: ReactNode
}) {
  return (
    <motion.div
      className="relative overflow-hidden"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8 }}
    >
      <div className="absolute inset-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={bgImage} alt="" className="w-full h-full object-cover" aria-hidden />
        <div className="absolute inset-0 bg-foreground/85" />
      </div>

      <div className="relative z-10 px-6 py-16 sm:px-12 sm:py-24 lg:px-24">
        {children}
      </div>
    </motion.div>
  )
}
