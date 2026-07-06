import { GoogleGenerativeAI } from "@google/generative-ai";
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
import { getGeminiApiKey } from "@/lib/config/app-mode";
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

export class GeminiAIProvider implements ScoringProvider, OutreachProvider {
  name = "gemini";
  private client: GoogleGenerativeAI | null;
  private modelName = "gemini-2.0-flash";

  constructor() {
    const key = getGeminiApiKey();
    this.client = key ? new GoogleGenerativeAI(key) : null;
  }

  isConfigured(): boolean {
    return !!getGeminiApiKey();
  }

  private async complete(prompt: string): Promise<string> {
    if (!this.client) {
      throw new Error("GEMINI_API_KEY is not configured");
    }
    const model = this.client.getGenerativeModel({ model: this.modelName });
    const result = await model.generateContent(prompt);
    return result.response.text();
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
