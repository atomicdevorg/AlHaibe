import "server-only"
import { Resend } from "resend"

// =============================================================
// Resend wrapper.
//
// Centralised so that:
//   - We never throw if RESEND_API_KEY is missing — emails are
//     best-effort, the user-facing action must never fail because
//     a transactional email couldn't go out.
//   - We always log success/failure with a stable shape.
//   - All sends share the same From / Reply-To env config.
// =============================================================

let _client: Resend | null = null

export function emailIsConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM)
}

function client(): Resend | null {
  if (!emailIsConfigured()) return null
  if (_client) return _client
  _client = new Resend(process.env.RESEND_API_KEY!)
  return _client
}

export interface SendEmailInput {
  to: string | string[]
  subject: string
  html: string
  text?: string
  replyTo?: string
  /** Used for telemetry / log lines only — does not change Resend payload. */
  tag?: string
}

export interface SendEmailResult {
  ok: boolean
  id?: string
  error?: string
  skipped?: boolean
}

export async function sendEmail(input: SendEmailInput): Promise<SendEmailResult> {
  const c = client()
  if (!c) {
    console.warn(
      `[email] skipped (${input.tag ?? "untagged"}) → ${formatTo(
        input.to
      )} — RESEND_API_KEY or EMAIL_FROM not set`
    )
    return { ok: false, skipped: true }
  }

  const replyTo = input.replyTo ?? process.env.EMAIL_REPLY_TO ?? undefined

  try {
    const res = await c.emails.send({
      from: process.env.EMAIL_FROM!,
      to: Array.isArray(input.to) ? input.to : [input.to],
      subject: input.subject,
      html: input.html,
      text: input.text,
      replyTo,
    })
    if (res.error) {
      console.error(
        `[email] failed (${input.tag ?? "untagged"}) → ${formatTo(
          input.to
        )} — ${res.error.name}: ${res.error.message}`
      )
      return { ok: false, error: res.error.message }
    }
    console.log(
      `[email] sent (${input.tag ?? "untagged"}) → ${formatTo(
        input.to
      )} id=${res.data?.id ?? "?"}`
    )
    return { ok: true, id: res.data?.id }
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown error"
    console.error(
      `[email] threw (${input.tag ?? "untagged"}) → ${formatTo(
        input.to
      )} — ${msg}`
    )
    return { ok: false, error: msg }
  }
}

function formatTo(to: string | string[]): string {
  return Array.isArray(to) ? to.join(", ") : to
}
