import "server-only"

// =============================================================
// Plain-HTML email layout helpers — no React Email dependency.
// All styles inlined because email clients ignore <style> blocks
// in many places (Gmail/Outlook). Neutral palette to match the
// site's foreground/background tone.
// =============================================================

export interface EmailLayoutOpts {
  title: string
  preheader?: string
  intro?: string
  bodyHtml: string
  ctaLabel?: string
  ctaHref?: string
  siteName: string
  footerLines?: string[]
}

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

export function paragraph(text: string): string {
  return `<p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:#3d3a36;">${escapeHtml(
    text
  )}</p>`
}

export function rawParagraph(html: string): string {
  return `<p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:#3d3a36;">${html}</p>`
}

export function heading(text: string): string {
  return `<h2 style="margin:24px 0 12px;font-family:Georgia,'Times New Roman',serif;font-size:20px;font-weight:500;color:#1a1816;">${escapeHtml(
    text
  )}</h2>`
}

export function divider(): string {
  return `<hr style="border:0;border-top:1px solid #e8e3dc;margin:24px 0;" />`
}

export function statRow(
  label: string,
  value: string,
  opts: { strong?: boolean } = {}
): string {
  const valStyle = opts.strong
    ? "font-weight:600;color:#1a1816;"
    : "color:#3d3a36;"
  return `
    <tr>
      <td style="padding:6px 0;font-size:13px;color:#7a7570;text-transform:uppercase;letter-spacing:0.08em;">${escapeHtml(
        label
      )}</td>
      <td style="padding:6px 0;font-size:14px;text-align:right;${valStyle}">${escapeHtml(
        value
      )}</td>
    </tr>`
}

export function tableShell(rowsHtml: string): string {
  return `<table cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse:collapse;margin:8px 0 4px;">${rowsHtml}</table>`
}

export function ctaButton(label: string, href: string): string {
  return `
    <table cellpadding="0" cellspacing="0" border="0" style="margin:24px 0;">
      <tr>
        <td>
          <a href="${escapeHtml(href)}"
             style="display:inline-block;padding:14px 28px;background:#1a1816;color:#fafaf7;text-decoration:none;font-size:13px;letter-spacing:0.18em;text-transform:uppercase;font-weight:500;">${escapeHtml(
               label
             )}</a>
        </td>
      </tr>
    </table>`
}

// =============================================================
// Outer layout
// =============================================================

export function renderEmail(opts: EmailLayoutOpts): string {
  const { title, preheader, intro, bodyHtml, ctaLabel, ctaHref, siteName } = opts
  const footerLines = opts.footerLines ?? []
  const preheaderHtml = preheader
    ? `<div style="display:none;max-height:0;overflow:hidden;color:transparent;">${escapeHtml(
        preheader
      )}</div>`
    : ""
  const introHtml = intro ? paragraph(intro) : ""
  const ctaHtml = ctaLabel && ctaHref ? ctaButton(ctaLabel, ctaHref) : ""
  const footerHtml = footerLines
    .map(
      (line) =>
        `<p style="margin:2px 0;font-size:11px;line-height:1.6;color:#9a958f;">${escapeHtml(
          line
        )}</p>`
    )
    .join("")

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>${escapeHtml(title)}</title>
  </head>
  <body style="margin:0;padding:0;background:#f6f3ee;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    ${preheaderHtml}
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#f6f3ee;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="560" style="max-width:560px;background:#fffefb;border:1px solid #e8e3dc;">
            <tr>
              <td style="padding:32px 36px 8px;">
                <p style="margin:0;font-size:11px;letter-spacing:0.25em;text-transform:uppercase;color:#7a7570;">${escapeHtml(
                  siteName
                )}</p>
                <h1 style="margin:8px 0 20px;font-family:Georgia,'Times New Roman',serif;font-size:26px;font-weight:500;color:#1a1816;line-height:1.25;">${escapeHtml(
                  title
                )}</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:0 36px 28px;">
                ${introHtml}
                ${bodyHtml}
                ${ctaHtml}
              </td>
            </tr>
            ${
              footerHtml
                ? `<tr>
                    <td style="padding:20px 36px 28px;border-top:1px solid #e8e3dc;background:#faf7f2;">
                      ${footerHtml}
                    </td>
                  </tr>`
                : ""
            }
          </table>
          <p style="margin:16px 0 0;font-size:11px;color:#9a958f;">You're receiving this from ${escapeHtml(
            siteName
          )}.</p>
        </td>
      </tr>
    </table>
  </body>
</html>`
}

// Render a plain-text fallback from a list of paragraph strings.
export function renderText(paragraphs: string[]): string {
  return paragraphs.map((p) => p.trim()).join("\n\n") + "\n"
}

// =============================================================
// Domain-specific fragments reused across templates
// =============================================================

export interface OrderItemForEmail {
  productName: string
  quantity: number
  unitPrice: number
  lineTotal: number
  fieldValues?: { label: string; value: string }[]
}

export function formatMoney(value: number, currency = "USD"): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(value)
  } catch {
    return `${currency} ${value.toFixed(2)}`
  }
}

export function orderItemsTable(
  items: OrderItemForEmail[],
  currency: string
): string {
  const rows = items
    .map((item) => {
      const fields =
        item.fieldValues && item.fieldValues.length > 0
          ? `<div style="margin-top:4px;font-size:12px;color:#7a7570;">${item.fieldValues
              .map(
                (f) =>
                  `${escapeHtml(f.label)}: ${escapeHtml(f.value)}`
              )
              .join(" · ")}</div>`
          : ""
      return `
        <tr>
          <td style="padding:12px 0;border-bottom:1px solid #f0ece5;font-size:14px;color:#1a1816;vertical-align:top;">
            <div style="font-weight:500;">${escapeHtml(item.productName)}</div>
            <div style="margin-top:2px;font-size:12px;color:#7a7570;">Qty ${
              item.quantity
            } · ${formatMoney(item.unitPrice, currency)} each</div>
            ${fields}
          </td>
          <td style="padding:12px 0;border-bottom:1px solid #f0ece5;font-size:14px;color:#1a1816;text-align:right;vertical-align:top;white-space:nowrap;">
            ${formatMoney(item.lineTotal, currency)}
          </td>
        </tr>`
    })
    .join("")

  return `<table cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse:collapse;margin:8px 0 16px;">${rows}</table>`
}
