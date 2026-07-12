import "server-only"
import { sendEmail, type SendEmailResult } from "@/lib/email/client"
import {
  renderEmail,
  renderText,
  paragraph,
  rawParagraph,
  heading,
  divider,
  statRow,
  tableShell,
  orderItemsTable,
  formatMoney,
  escapeHtml,
  type OrderItemForEmail,
} from "@/lib/email/templates"
import { getSiteSettings } from "@/lib/content"
import { site } from "@/lib/site"
import { prisma } from "@/lib/prisma"
import type { Order, OrderItem, OrderStatus } from "@/lib/generated/prisma/client"

// =============================================================
// Helpers — pull current copy from settings with sensible fallbacks.
// =============================================================

interface SiteContext {
  siteName: string
  contactEmail: string | null
  adminEmail: string | null
  baseUrl: string
  addressLine1: string
  addressLine2: string
  hoursDays: string
  hoursLabel: string
  ownerLine: string
}

async function loadSiteContext(): Promise<SiteContext> {
  const s = await getSiteSettings().catch(() => ({}) as Record<string, string>)
  const siteName = s["site.name"] ?? site.name
  const contactEmail = s["contact.email"] ?? null
  const adminEmail = process.env.EMAIL_ADMIN || contactEmail
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.SITE_URL ||
    "http://localhost:3000"
  ).replace(/\/+$/, "")
  return {
    siteName,
    contactEmail,
    adminEmail,
    baseUrl,
    addressLine1: s["address.line1"] ?? site.address.line1,
    addressLine2: s["address.line2"] ?? site.address.line2,
    hoursDays: s["hours.days"] ?? site.hours.days,
    hoursLabel: s["hours.label"] ?? site.hours.label,
    ownerLine:
      `Run by ${s["site.owner1"] ?? site.owners[0]} & ${
        s["site.owner2"] ?? site.owners[1]
      } El Haibe`,
  }
}

function siteFooter(ctx: SiteContext): string[] {
  const lines: string[] = []
  lines.push(`${ctx.addressLine1} · ${ctx.addressLine2}`)
  lines.push(`${ctx.hoursDays} · ${ctx.hoursLabel}`)
  if (ctx.contactEmail) lines.push(ctx.contactEmail)
  lines.push(ctx.ownerLine)
  return lines
}

// =============================================================
// 1) Welcome email — fired after a new user registers.
// =============================================================

export async function sendWelcomeEmail(opts: {
  to: string
  name?: string | null
}): Promise<SendEmailResult> {
  const ctx = await loadSiteContext()
  const greeting = opts.name ? `Welcome, ${opts.name}` : "Welcome"

  const html = renderEmail({
    title: greeting,
    preheader: `Your ${ctx.siteName} account is ready.`,
    intro: `Thanks for creating an account with ${ctx.siteName}. We're a small workshop and gallery — most pieces you'll see are made on site, and we're happy to build to your measurements.`,
    bodyHtml: [
      paragraph(
        "Your account lets you place orders, track them through the workshop, and save measurements for future custom pieces."
      ),
      paragraph("If you happen to be in Beit Ikiko, drop in — kettle's usually on."),
    ].join(""),
    ctaLabel: "Visit the gallery online",
    ctaHref: ctx.baseUrl,
    siteName: ctx.siteName,
    footerLines: siteFooter(ctx),
  })

  const text = renderText([
    `${greeting},`,
    `Thanks for creating an account with ${ctx.siteName}. We're a small workshop and gallery — most pieces you'll see are made on site.`,
    `Visit: ${ctx.baseUrl}`,
    `${ctx.addressLine1}, ${ctx.addressLine2}`,
  ])

  return sendEmail({
    to: opts.to,
    subject: `Welcome to ${ctx.siteName}`,
    html,
    text,
    tag: "welcome",
  })
}

// =============================================================
// 2) Order confirmation — to the customer after checkout.
// =============================================================

type OrderForEmail = Order & {
  items: (OrderItem & {
    fieldValues?: { label: string; value: string }[]
  })[]
}

