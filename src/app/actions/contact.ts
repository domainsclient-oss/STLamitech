"use server"

import { google } from "googleapis"
import { contactFields, contactLimits, type ContactField, type ContactFormState } from "@/lib/contact"
import { inquiryOptions } from "@/lib/site"
import { emailLogoPngBase64 } from "@/lib/email-logo"
import { EMAIL_LOGO_CID, inquiryEmailHtml, inquiryEmailText } from "@/lib/inquiry-email"

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE_RE = /^[+()\-.\s\d]{7,30}$/
// Strip control characters (keeps newlines/tabs for the message body).
const CONTROL_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g
const MIN_FILL_MS = 2500

function requiredEnv(name: string) {
  let value = process.env[name]?.trim()
  if (!value) throw new Error(`Missing required environment variable: ${name}`)
  if (
    value.length >= 2 &&
    ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'")))
  ) {
    value = value.slice(1, -1)
  }
  return value
}

// Rebuilds the PEM from whatever shape the hosting dashboard stored it in: real
// newlines, literal "\n" (single or double escaped), newlines collapsed to spaces,
// or the JSON key file's `"private_key": "...",` line pasted whole.
function privateKey() {
  const raw = requiredEnv("GOOGLE_PRIVATE_KEY").replace(/\\+[nr]/g, "\n")
  const match = raw.match(/-----BEGIN ([A-Z ]*PRIVATE KEY)-----([\s\S]+?)-----END \1-----/)
  if (!match) throw new Error("GOOGLE_PRIVATE_KEY is not a PEM private key (BEGIN/END markers not found)")
  const body = match[2].replace(/[^A-Za-z0-9+/=]/g, "")
  return `-----BEGIN ${match[1]}-----\n${body.match(/.{1,64}/g)?.join("\n")}\n-----END ${match[1]}-----\n`
}

function describeError(reason: unknown) {
  const error = reason as { message?: string; code?: unknown; status?: unknown }
  return `${error?.message ?? String(reason)} (code: ${String(error?.code ?? error?.status ?? "n/a")})`
}

function emailRecipients() {
  const recipients = requiredEnv("ADMIN_EMAIL")
    .split(/[;,]/)
    .map((email) => email.trim())
    .filter(Boolean)

  if (recipients.some((email) => !EMAIL_RE.test(email))) {
    throw new Error("ADMIN_EMAIL must contain valid email addresses separated by commas or semicolons")
  }
  return recipients
}

function clean(value: FormDataEntryValue | null, max: number, multiline = false) {
  if (typeof value !== "string") return ""
  let v = value.replace(CONTROL_RE, "").trim()
  if (!multiline) v = v.replace(/\s+/g, " ")
  return v.slice(0, max)
}

async function appendInquiryToSheet(values: Record<ContactField, string>, submittedAt: string) {
  const auth = new google.auth.JWT({
    email: requiredEnv("GOOGLE_SERVICE_ACCOUNT_EMAIL"),
    key: privateKey(),
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  })
  const sheets = google.sheets({ version: "v4", auth })
  const tabName = requiredEnv("GOOGLE_SHEET_TAB_NAME").replace(/'/g, "''")

  await sheets.spreadsheets.values.append({
    spreadsheetId: requiredEnv("GOOGLE_SHEET_ID"),
    range: `'${tabName}'!A:G`,
    valueInputOption: "RAW",
    insertDataOption: "INSERT_ROWS",
    requestBody: {
      values: [[submittedAt, values.name, values.company, values.email, values.phone, values.interest, values.message]],
    },
  })
}

async function emailInquiry(values: Record<ContactField, string>, submittedAt: string) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${requiredEnv("RESEND_API_KEY")}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: requiredEnv("FROM_EMAIL"),
      to: emailRecipients(),
      reply_to: values.email,
      // ADMIN_EMAIL is shared with other sites — the prefix identifies this one.
      subject: `[ST Lamitech] Website inquiry from ${values.name} (${values.company})`,
      html: inquiryEmailHtml(values, submittedAt),
      text: inquiryEmailText(values, submittedAt),
      attachments: [
        {
          filename: "stlamitech-logo.png",
          content: emailLogoPngBase64,
          content_type: "image/png",
          content_id: EMAIL_LOGO_CID,
        },
      ],
    }),
    signal: AbortSignal.timeout(10_000),
  })

  if (!response.ok) {
    const detail = await response.text().catch(() => "")
    throw new Error(`Resend API responded with ${response.status}: ${detail.slice(0, 300)}`)
  }
}

export async function submitInquiry(_prev: ContactFormState, formData: FormData): Promise<ContactFormState> {
  const values = Object.fromEntries(
    contactFields.map((field) => [field, clean(formData.get(field), contactLimits[field], field === "message")]),
  ) as Record<ContactField, string>

  // Spam protection: honeypot field + minimum time-to-complete.
  const honeypot = formData.get("website")
  const startedAt = Number(formData.get("startedAt"))
  const tooFast = !Number.isFinite(startedAt) || Date.now() - startedAt < MIN_FILL_MS
  if ((typeof honeypot === "string" && honeypot.length > 0) || tooFast) {
    return {
      status: "error",
      message: "We couldn’t verify this submission. Please wait a moment and try again.",
      errors: {},
      values,
    }
  }

  const errors: ContactFormState["errors"] = {}
  if (values.name.length < 2) errors.name = "Please enter your full name."
  if (values.company.length < 2) errors.company = "Please enter your company name."
  if (!EMAIL_RE.test(values.email)) errors.email = "Please enter a valid email address."
  if (values.phone && !PHONE_RE.test(values.phone)) errors.phone = "Please enter a valid phone number."
  if (!(inquiryOptions as readonly string[]).includes(values.interest)) errors.interest = "Please select an option."
  if (values.message.length < 10) errors.message = "Please tell us a little more (at least 10 characters)."

  if (Object.keys(errors).length > 0) {
    return { status: "error", message: "Please review the highlighted fields.", errors, values }
  }

  // Readable India time, identical on localhost and Vercel (whose servers run in UTC).
  const submittedAt = `${new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "medium",
  })} IST`
  const [sheetResult, emailResult] = await Promise.allSettled([
    appendInquiryToSheet(values, submittedAt),
    emailInquiry(values, submittedAt),
  ])
  if (sheetResult.status === "rejected") {
    console.error(`[contact] spreadsheet delivery failed: ${describeError(sheetResult.reason)}`)
  }
  if (emailResult.status === "rejected") {
    console.error(`[contact] email delivery failed: ${describeError(emailResult.reason)}`)
  }
  if (sheetResult.status === "rejected" || emailResult.status === "rejected") {
    return {
      status: "error",
      message: "Something went wrong while sending your inquiry. Please try again shortly.",
      errors: {},
      values,
    }
  }

  return {
    status: "success",
    message: "Thank you — your inquiry has been received. Our team will be in touch.",
    errors: {},
    values: {},
  }
}
