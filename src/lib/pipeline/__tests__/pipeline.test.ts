import { describe, expect, it } from "vitest";
import { searchPlanSchema } from "@/lib/validators/schemas";
import { dedupeLeads } from "@/lib/pipeline/dedupe";
import { calculateDataConfidence } from "@/lib/pipeline/confidence";
import { getScoreBadgeClass, getScoreTier } from "@/lib/utils";
import { leadsToCsv } from "@/lib/csv";
import type { EnrichedLead } from "@/types";

describe("search plan parsing", () => {
  it("parses valid search plan JSON", () => {
    const plan = searchPlanSchema.parse({
      target_personas: ["Freshers"],
      locations: ["Mumbai"],
      keywords: ["internship"],
      negative_keywords: ["hiring"],
      sources: ["mock"],
      course_focus: ["Full Stack Development"],
      lead_count: 20,
      required_fields: ["name"],
      intent_signals_to_detect: ["job search"],
      search_queries: ["freshers mumbai"],
    });
    expect(plan.lead_count).toBe(20);
  });
});

describe("dedupe", () => {
  it("merges duplicate emails keeping higher confidence", () => {
    const leads: EnrichedLead[] = [
      {
        name: "A",
        email: "test@example.com",
        source: "mock",
        dataConfidence: 50,
      },
      {
        name: "A Updated",
        email: "test@example.com",
        phone: "+911234567890",
        source: "mock",
        dataConfidence: 80,
      },
    ];
    const result = dedupeLeads(leads);
    expect(result).toHaveLength(1);
    expect(result[0].phone).toBe("+911234567890");
    expect(result[0].dataConfidence).toBe(80);
  });
});

describe("score badge mapping", () => {
  it("maps hot/warm/cold tiers", () => {
    expect(getScoreTier(9)).toBe("hot");
    expect(getScoreTier(6)).toBe("warm");
    expect(getScoreTier(3)).toBe("cold");
    expect(getScoreBadgeClass(9)).toContain("emerald");
    expect(getScoreBadgeClass(6)).toContain("amber");
    expect(getScoreBadgeClass(3)).toContain("red");
  });
});

describe("confidence score", () => {
  it("caps at 100", () => {
    const score = calculateDataConfidence({
      email: "a@b.com",
      phone: "123",
      linkedinUrl: "https://linkedin.com/in/x",
      sourceUrl: "https://example.com",
      location: "Mumbai",
      buyingIntentSignals: [{ label: "x", evidence: "y", confidence: 1 }],
    });
    expect(score).toBe(100);
  });
});

describe("csv export", () => {
  it("exports headers and rows", () => {
    const csv = leadsToCsv([
      {
        serialNo: 1,
        name: "Test Lead",
        phone: null,
        email: "test@example.com",
        linkedinUrl: null,
        twitterUrl: null,
        website: null,
        location: "Mumbai",
        currentStatus: "Fresher",
        whatTheyAreLookingFor: "Job",
        aiScore: 8,
        aiScoreReason: "Good fit",
        buyingIntentSignalsJson: [],
        pipelineStage: "Scored",
        nextFollowUpAt: null,
        source: "mock",
        sourceUrl: null,
        notes: null,
        courseMatch: { name: "Full Stack Development" },
      } as any,
    ]);
    expect(csv).toContain("serialNo,name,phone");
    expect(csv).toContain("Test Lead");
  });
});