async function loadOrderForEmail(orderId: string): Promise<OrderForEmail | null> {
  const order = await prisma.order
    .findUnique({
      where: { id: orderId },
      include: {
        items: {
          include: { fieldValues: true },
        },
      },
    })
    .catch(() => null)
  return order as OrderForEmail | null
}

function orderItemsForEmail(order: OrderForEmail): OrderItemForEmail[] {
  return order.items.map((item) => ({
    productName: item.productName,
    quantity: item.quantity,
    unitPrice: Number(item.unitPrice),
    lineTotal: Number(item.lineTotal),
    fieldValues: (item.fieldValues ?? []).map((v) => ({
      label: v.label,
      value: v.value,
    })),
  }))
}

function orderTotalsTable(order: OrderForEmail): string {
  const subtotal = Number(order.subtotal)
  const deliveryFee = Number(order.deliveryFee)
  const discount = Number(order.discount)
  const total = Number(order.total)
  const currency = order.currency

  let rows = ""
  rows += statRow("Subtotal", formatMoney(subtotal, currency))
  if (deliveryFee > 0) rows += statRow("Delivery", formatMoney(deliveryFee, currency))
  if (discount > 0) rows += statRow("Discount", `– ${formatMoney(discount, currency)}`)
  rows += statRow("Total", formatMoney(total, currency), { strong: true })
  return tableShell(rows)
}

function fulfillmentBlock(order: OrderForEmail): string {
  if (order.fulfillment === "DELIVERY") {
    const lines = [
      order.deliveryAddress,
      [order.deliveryCity, order.deliveryPostal].filter(Boolean).join(" "),
      order.deliveryCountry,
    ].filter(Boolean) as string[]
    return [
      heading("Delivery"),
      paragraph(lines.join(", ") || "Delivery address on file."),
      order.deliveryNotes
        ? paragraph(`Notes: ${order.deliveryNotes}`)
        : "",
    ].join("")
  }
  return [
    heading("Pickup"),
    paragraph(
      "We'll be in touch when this is ready to collect from the gallery."
    ),
  ].join("")
}

export async function sendOrderConfirmationEmail(opts: {
  orderId: string
}): Promise<SendEmailResult> {
  const ctx = await loadSiteContext()
  const order = await loadOrderForEmail(opts.orderId)
  if (!order) return { ok: false, error: "Order not found" }

  const items = orderItemsForEmail(order)
  const itemsTable = orderItemsTable(items, order.currency)
  const totals = orderTotalsTable(order)
  const fulfillment = fulfillmentBlock(order)

  const html = renderEmail({
    title: `We've received your order`,
    preheader: `Order ${order.orderNumber} — total ${formatMoney(
      Number(order.total),
      order.currency
    )}`,
    intro: `Thanks ${order.customerName.split(" ")[0]} — your order is in. We'll review it and confirm timing within a working day.`,
    bodyHtml: [
      paragraph(`Order number: ${order.orderNumber}`),
      heading("Items"),
      itemsTable,
      totals,
      fulfillment,
      order.customerNotes
        ? heading("Your notes") + paragraph(order.customerNotes)
        : "",
      divider(),
      paragraph(
        "If anything looks off, just reply to this email — we'll fix it."
      ),
    ].join(""),
    ctaLabel: "View order",
    ctaHref: `${ctx.baseUrl}/checkout/confirmation/${order.orderNumber}`,
    siteName: ctx.siteName,
    footerLines: siteFooter(ctx),
  })

  return sendEmail({
    to: order.customerEmail,
    subject: `${ctx.siteName} — Order ${order.orderNumber} received`,
    html,
    tag: "order-confirmation",
    replyTo: ctx.contactEmail ?? undefined,
  })
}

// =============================================================
// 3) New-order admin alert — to the gallery's contact email.
// =============================================================

