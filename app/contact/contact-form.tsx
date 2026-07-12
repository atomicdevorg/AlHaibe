"use client"

import { useActionState, useEffect, useRef } from "react"
import { motion } from "framer-motion"
import { Send, Check } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { departments } from "@/lib/site"
import {
  submitContactInquiryAction,
  type ContactFormState,
} from "./actions"

const initial: ContactFormState = {}

export function ContactForm() {
  const [state, formAction, pending] = useActionState(
    submitContactInquiryAction,
    initial
  )
  const formRef = useRef<HTMLFormElement>(null)

  // Reset the form on a successful send so the user can fire another
  // inquiry without manually clearing fields.
  useEffect(() => {
    if (state.ok && formRef.current) {
      formRef.current.reset()
    }
  }, [state.ok])

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
    >
      <p className="text-[11px] font-medium tracking-[0.25em] text-primary uppercase mb-3">
        Or send a message
      </p>
      <h2 className="font-serif text-3xl font-medium text-foreground">
        We'll get back within a day.
      </h2>

      <form ref={formRef} action={formAction} className="mt-8 space-y-5">
        {/* Honeypot — humans never fill this; bots usually do */}
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          className="hidden"
          aria-hidden
        />

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="name"
              className="text-[10px] tracking-[0.15em] uppercase text-muted-foreground"
            >
              Name
            </label>
            <Input
              id="name"
              name="name"
              required
              className="mt-1 h-11 rounded-none"
            />
          </div>
          <div>
            <label
              htmlFor="phone"
              className="text-[10px] tracking-[0.15em] uppercase text-muted-foreground"
            >
              Phone (optional)
            </label>
            <Input
              id="phone"
              name="phone"
              type="tel"
              className="mt-1 h-11 rounded-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="email"
            className="text-[10px] tracking-[0.15em] uppercase text-muted-foreground"
          >
            Email
          </label>
          <Input
            id="email"
            name="email"
            type="email"
            required
            className="mt-1 h-11 rounded-none"
          />
        </div>

        <div>
          <label
            htmlFor="department"
            className="text-[10px] tracking-[0.15em] uppercase text-muted-foreground"
          >
            Department of interest
          </label>
          <select
            id="department"
            name="department"
            defaultValue=""
            className="mt-1 h-11 w-full rounded-none border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            <option value="">Any / not sure</option>
            {departments.map((d) => (
              <option key={d.slug} value={d.slug}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="message"
            className="text-[10px] tracking-[0.15em] uppercase text-muted-foreground"
          >
            Message
          </label>
          <Textarea
            id="message"
            name="message"
            required
            rows={6}
            className="mt-1 rounded-none resize-none"
            placeholder="What are you looking for? Room dimensions, wood preferences, antique inquiries — anything helps."
          />
        </div>

        <button
          type="submit"
          disabled={pending || state.ok}
          className="inline-flex items-center justify-center gap-2 h-12 px-8 bg-foreground text-background text-sm font-medium hover:bg-foreground/90 transition-colors w-full sm:w-auto disabled:opacity-80"
        >
          {state.ok ? (
            <>
              <Check className="h-4 w-4" />
              Message sent — we'll be in touch
            </>
          ) : pending ? (
            <>
              <Send className="h-4 w-4 animate-pulse" />
              Sending…
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              Send Message
            </>
          )}
        </button>

        {state.error && (
          <p className="text-xs text-destructive">{state.error}</p>
        )}
      </form>
    </motion.div>
  )
}
