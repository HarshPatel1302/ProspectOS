import { ClaudeAIProvider } from "@/lib/providers/claude-ai-provider";
import { GeminiAIProvider } from "@/lib/providers/gemini-ai-provider";
import type { OutreachProvider, ScoringProvider } from "@/lib/providers/types";

export type AppMode = "manual" | "advanced";

function envFlag(key: string, defaultValue = false): boolean {
  const val = process.env[key];
  if (val === undefined || val === "") return defaultValue;
  return val === "true" || val === "1";
}

export function isTallyEnabled(): boolean {
  return envFlag("ENABLE_TALLY_WEBHOOK", false);
}

export function isAdvancedProvidersEnabled(): boolean {
  return envFlag("ENABLE_ADVANCED_PROVIDERS", false);
}

export function isDemoMode(): boolean {
  return envFlag("ENABLE_DEMO_MODE", false);
}

export function isGmailSendingEnabled(): boolean {
  return envFlag("ENABLE_GMAIL_SENDING", false) || envFlag("GMAIL_SENDING_ENABLED", false);
}

export function getGmailClientId(): string | undefined {
  return process.env.GMAIL_CLIENT_ID || process.env.GOOGLE_CLIENT_ID;
}

export function getGmailClientSecret(): string | undefined {
  return process.env.GMAIL_CLIENT_SECRET || process.env.GOOGLE_CLIENT_SECRET;
}

export function getGeminiApiKey(): string | undefined {
  return process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
}

export function isGeminiConfigured(): boolean {
  return !!getGeminiApiKey();
}

export function isClaudeConfigured(): boolean {
  return !!process.env.ANTHROPIC_API_KEY;
}

export function isManualLeadMode(): boolean {
  return !isAdvancedProvidersEnabled() && !isGeminiConfigured() && !isClaudeConfigured();
}

export function getAppMode(): AppMode {
  if (isAdvancedProvidersEnabled() || isGeminiConfigured() || isClaudeConfigured()) {
    return isAdvancedProvidersEnabled() ? "advanced" : "manual";
  }
  return "manual";
}

export type ActiveAIProvider = {
  name: "gemini" | "claude" | "fallback";
  scoring: ScoringProvider | null;
  outreach: OutreachProvider | null;
};

export function getActiveAIProvider(): ActiveAIProvider {
  const gemini = new GeminiAIProvider();
  if (gemini.isConfigured()) {
    return { name: "gemini", scoring: gemini, outreach: gemini };
  }

  const claude = new ClaudeAIProvider();
  if (claude.isConfigured()) {
    return { name: "claude", scoring: claude, outreach: claude };
  }

  return { name: "fallback", scoring: null, outreach: null };
}