export async function sendNewOrderAdminEmail(opts: {
  orderId: string
}): Promise<SendEmailResult> {
  const ctx = await loadSiteContext()
  if (!ctx.adminEmail) {
    return {
      ok: false,
      skipped: true,
      error:
        "No admin email configured — set EMAIL_ADMIN env var or contact.email setting.",
    }
  }
  const order = await loadOrderForEmail(opts.orderId)
  if (!order) return { ok: false, error: "Order not found" }

  const items = orderItemsForEmail(order)
  const html = renderEmail({
    title: `New order — ${order.orderNumber}`,
    preheader: `${order.customerName} placed an order for ${formatMoney(
      Number(order.total),
      order.currency
    )}`,
    intro: `${order.customerName} just placed an order.`,
    bodyHtml: [
      tableShell(
        statRow("Customer", order.customerName) +
          statRow("Email", order.customerEmail) +
          (order.customerPhone ? statRow("Phone", order.customerPhone) : "") +
          statRow("Fulfillment", order.fulfillment) +
          statRow(
            "Total",
            formatMoney(Number(order.total), order.currency),
            { strong: true }
          )
      ),
      heading("Items"),
      orderItemsTable(items, order.currency),
      order.customerNotes ? heading("Customer notes") : "",
      order.customerNotes ? paragraph(order.customerNotes) : "",
    ].join(""),
    ctaLabel: "Open in admin",
    ctaHref: `${ctx.baseUrl}/admin/orders/${order.orderNumber}`,
    siteName: ctx.siteName,
    footerLines: [`${ctx.siteName} — admin notifications`],
  })

  return sendEmail({
    to: ctx.adminEmail,
    subject: `[New order] ${order.orderNumber} — ${order.customerName}`,
    html,
    tag: "order-new-admin",
    replyTo: order.customerEmail,
  })
}

// =============================================================
// 4) Order status change — to the customer.
// =============================================================

const STATUS_COPY: Record<
  OrderStatus,
  { subject: string; title: string; intro: string } | null
> = {
  PENDING: null, // we don't email back to PENDING
  CONFIRMED: {
    subject: "is confirmed",
    title: "Your order is confirmed",
    intro:
      "We've reviewed your order and we're good to start. We'll let you know when it moves into the workshop.",
  },
  IN_WORKSHOP: {
    subject: "is in the workshop",
    title: "We're building your piece",
    intro:
      "Your order has moved into the workshop. We'll be in touch as soon as it's ready.",
  },
  READY: {
    subject: "is ready",
    title: "Your order is ready",
    intro:
      "Your order is finished and ready. For pickup, drop in any time during gallery hours; for delivery, we'll arrange a slot with you.",
  },
  OUT_FOR_DELIVERY: {
    subject: "is out for delivery",
    title: "On its way",
    intro:
      "Your order has just left the gallery. We'll text or call when the truck gets close.",
  },
  DELIVERED: {
    subject: "has been delivered",
    title: "Delivered — thank you",
    intro:
      "Your order has been delivered. We hope it lands well. If anything isn't right, reply and we'll make it right.",
  },
  CANCELLED: {
    subject: "has been cancelled",
    title: "Your order has been cancelled",
    intro:
      "Your order has been cancelled. If this was a mistake or you'd like to talk it through, just reply.",
  },
}

export async function sendOrderStatusEmail(opts: {
  orderId: string
  status: OrderStatus
}): Promise<SendEmailResult> {
  const copy = STATUS_COPY[opts.status]
  if (!copy) return { ok: false, skipped: true }

  const ctx = await loadSiteContext()
  const order = await loadOrderForEmail(opts.orderId)
  if (!order) return { ok: false, error: "Order not found" }

  const html = renderEmail({
    title: copy.title,
    preheader: `Order ${order.orderNumber} ${copy.subject}.`,
    intro: copy.intro,
    bodyHtml: [
      tableShell(
        statRow("Order", order.orderNumber) +
          statRow(
            "Total",
            formatMoney(Number(order.total), order.currency),
            { strong: true }
          )
      ),
      paragraph("If you have any questions, just reply to this email."),
    ].join(""),
    ctaLabel: "View order",
    ctaHref: `${ctx.baseUrl}/checkout/confirmation/${order.orderNumber}`,
    siteName: ctx.siteName,
    footerLines: siteFooter(ctx),
  })

  return sendEmail({
    to: order.customerEmail,
    subject: `${ctx.siteName} — Order ${order.orderNumber} ${copy.subject}`,
    html,
    tag: `order-status-${opts.status.toLowerCase()}`,
    replyTo: ctx.contactEmail ?? undefined,
  })
}

