import type { ContactField } from "@/lib/contact"

/** Content ID of the inline logo attachment; the HTML references it as `cid:`. */
export const EMAIL_LOGO_CID = "stlamitech-logo"

const colors = {
  charcoal: "#292929",
  graphite: "#5a5a5a",
  steel: "#858585",
  border: "#e2e2e2",
  mist: "#f3f3f3",
  blue: "#18a8ff",
}

const font = "Arial, Helvetica, sans-serif"

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

function row(label: string, valueHtml: string, last = false) {
  const border = last ? "" : `border-bottom:1px solid ${colors.border};`
  return `
    <tr>
      <td style="${border}padding:14px 0;width:140px;vertical-align:top;font:13px/20px ${font};color:${colors.steel};">${label}</td>
      <td style="${border}padding:14px 0;vertical-align:top;font:15px/20px ${font};color:${colors.charcoal};">${valueHtml}</td>
    </tr>`
}

function link(href: string, text: string) {
  return `<a href="${href}" style="color:${colors.charcoal};text-decoration:underline;">${text}</a>`
}

/** Plain-text version for clients that don't render HTML. */
export function inquiryEmailText(values: Record<ContactField, string>, submittedAt: string) {
  return [
    "A new inquiry was submitted through the ST Lamitech website.",
    "",
    `Timestamp: ${submittedAt}`,
    `Name: ${values.name}`,
    `Company Name: ${values.company}`,
    `Email: ${values.email}`,
    `Phone Number: ${values.phone || "Not provided"}`,
    `Product: ${values.interest}`,
    "",
    "Message:",
    values.message,
  ].join("\n")
}

/** Table-based HTML with inline styles, so it renders in Gmail, Outlook and Apple Mail. */
export function inquiryEmailHtml(values: Record<ContactField, string>, submittedAt: string) {
  const v = Object.fromEntries(Object.entries(values).map(([k, val]) => [k, escapeHtml(val)])) as Record<
    ContactField,
    string
  >
  const phoneHref = values.phone.replace(/[^\d+]/g, "")
  const message = v.message.replace(/\r?\n/g, "<br>")
  const replySubject = encodeURIComponent("Re: Your inquiry to ST Lamitech")

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>New website inquiry</title>
</head>
<body style="margin:0;padding:0;background:${colors.mist};">
<div style="display:none;max-height:0;overflow:hidden;">${v.name} from ${v.company} asked about ${v.interest}.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${colors.mist};">
  <tr>
    <td align="center" style="padding:32px 16px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border:1px solid ${colors.border};">
        <tr>
          <td align="center" style="background:${colors.charcoal};padding:28px 24px;border-bottom:4px solid ${colors.blue};">
            <img src="cid:${EMAIL_LOGO_CID}" width="150" height="80" alt="ST Lamitech" style="display:block;border:0;width:150px;height:80px;">
          </td>
        </tr>
        <tr>
          <td style="padding:36px 40px 8px;">
            <h1 style="margin:0;font:bold 24px/30px ${font};color:${colors.charcoal};">New website inquiry</h1>
            <p style="margin:8px 0 0;font:14px/20px ${font};color:${colors.graphite};">Submitted ${escapeHtml(submittedAt)}</p>
          </td>
        </tr>
        <tr>
          <td style="padding:16px 40px 8px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
              ${row("Name", `<strong>${v.name}</strong>`)}
              ${row("Company", v.company)}
              ${row("Email", link(`mailto:${v.email}`, v.email))}
              ${row("Phone", values.phone ? link(`tel:${escapeHtml(phoneHref)}`, v.phone) : `<span style="color:${colors.steel};">Not provided</span>`)}
              ${row(
                "Product",
                `<span style="display:inline-block;background:${colors.mist};border:1px solid ${colors.border};padding:3px 10px;font:bold 13px/18px ${font};color:${colors.charcoal};">${v.interest}</span>`,
                true,
              )}
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:16px 40px 0;">
            <p style="margin:0 0 10px;font:13px/20px ${font};color:${colors.steel};">Message</p>
            <div style="background:${colors.mist};border-left:4px solid ${colors.charcoal};padding:18px 20px;font:15px/24px ${font};color:${colors.charcoal};">${message}</div>
          </td>
        </tr>
        <tr>
          <td style="padding:32px 40px 40px;">
            <table role="presentation" cellpadding="0" cellspacing="0">
              <tr>
                <td style="background:${colors.charcoal};">
                  <a href="mailto:${v.email}?subject=${replySubject}" style="display:inline-block;padding:13px 26px;font:bold 14px/18px ${font};color:#ffffff;text-decoration:none;">Reply to ${v.name}</a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="background:${colors.mist};border-top:1px solid ${colors.border};padding:18px 40px;font:12px/18px ${font};color:${colors.steel};">
            Sent from the contact form on the ST Lamitech website. Replying to this email goes to ${v.email}.
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>`
}
