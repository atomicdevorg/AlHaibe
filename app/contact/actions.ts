"use server"

import { sendContactInquiryEmails } from "@/lib/email/notifications"

export interface ContactFormState {
  error?: string
  ok?: boolean
}

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function submitContactInquiryAction(
  _prev: ContactFormState,
  form: FormData
): Promise<ContactFormState> {
  const name = String(form.get("name") ?? "").trim()
  const email = String(form.get("email") ?? "").trim().toLowerCase()
  const phone = String(form.get("phone") ?? "").trim() || null
  const departmentSlug =
    String(form.get("department") ?? "").trim() || null
  const message = String(form.get("message") ?? "").trim()

  if (!name) return { error: "Please tell us your name." }
  if (!emailRe.test(email)) return { error: "Please enter a valid email." }
  if (!message) return { error: "Please write a short message." }
  if (message.length > 5000) {
    return { error: "Message is too long — please trim under 5000 characters." }
  }

  // Cheap honeypot in case bots find the form.
  const honeypot = String(form.get("website") ?? "").trim()
  if (honeypot) {
    // Pretend success — no need to tell the bot we filtered it.
    return { ok: true }
  }

  try {
    const { admin, customer } = await sendContactInquiryEmails({
      name,
      email,
      phone,
      departmentSlug,
      message,
    })

    // If both sends were skipped because email isn't configured, surface
    // a real error to the user — better than a silent black hole.
    if (admin.skipped && customer.skipped) {
      return {
        error:
          "Email is not configured on the server right now. Please call or visit instead.",
      }
    }
  } catch (err) {
    console.warn("[email] contact submit failed", err)
    return {
      error: "Something went wrong sending your message. Please try again.",
    }
  }

  return { ok: true }
}
