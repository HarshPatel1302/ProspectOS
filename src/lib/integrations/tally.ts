import type { RawLead } from "@/types";

type TallyField = {
  key?: string;
  label?: string;
  type?: string;
  value?: unknown;
  options?: Array<{ id: string; text: string }>;
};

export type TallyWebhookPayload = {
  eventType?: string;
  data?: {
    responseId?: string;
    formId?: string;
    formName?: string;
    createdAt?: string;
    fields?: TallyField[];
  };
};

function normalizeLabel(label: string): string {
  return label.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function fieldValue(field: TallyField): string {
  const value = field.value;
  if (value == null) return "";
  if (Array.isArray(value)) {
    return value
      .map((v) => {
        if (typeof v === "string") return v;
        if (typeof v === "object" && v && "text" in v) return String((v as { text: string }).text);
        return String(v);
      })
      .join(", ");
  }
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return String(value).trim();
}

function findField(fields: TallyField[], ...labels: string[]): string {
  const normalized = labels.map(normalizeLabel);
  for (const field of fields) {
    const label = normalizeLabel(field.label || "");
    if (normalized.some((target) => label.includes(target) || target.includes(label))) {
      return fieldValue(field);
    }
  }
  return "";
}

export function parseTallyWebhook(payload: TallyWebhookPayload): {
  raw: RawLead;
  meta: {
    responseId?: string;
    formId?: string;
    formName?: string;
    preferredCallTime?: string;
    wantsCall?: string;
    codingLevel?: string;
    jobUrgency?: string;
    studentType?: string;
    courseInterest?: string;
  };
} {
  const fields = payload.data?.fields || [];
  const name = findField(fields, "full name", "name");
  const phone = findField(fields, "whatsapp", "phone", "mobile");
  const email = findField(fields, "email");
  const city = findField(fields, "city");
  const state = findField(fields, "state");
  const qualification = findField(fields, "qualification");
  const studentType = findField(
    fields,
    "student",
    "fresher",
    "working professional",
    "job seeker"
  );
  const courseInterest = findField(fields, "course", "interested in");
  const codingLevel = findField(fields, "coding", "know coding");
  const jobUrgency = findField(fields, "job", "3-6 months", "looking for a job");
  const wantsCall = findField(fields, "counselling", "free counselling", "demo call");
  const preferredCallTime = findField(fields, "preferred call", "call time");

  const location = [city, state].filter(Boolean).join(", ") || city || state || undefined;
  const formName = payload.data?.formName || "Tally Form";
  const responseId = payload.data?.responseId;
  const formId = payload.data?.formId;
  const sourceUrl = responseId
    ? `https://tally.so/forms/${formId}/responses/${responseId}`
    : formId
      ? `https://tally.so/forms/${formId}`
      : "https://tally.so";

  const evidenceParts = [
    qualification && `Qualification: ${qualification}`,
    studentType && `Profile: ${studentType}`,
    courseInterest && `Course interest: ${courseInterest}`,
    codingLevel && `Coding: ${codingLevel}`,
    jobUrgency && `Job urgency: ${jobUrgency}`,
    wantsCall && `Wants counselling: ${wantsCall}`,
  ].filter(Boolean);

  const raw: RawLead = {
    name: name || "Unknown",
    phone: phone || null,
    email: email || null,
    location: location || null,
    title: studentType || qualification || null,
    educationStream: qualification || null,
    currentStatus: studentType || null,
    whatTheyAreLookingFor: [courseInterest, jobUrgency].filter(Boolean).join(" · ") || null,
    college: null,
    source: "tally_form",
    sourceUrl,
    sourceEvidenceText: `Form: ${formName}\n${evidenceParts.join("\n")}`,
    buyingIntentSignals: evidenceParts.length
      ? [
          {
            label: "Form submission",
            evidence: evidenceParts.join("; "),
            confidence: 0.9,
            type: "form",
            sourceUrl,
          },
        ]
      : [],
  };

  return {
    raw,
    meta: {
      responseId,
      formId,
      formName,
      preferredCallTime,
      wantsCall,
      codingLevel,
      jobUrgency,
      studentType,
      courseInterest,
    },
  };
}

export function buildTallyNotes(meta: {
  preferredCallTime?: string;
  wantsCall?: string;
  codingLevel?: string;
  jobUrgency?: string;
  courseInterest?: string;
}): string {
  const lines = [];
  if (meta.courseInterest) lines.push(`Course interest: ${meta.courseInterest}`);
  if (meta.codingLevel) lines.push(`Coding level: ${meta.codingLevel}`);
  if (meta.jobUrgency) lines.push(`Job urgency: ${meta.jobUrgency}`);
  if (meta.wantsCall) lines.push(`Wants counselling: ${meta.wantsCall}`);
  if (meta.preferredCallTime) lines.push(`Preferred call time: ${meta.preferredCallTime}`);
  return lines.join("\n");
}