// =============================================================
// 5) Payment status — light receipt-style note when paid.
// =============================================================

export async function sendPaymentReceivedEmail(opts: {
  orderId: string
  paid: "DEPOSIT_PAID" | "PAID"
}): Promise<SendEmailResult> {
  const ctx = await loadSiteContext()
  const order = await loadOrderForEmail(opts.orderId)
  if (!order) return { ok: false, error: "Order not found" }

  const isDeposit = opts.paid === "DEPOSIT_PAID"
  const title = isDeposit ? "Deposit received" : "Payment received"

  const html = renderEmail({
    title,
    preheader: `Order ${order.orderNumber}`,
    intro: isDeposit
      ? "We've recorded your deposit — thank you. We'll start work and follow up with the balance when it's ready."
      : "We've recorded your payment in full — thank you.",
    bodyHtml: tableShell(
      statRow("Order", order.orderNumber) +
        statRow(
          "Total",
          formatMoney(Number(order.total), order.currency),
          { strong: true }
        )
    ),
    ctaLabel: "View order",
    ctaHref: `${ctx.baseUrl}/checkout/confirmation/${order.orderNumber}`,
    siteName: ctx.siteName,
    footerLines: siteFooter(ctx),
  })

  return sendEmail({
    to: order.customerEmail,
    subject: `${ctx.siteName} — ${title} for ${order.orderNumber}`,
    html,
    tag: `payment-${opts.paid.toLowerCase()}`,
    replyTo: ctx.contactEmail ?? undefined,
  })
}

// =============================================================
// 6) Contact form — admin alert + customer confirmation.
// =============================================================

export interface ContactInquiryInput {
  name: string
  email: string
  phone?: string | null
  departmentSlug?: string | null
  message: string
}

export async function sendContactInquiryEmails(
  input: ContactInquiryInput
): Promise<{ admin: SendEmailResult; customer: SendEmailResult }> {
  const ctx = await loadSiteContext()

  const adminBody = [
    tableShell(
      statRow("Name", input.name) +
        statRow("Email", input.email) +
        (input.phone ? statRow("Phone", input.phone) : "") +
        (input.departmentSlug
          ? statRow("Department", input.departmentSlug)
          : "")
    ),
    heading("Message"),
    rawParagraph(escapeHtml(input.message).replace(/\n/g, "<br/>")),
  ].join("")

  const adminHtml = renderEmail({
    title: `New inquiry from ${input.name}`,
    preheader: input.message.slice(0, 80),
    bodyHtml: adminBody,
    siteName: ctx.siteName,
    footerLines: [`${ctx.siteName} — contact form`],
  })

  const customerHtml = renderEmail({
    title: `Thanks for reaching out`,
    preheader: `We've received your message and will reply within a working day.`,
    intro: `Thanks ${input.name.split(" ")[0]} — we've got your message and will get back within a working day.`,
    bodyHtml: [
      heading("Your message"),
      rawParagraph(escapeHtml(input.message).replace(/\n/g, "<br/>")),
    ].join(""),
    siteName: ctx.siteName,
    footerLines: siteFooter(ctx),
  })

  const adminPromise: Promise<SendEmailResult> = ctx.adminEmail
    ? sendEmail({
        to: ctx.adminEmail,
        subject: `[Inquiry] ${input.name} via ${ctx.siteName}`,
        html: adminHtml,
        replyTo: input.email,
        tag: "contact-admin",
      })
    : Promise.resolve({
        ok: false,
        skipped: true,
        error: "No admin email configured.",
      } as SendEmailResult)

  const customerPromise = sendEmail({
    to: input.email,
    subject: `${ctx.siteName} — we've got your message`,
    html: customerHtml,
    replyTo: ctx.contactEmail ?? undefined,
    tag: "contact-customer",
  })

  const [admin, customer] = await Promise.all([adminPromise, customerPromise])
  return { admin, customer }
}
