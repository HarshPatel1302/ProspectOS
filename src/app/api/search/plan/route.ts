import { NextRequest, NextResponse } from "next/server";
import {
  ClaudeAIProvider,
  createFallbackSearchPlan,
} from "@/lib/providers/claude-ai-provider";
import { searchPlanRequestSchema } from "@/lib/validators/schemas";
import { apiError } from "@/lib/api/leads-query";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = searchPlanRequestSchema.parse(body);
    const claude = new ClaudeAIProvider();

    const searchPlan = claude.isConfigured()
      ? await claude.generateSearchPlan(parsed.prompt, parsed.settings)
      : createFallbackSearchPlan(parsed.prompt, parsed.settings);

    return NextResponse.json({ searchPlan, source: claude.isConfigured() ? "claude" : "fallback" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to generate search plan";
    return apiError(message, 500);
  }
}
