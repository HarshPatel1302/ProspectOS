import { COURSE_CATALOG, COMPANY_INFO, TARGET_LOCATIONS } from "@/lib/constants";

export function buildSearchPlanPrompt(
  userPrompt: string,
  settings?: {
    location?: string;
    leadCount?: number;
    courseTarget?: string;
    source?: string;
  }
): string {
  return `You are a lead research planner for ${COMPANY_INFO.name}, selling job-oriented IT training courses.

Target locations: ${TARGET_LOCATIONS.join(", ")}

Course catalog:
${COURSE_CATALOG.map((c) => `- ${c.name}: ₹${c.fee}, ${c.duration}`).join("\n")}

User search request:
${userPrompt}

Search settings:
- Location preference: ${settings?.location || "Any target location"}
- Lead count: ${settings?.leadCount || 50}
- Course focus: ${settings?.courseTarget || "Auto-detect from prompt"}
- Preferred source: ${settings?.source || "linkedin, web, apollo"}

Convert this into a structured search plan. Return ONLY valid JSON with this exact shape:
{
  "target_personas": [],
  "locations": [],
  "keywords": [],
  "negative_keywords": [],
  "sources": [],
  "course_focus": [],
  "lead_count": 50,
  "required_fields": [],
  "intent_signals_to_detect": [],
  "search_queries": []
}

Rules:
- Focus on students, freshers, job seekers, internship seekers, career switchers in Mumbai/Navi Mumbai/Kharghar/Panvel/Thane/Pune area
- Include negative keywords like "hiring", "recruiter only", "job poster not seeker"
- Do not suggest illegal scraping or account abuse
- lead_count should respect user request but cap at 500`;
}

export function buildLeadScoringPrompt(lead: object): string {
  return `You are scoring a lead for ${COMPANY_INFO.name} IT training sales.

Courses:
${COURSE_CATALOG.map((c) => `- ${c.name}`).join("\n")}

Lead data:
${JSON.stringify(lead, null, 2)}

Score this lead from 1-10 for selling job-oriented IT courses.

Return ONLY valid JSON:
{
  "score": 1-10,
  "tier": "hot|warm|cold",
  "one_line_reason": "",
  "best_course_match": "",
  "signals": [
    { "label": "", "evidence": "", "confidence": 0.0 }
  ],
  "breakdown": {
    "course_fit": 0-30,
    "buying_intent": 0-25,
    "contactability": 0-15,
    "location_fit": 0-10,
    "budget_signal": 0-10,
    "source_confidence": 0-10
  },
  "recommended_next_action": ""
}

Scoring guidance:
- Hot (8+): clear job/internship intent, location match, contact info, strong course fit
- Warm (5-7): some intent, partial contact info, needs nurturing
- Cold (<5): poor fit, no contact, wrong location, no intent

Do not invent contact details. Do not make fake placement promises beyond "${COMPANY_INFO.placementNote}".`;
}

export function buildOutreachPrompt(lead: object, courseName: string): string {
  return `Generate personalized outreach for ${COMPANY_INFO.name}.

Matched course: ${courseName}
Contact: ${COMPANY_INFO.phone} / WhatsApp ${COMPANY_INFO.contactWhatsApp}
GST: ${COMPANY_INFO.gstNote}
Placement: ${COMPANY_INFO.placementNote}

Lead:
${JSON.stringify(lead, null, 2)}

Return ONLY valid JSON:
{
  "emails": [{ "variantNumber": 1, "subject": "", "body": "" }],
  "whatsapp": [{ "variantNumber": 1, "body": "" }],
  "linkedin": [{ "variantNumber": 1, "body": "" }],
  "followUpEmails": [{ "variantNumber": 1, "subject": "", "body": "" }],
  "followUpWhatsapp": [{ "variantNumber": 1, "body": "" }]
}

Rules:
- Provide exactly 3 variants for emails, whatsapp, linkedin
- Indian English, simple and direct, not robotic
- Email variant 1: direct career improvement
- Email variant 2: internship/job readiness
- Email variant 3: practical projects + placement support
- WhatsApp: 2-4 lines, ask permission to share details
- LinkedIn: connection note style, professional
- Every email MUST end with opt-out line: "Reply STOP to unsubscribe from future emails."
- CTA: call or WhatsApp reply to ${COMPANY_INFO.phone}
- Do not overhype or make fake promises`;
}

export function buildCallScriptPrompt(lead: object, courseName: string): string {
  return `Create a cold call script for ${COMPANY_INFO.name}.

Lead:
${JSON.stringify(lead, null, 2)}

Recommended course: ${courseName}

Return ONLY valid JSON:
{
  "opening": "",
  "qualificationQuestions": ["", "", ""],
  "objectionHandling": {
    "fees_high": "",
    "need_time": "",
    "placement_doubt": "",
    "online_class_doubt": ""
  },
  "courseRecommendation": "",
  "closingLine": "",
  "followUpNote": ""
}

Include fee, duration, practical projects, placement support per company terms, GST 18% separate.`;
}
