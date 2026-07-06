import { isSuppressed } from "@/lib/pipeline/suppression";
import { isGmailSendingEnabled } from "@/lib/config/app-mode";

const PLACEHOLDER_PATTERNS = [
  /^n\/?a$/i,
  /^none$/i,
  /^unknown$/i,
  /^test@test/i,
  /^example@/i,
  /^0000000000$/,
  /^1234567890$/,
  /^\+?91\s*0{10}$/,
];

export function isPlaceholderContact(value?: string | null): boolean {
  if (!value?.trim()) return false;
  const trimmed = value.trim();
  return PLACEHOLDER_PATTERNS.some((p) => p.test(trimmed));
}

export function sanitizeContact(value?: string | null): string | null {
  if (!value?.trim()) return null;
  if (isPlaceholderContact(value)) return null;
  return value.trim();
}

export async function assertLeadCanBeImported(input: {
  email?: string | null;
  phone?: string | null;
  linkedinUrl?: string | null;
  doNotContact?: boolean;
  unsubscribed?: boolean;
}): Promise<{ ok: true } | { ok: false; reason: string }> {
  if (input.doNotContact) {
    return { ok: false, reason: "Lead is marked Do Not Contact" };
  }
  if (input.unsubscribed) {
    return { ok: false, reason: "Lead has opted out" };
  }

  const blocked = await isSuppressed({
    email: input.email,
    phone: input.phone,
    linkedinUrl: input.linkedinUrl,
  });
  if (blocked.blocked) {
    return { ok: false, reason: blocked.reason || "Lead is on suppression list" };
  }

  return { ok: true };
}

export function assertOutreachAllowed(lead: {
  doNotContact?: boolean;
  unsubscribed?: boolean;
}): void {
  if (lead.doNotContact) {
    throw new Error("Cannot generate outreach for DNC lead");
  }
  if (lead.unsubscribed) {
    throw new Error("Cannot generate outreach for opted-out lead");
  }
}

export function assertEmailSendAllowed(userApproved = false): void {
  if (!isGmailSendingEnabled()) {
    throw new Error("Gmail sending is disabled. Copy drafts manually.");
  }
  if (!userApproved) {
    throw new Error("Email send requires explicit user approval");
  }
}

export const COMPLIANCE_RULES = [
  "Do not contact DNC or opt-out leads",
  "Do not send email automatically unless user explicitly approves",
  "WhatsApp and LinkedIn are copy-only — never auto-sent",
  "Store source URL/evidence for each lead",
  "Do not invent phone or email — keep blank if missing",
  "Do not bypass login, captcha, or paywalls",
  "Do not scrape private data",
] as const;
