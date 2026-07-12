"use client"

import { motion } from "framer-motion"

export function FooterWordmark({ text }: { text: string }) {
  return (
    <motion.div
      className="py-8 overflow-hidden"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 1 }}
      aria-hidden
    >
      <p className="font-serif text-5xl sm:text-7xl lg:text-[8rem] font-medium text-primary/10 text-center select-none tracking-tight leading-none">
        {text}
      </p>
    </motion.div>
  )
}
