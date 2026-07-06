import Anthropic from "@anthropic-ai/sdk";
import {
  buildCallScriptPrompt,
  buildLeadScoringPrompt,
  buildOutreachPrompt,
  buildSearchPlanPrompt,
} from "@/lib/ai/prompts";
import {
  callScriptSchema,
  leadScoreSchema,
  outreachResponseSchema,
  searchPlanSchema,
} from "@/lib/validators/schemas";
import type {
  CallScript,
  EnrichedLead,
  LeadScoreResult,
  OutreachVariants,
  SearchPlan,
} from "@/types";
import type { OutreachProvider, ScoringProvider } from "./types";

function extractJson(text: string): unknown {
  const trimmed = text.trim();
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  const payload = fenceMatch ? fenceMatch[1].trim() : trimmed;
  return JSON.parse(payload);
}

export class ClaudeAIProvider implements ScoringProvider, OutreachProvider {
  name = "claude";
  private client: Anthropic | null;

  constructor() {
    this.client = process.env.ANTHROPIC_API_KEY
      ? new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
      : null;
  }

  isConfigured(): boolean {
    return !!process.env.ANTHROPIC_API_KEY;
  }

  private ensureClient(): Anthropic {
    if (!this.client) {
      throw new Error("ANTHROPIC_API_KEY is not configured");
    }
    return this.client;
  }

  private async complete(prompt: string): Promise<string> {
    const client = this.ensureClient();
    const response = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4096,
      temperature: 0.3,
      messages: [{ role: "user", content: prompt }],
    });

    const block = response.content[0];
    if (block.type !== "text") {
      throw new Error("Unexpected Claude response format");
    }
    return block.text;
  }

  async generateSearchPlan(
    prompt: string,
    settings?: {
      location?: string;
      leadCount?: number;
      courseTarget?: string;
      source?: string;
    }
  ): Promise<SearchPlan> {
    const text = await this.complete(buildSearchPlanPrompt(prompt, settings));
    return searchPlanSchema.parse(extractJson(text));
  }

  async score(
    lead: EnrichedLead,
    courseCatalog: { name: string }[]
  ): Promise<LeadScoreResult> {
    const text = await this.complete(
      buildLeadScoringPrompt({ ...lead, availableCourses: courseCatalog.map((c) => c.name) })
    );
    return leadScoreSchema.parse(extractJson(text));
  }

  async generateMessages(
    lead: EnrichedLead,
    course: { name: string; fee: number; duration: string }
  ): Promise<OutreachVariants> {
    const text = await this.complete(buildOutreachPrompt(lead, course.name));
    return outreachResponseSchema.parse(extractJson(text));
  }

  async generateCallScript(
    lead: EnrichedLead,
    course: { name: string; fee: number; duration: string }
  ): Promise<CallScript> {
    const text = await this.complete(buildCallScriptPrompt(lead, course.name));
    return callScriptSchema.parse(extractJson(text));
  }
}

export function createFallbackSearchPlan(
  prompt: string,
  settings?: { location?: string; leadCount?: number; courseTarget?: string; source?: string }
): SearchPlan {
  return {
    target_personas: ["Students", "Freshers", "Job seekers"],
    locations: settings?.location ? [settings.location] : ["Mumbai", "Navi Mumbai", "Kharghar"],
    keywords: prompt.split(" ").filter((w) => w.length > 3).slice(0, 8),
    negative_keywords: ["hiring", "recruiter", "employer"],
    sources: [settings?.source || "tally_form"],
    course_focus: settings?.courseTarget ? [settings.courseTarget] : ["Full Stack Development"],
    lead_count: settings?.leadCount || 20,
    required_fields: ["name", "location", "currentStatus"],
    intent_signals_to_detect: [
      "looking for job",
      "fresher",
      "internship",
      "coding",
      "resume",
    ],
    search_queries: [prompt],
  };
}

export function createFallbackScore(lead: EnrichedLead): LeadScoreResult {
  let score = 4;
  const signals = [];

  if (lead.email) {
    score += 1;
    signals.push({ label: "Has email", evidence: lead.email, confidence: 0.8 });
  }
  if (lead.phone) {
    score += 1;
    signals.push({ label: "Has phone", evidence: lead.phone, confidence: 0.8 });
  }
  if (lead.location?.match(/mumbai|navi|kharghar|thane|pune|panvel/i)) {
    score += 2;
    signals.push({
      label: "Location match",
      evidence: lead.location,
      confidence: 0.9,
    });
  }
  if (lead.whatTheyAreLookingFor?.match(/job|intern|fresher|coding|developer/i)) {
    score += 2;
    signals.push({
      label: "Job intent",
      evidence: lead.whatTheyAreLookingFor,
      confidence: 0.7,
    });
  }

  score = Math.min(10, Math.max(1, score));
  const tier = score >= 8 ? "hot" : score >= 5 ? "warm" : "cold";

  return {
    score,
    tier,
    one_line_reason: "Fallback score based on contact info, location, and intent keywords",
    best_course_match: "Full Stack Development",
    signals,
    breakdown: {
      course_fit: Math.min(30, score * 3),
      buying_intent: Math.min(25, score * 2),
      contactability: lead.email || lead.phone ? 12 : 4,
      location_fit: lead.location ? 8 : 2,
      budget_signal: 5,
      source_confidence: lead.sourceEvidenceText ? 8 : 4,
    },
    recommended_next_action: tier === "hot" ? "Call today" : "Send WhatsApp follow-up",
  };
}
